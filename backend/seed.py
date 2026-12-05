import json
from sqlalchemy import Engine, delete, func, insert, select

from backend.app.db import (
    SEED_FILE,
    get_engine,
    metadata,
    order_items_table,
    orders_table,
    products_table,
)


def seed_database(engine: Engine, reset: bool = False) -> int:
    """Create tables and load seed-products.json. When reset=True, wipes orders and products."""
    metadata.create_all(engine)
    data = json.loads(SEED_FILE.read_text(encoding="utf-8"))
    products = data["products"]

    with engine.begin() as conn:
        if reset:
            conn.execute(delete(order_items_table))
            conn.execute(delete(orders_table))
            conn.execute(delete(products_table))
        else:
            count = conn.execute(select(func.count()).select_from(products_table)).scalar_one()
            if count > 0:
                return 0

        conn.execute(insert(products_table), products)
        return len(products)


if __name__ == "__main__":
    inserted = seed_database(get_engine(), reset=True)
    print(f"Seeded {inserted} products.")
