import pytest
from fastapi.testclient import TestClient

from backend.app.main import create_app
from backend.app.rules import (
    STANDARD_SHIPPING_FEE,
    calculate_order_totals,
    calculate_shipping,
    validate_battery,
    validate_stock_for_items,
)


def test_shipping_rules():
    assert calculate_shipping(0) == STANDARD_SHIPPING_FEE
    assert calculate_shipping(190_000) == STANDARD_SHIPPING_FEE
    assert calculate_shipping(499_999) == STANDARD_SHIPPING_FEE
    assert calculate_shipping(500_000) == 0
    assert calculate_shipping(14_900_000) == 0

    shipping, total = calculate_order_totals(190_000)
    assert shipping == 30_000
    assert total == 220_000

    shipping_free, total_free = calculate_order_totals(500_000)
    assert shipping_free == 0
    assert total_free == 500_000


def test_stock_validation_rules():
    stock = {"d01": 4, "d03": 0}
    validate_stock_for_items([("d01", 4)], stock)

    with pytest.raises(ValueError, match="sold out"):
        validate_stock_for_items([("d03", 1)], stock)

    with pytest.raises(ValueError, match="only 4 in stock"):
        validate_stock_for_items([("d01", 5)], stock)

    with pytest.raises(ValueError, match="only 4 in stock"):
        validate_stock_for_items([("d01", 3), ("d01", 2)], stock)

    with pytest.raises(ValueError, match="not found"):
        validate_stock_for_items([("unknown", 1)], stock)


def test_battery_validation_rules():
    assert validate_battery("phu-kien", None) is None
    assert validate_battery("phu-kien", 80) is None
    assert validate_battery("laptop", 92) == 92
    with pytest.raises(ValueError):
        validate_battery("laptop", None)
    with pytest.raises(ValueError):
        validate_battery("dien-thoai", 101)


@pytest.fixture()
def client(tmp_path):
    db_file = tmp_path / "test.db"
    app = create_app(db_url=f"sqlite:///{db_file}")
    with TestClient(app) as c:
        yield c


def test_seeded_products_and_filters(client: TestClient):
    res = client.get("/api/products")
    assert res.status_code == 200
    products = res.json()
    assert len(products) == 10

    search = client.get("/api/products", params={"q": "macbook"}).json()
    assert len(search) == 1
    assert search[0]["id"] == "d01"

    grade_a = client.get("/api/products", params={"grade": "A"}).json()
    assert all(p["grade"] == "A" for p in grade_a)


def test_order_flow_stock_and_cancel_restore(client: TestClient):
    # Buy 1 USB-C charger (190,000 VND -> 30,000 shipping -> 220,000 total)
    order_res = client.post(
        "/api/orders",
        json={
            "customer_name": "Nguyen Van A",
            "customer_phone": "0901234567",
            "customer_email": "a@example.com",
            "customer_address": "123 Le Loi, Q1",
            "items": [{"product_id": "d09", "quantity": 1}],
        },
    )
    assert order_res.status_code == 201
    order = order_res.json()
    assert order["subtotal"] == 190_000
    assert order["shipping_fee"] == 30_000
    assert order["total"] == 220_000
    assert order["status"] == "New"

    # Stock lowered from 30 to 29
    prod = client.get("/api/products/d09").json()
    assert prod["stock"] == 29

    # Sold-out item d03 cannot be bought
    sold_out_res = client.post(
        "/api/orders",
        json={
            "customer_name": "Nguyen Van A",
            "customer_phone": "0901234567",
            "customer_email": "a@example.com",
            "customer_address": "123 Le Loi, Q1",
            "items": [{"product_id": "d03", "quantity": 1}],
        },
    )
    assert sold_out_res.status_code == 400

    # Cancel order restores stock back to 30
    cancel_res = client.patch(
        f"/api/orders/{order['id']}/status", json={"status": "Cancelled"}
    )
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "Cancelled"
    prod_after = client.get("/api/products/d09").json()
    assert prod_after["stock"] == 30

    # Overview excludes cancelled order revenue
    overview = client.get("/api/admin/overview").json()
    assert overview["revenue"] == 0
    assert overview["order_count"] == 1
