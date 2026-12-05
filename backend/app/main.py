import json
import uuid
from contextlib import asynccontextmanager
from datetime import datetime, timezone
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy import asc, delete, desc, insert, select, update

from backend.app.db import (
    SEED_FILE,
    SEED_IMAGES_DIR,
    get_engine,
    order_items_table,
    orders_table,
    products_table,
)
from backend.app.rules import (
    calculate_order_totals,
    validate_battery,
    validate_stock_for_items,
)
from backend.app.schemas import (
    AdminOverviewOut,
    OrderCreate,
    OrderItemOut,
    OrderOut,
    OrderStatusUpdate,
    ProductCreate,
    ProductOut,
    ProductUpdate,
)
from backend.seed import seed_database


def create_app(db_url: str | None = None) -> FastAPI:
    engine = get_engine(db_url)

    @asynccontextmanager
    async def lifespan(_app: FastAPI):
        seed_database(engine, reset=False)
        yield

    app = FastAPI(title="Take Ownership API", lifespan=lifespan)
    app.add_middleware(
        CORSMiddleware,
        allow_origins=["*"],
        allow_methods=["*"],
        allow_headers=["*"],
    )

    if SEED_IMAGES_DIR.exists():
        app.mount("/images", StaticFiles(directory=str(SEED_IMAGES_DIR)), name="images")

    @app.get("/api/health")
    def health():
        return {"status": "ok"}

    @app.get("/api/meta")
    def get_meta():
        seed_data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
        images = sorted(
            f"images/{p.name}"
            for p in SEED_IMAGES_DIR.iterdir()
            if p.is_file() and p.suffix.lower() in {".jpg", ".jpeg", ".png", ".webp"}
        )
        return {
            "categories": seed_data["categories"],
            "grades": seed_data["grades"],
            "images": images,
        }

    @app.get("/api/products", response_model=list[ProductOut])
    def list_products(
        q: str | None = Query(default=None),
        category: str | None = Query(default=None),
        grade: str | None = Query(default=None),
        sort: str | None = Query(default=None),
    ):
        stmt = select(products_table)
        if q and q.strip():
            stmt = stmt.where(products_table.c.name.ilike(f"%{q.strip()}%"))
        if category and category.strip():
            stmt = stmt.where(products_table.c.category == category.strip())
        if grade and grade.strip():
            stmt = stmt.where(products_table.c.grade == grade.strip())

        if sort == "price_asc":
            stmt = stmt.order_by(asc(products_table.c.price))
        elif sort == "price_desc":
            stmt = stmt.order_by(desc(products_table.c.price))
        elif sort == "battery_desc":
            stmt = stmt.order_by(desc(products_table.c.battery))
        elif sort == "battery_asc":
            stmt = stmt.order_by(asc(products_table.c.battery))
        else:
            stmt = stmt.order_by(asc(products_table.c.id))

        with engine.connect() as conn:
            rows = conn.execute(stmt).mappings().all()
        return [ProductOut(**dict(row)) for row in rows]

    @app.get("/api/products/{product_id}", response_model=ProductOut)
    def get_product(product_id: str):
        with engine.connect() as conn:
            row = (
                conn.execute(
                    select(products_table).where(products_table.c.id == product_id)
                )
                .mappings()
                .first()
            )
        if not row:
            raise HTTPException(status_code=404, detail="Product not found")
        return ProductOut(**dict(row))

    @app.post("/api/products", response_model=ProductOut, status_code=201)
    def create_product(payload: ProductCreate):
        try:
            battery = validate_battery(payload.category, payload.battery)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc

        product_id = f"p-{uuid.uuid4().hex[:8]}"
        values = {
            "id": product_id,
            "name": payload.name,
            "category": payload.category,
            "grade": payload.grade,
            "battery": battery,
            "price": payload.price,
            "stock": payload.stock,
            "image": payload.image or None,
            "description": payload.description.strip(),
        }
        with engine.begin() as conn:
            conn.execute(insert(products_table).values(**values))
        return ProductOut(**values)

    @app.put("/api/products/{product_id}", response_model=ProductOut)
    def update_product(product_id: str, payload: ProductUpdate):
        try:
            battery = validate_battery(payload.category, payload.battery)
        except ValueError as exc:
            raise HTTPException(status_code=422, detail=str(exc)) from exc

        values = {
            "name": payload.name,
            "category": payload.category,
            "grade": payload.grade,
            "battery": battery,
            "price": payload.price,
            "stock": payload.stock,
            "image": payload.image or None,
            "description": payload.description.strip(),
        }
        with engine.begin() as conn:
            result = conn.execute(
                update(products_table)
                .where(products_table.c.id == product_id)
                .values(**values)
            )
            if result.rowcount == 0:
                raise HTTPException(status_code=404, detail="Product not found")
        return ProductOut(id=product_id, **values)

    @app.delete("/api/products/{product_id}", status_code=204)
    def delete_product(product_id: str):
        with engine.begin() as conn:
            result = conn.execute(
                delete(products_table).where(products_table.c.id == product_id)
            )
            if result.rowcount == 0:
                raise HTTPException(status_code=404, detail="Product not found")

    def _hydrate_orders(conn, order_rows) -> list[OrderOut]:
        if not order_rows:
            return []
        order_ids = [row["id"] for row in order_rows]
        items_rows = (
            conn.execute(
                select(order_items_table).where(
                    order_items_table.c.order_id.in_(order_ids)
                )
            )
            .mappings()
            .all()
        )
        items_by_order: dict[int, list[OrderItemOut]] = {}
        for item in items_rows:
            items_by_order.setdefault(item["order_id"], []).append(
                OrderItemOut(
                    product_id=item["product_id"],
                    product_name=item["product_name"],
                    quantity=item["quantity"],
                    unit_price=item["unit_price"],
                )
            )
        return [
            OrderOut(
                **dict(order),
                items=items_by_order.get(order["id"], []),
            )
            for order in order_rows
        ]

    @app.post("/api/orders", response_model=OrderOut, status_code=201)
    def create_order(payload: OrderCreate):
        requested = [(item.product_id, item.quantity) for item in payload.items]
        product_ids = list({pid for pid, _ in requested})

        with engine.begin() as conn:
            product_rows = (
                conn.execute(
                    select(products_table).where(products_table.c.id.in_(product_ids))
                )
                .mappings()
                .all()
            )
            products_by_id = {row["id"]: dict(row) for row in product_rows}
            stock_by_id = {pid: p["stock"] for pid, p in products_by_id.items()}

            try:
                validate_stock_for_items(requested, stock_by_id)
            except ValueError as exc:
                raise HTTPException(status_code=400, detail=str(exc)) from exc

            aggregated_qty: dict[str, int] = {}
            for pid, qty in requested:
                aggregated_qty[pid] = aggregated_qty.get(pid, 0) + qty

            subtotal = sum(
                products_by_id[pid]["price"] * qty
                for pid, qty in aggregated_qty.items()
            )
            shipping_fee, total = calculate_order_totals(subtotal)
            now = datetime.now(timezone.utc)
            order_code = f"TO-{uuid.uuid4().hex[:6].upper()}"

            order_result = conn.execute(
                insert(orders_table).values(
                    order_code=order_code,
                    customer_name=payload.customer_name,
                    customer_phone=payload.customer_phone,
                    customer_email=payload.customer_email,
                    customer_address=payload.customer_address,
                    subtotal=subtotal,
                    shipping_fee=shipping_fee,
                    total=total,
                    status="New",
                    created_at=now,
                )
            )
            order_id = order_result.inserted_primary_key[0]

            order_items_values = [
                {
                    "order_id": order_id,
                    "product_id": pid,
                    "product_name": products_by_id[pid]["name"],
                    "quantity": qty,
                    "unit_price": products_by_id[pid]["price"],
                }
                for pid, qty in aggregated_qty.items()
            ]
            conn.execute(insert(order_items_table), order_items_values)

            for pid, qty in aggregated_qty.items():
                new_stock = products_by_id[pid]["stock"] - qty
                conn.execute(
                    update(products_table)
                    .where(products_table.c.id == pid)
                    .values(stock=new_stock)
                )

            created_row = (
                conn.execute(
                    select(orders_table).where(orders_table.c.id == order_id)
                )
                .mappings()
                .first()
            )
            return _hydrate_orders(conn, [created_row])[0]

    @app.get("/api/orders", response_model=list[OrderOut])
    def list_orders(phone: str | None = Query(default=None)):
        stmt = select(orders_table).order_by(
            desc(orders_table.c.created_at), desc(orders_table.c.id)
        )
        if phone and phone.strip():
            stmt = stmt.where(orders_table.c.customer_phone == phone.strip())

        with engine.connect() as conn:
            rows = conn.execute(stmt).mappings().all()
            return _hydrate_orders(conn, rows)

    @app.patch("/api/orders/{order_id}/status", response_model=OrderOut)
    def update_order_status(order_id: int, payload: OrderStatusUpdate):
        with engine.begin() as conn:
            order_row = (
                conn.execute(
                    select(orders_table).where(orders_table.c.id == order_id)
                )
                .mappings()
                .first()
            )
            if not order_row:
                raise HTTPException(status_code=404, detail="Order not found")

            prev_status = order_row["status"]
            next_status = payload.status

            if prev_status != next_status:
                items = (
                    conn.execute(
                        select(order_items_table).where(
                            order_items_table.c.order_id == order_id
                        )
                    )
                    .mappings()
                    .all()
                )
                if prev_status != "Cancelled" and next_status == "Cancelled":
                    for item in items:
                        if item["product_id"]:
                            conn.execute(
                                update(products_table)
                                .where(products_table.c.id == item["product_id"])
                                .values(
                                    stock=products_table.c.stock + item["quantity"]
                                )
                            )
                elif prev_status == "Cancelled" and next_status != "Cancelled":
                    for item in items:
                        if item["product_id"]:
                            prod = (
                                conn.execute(
                                    select(products_table).where(
                                        products_table.c.id == item["product_id"]
                                    )
                                )
                                .mappings()
                                .first()
                            )
                            if not prod or prod["stock"] < item["quantity"]:
                                raise HTTPException(
                                    status_code=400,
                                    detail=f"Not enough stock to reopen order for {item['product_name']}",
                                )
                    for item in items:
                        if item["product_id"]:
                            conn.execute(
                                update(products_table)
                                .where(products_table.c.id == item["product_id"])
                                .values(
                                    stock=products_table.c.stock - item["quantity"]
                                )
                            )

                conn.execute(
                    update(orders_table)
                    .where(orders_table.c.id == order_id)
                    .values(status=next_status)
                )

            updated_row = (
                conn.execute(
                    select(orders_table).where(orders_table.c.id == order_id)
                )
                .mappings()
                .first()
            )
            return _hydrate_orders(conn, [updated_row])[0]

    @app.get("/api/admin/overview", response_model=AdminOverviewOut)
    def admin_overview():
        with engine.connect() as conn:
            orders = conn.execute(select(orders_table)).mappings().all()
            revenue = sum(o["total"] for o in orders if o["status"] != "Cancelled")
            low_stock_rows = (
                conn.execute(
                    select(products_table)
                    .where(products_table.c.stock <= 3)
                    .order_by(asc(products_table.c.stock), asc(products_table.c.id))
                )
                .mappings()
                .all()
            )
        return AdminOverviewOut(
            revenue=revenue,
            order_count=len(orders),
            low_stock_products=[ProductOut(**dict(r)) for r in low_stock_rows],
        )

    return app


app = create_app()
