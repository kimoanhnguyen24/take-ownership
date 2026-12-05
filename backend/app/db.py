import os
from pathlib import Path
from sqlalchemy import (
    Column,
    DateTime,
    Engine,
    ForeignKey,
    Integer,
    MetaData,
    String,
    Table,
    Text,
    create_engine,
    event,
)

ROOT_DIR = Path(__file__).resolve().parents[2]
SEED_FILE = ROOT_DIR / "seed" / "seed-products.json"
SEED_IMAGES_DIR = ROOT_DIR / "seed" / "images"

metadata = MetaData()

products_table = Table(
    "products",
    metadata,
    Column("id", String, primary_key=True),
    Column("name", String, nullable=False),
    Column("category", String, nullable=False),
    Column("grade", String, nullable=False),
    Column("battery", Integer, nullable=True),
    Column("price", Integer, nullable=False),
    Column("stock", Integer, nullable=False),
    Column("image", String, nullable=True),
    Column("description", Text, nullable=False, default=""),
)

orders_table = Table(
    "orders",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_code", String, nullable=False, unique=True),
    Column("customer_name", String, nullable=False),
    Column("customer_phone", String, nullable=False),
    Column("customer_email", String, nullable=False),
    Column("customer_address", Text, nullable=False),
    Column("subtotal", Integer, nullable=False),
    Column("shipping_fee", Integer, nullable=False),
    Column("total", Integer, nullable=False),
    Column("status", String, nullable=False, default="New"),
    Column("created_at", DateTime, nullable=False),
)

order_items_table = Table(
    "order_items",
    metadata,
    Column("id", Integer, primary_key=True, autoincrement=True),
    Column("order_id", Integer, ForeignKey("orders.id", ondelete="CASCADE"), nullable=False),
    Column("product_id", String, ForeignKey("products.id", ondelete="SET NULL"), nullable=True),
    Column("product_name", String, nullable=False),
    Column("quantity", Integer, nullable=False),
    Column("unit_price", Integer, nullable=False),
)


def get_db_path() -> Path:
    db_name = os.environ.get("TAKE_OWNERSHIP_DB", "take_ownership.db")
    path = Path(db_name)
    if not path.is_absolute():
        path = ROOT_DIR / path
    return path


def get_engine(db_url: str | None = None) -> Engine:
    url = db_url or f"sqlite:///{get_db_path()}"
    engine = create_engine(url, connect_args={"check_same_thread": False})

    @event.listens_for(engine, "connect")
    def _set_sqlite_pragma(dbapi_connection, _connection_record):
        cursor = dbapi_connection.cursor()
        cursor.execute("PRAGMA foreign_keys=ON")
        cursor.close()

    return engine
