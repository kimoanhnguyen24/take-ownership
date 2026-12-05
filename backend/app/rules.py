import re

FREE_SHIPPING_THRESHOLD = 500_000
STANDARD_SHIPPING_FEE = 30_000

VALID_CATEGORIES = {"laptop", "dien-thoai", "may-tinh-bang", "phu-kien"}
VALID_GRADES = {"A", "B", "C", "Parts"}
VALID_ORDER_STATUSES = {"New", "Shipping", "Completed", "Cancelled"}

PHONE_RE = re.compile(r"^0\d{9}$")
EMAIL_RE = re.compile(r"^[^@\s]+@[^@\s]+\.[^@\s]+$")


def calculate_shipping(subtotal: int) -> int:
    """Return 0 VND for subtotals >= 500,000 VND, otherwise 30,000 VND."""
    if subtotal < 0:
        raise ValueError("Subtotal cannot be negative")
    if subtotal >= FREE_SHIPPING_THRESHOLD:
        return 0
    return STANDARD_SHIPPING_FEE


def calculate_order_totals(subtotal: int) -> tuple[int, int]:
    """Return (shipping_fee, total) for a given subtotal."""
    shipping = calculate_shipping(subtotal)
    return shipping, subtotal + shipping


def validate_stock_for_items(
    requested_items: list[tuple[str, int]],
    stock_by_id: dict[str, int],
) -> None:
    """Ensure every requested item exists, has positive quantity, and does not exceed stock."""
    if not requested_items:
        raise ValueError("Order must contain at least one item")

    aggregated: dict[str, int] = {}
    for product_id, qty in requested_items:
        if qty <= 0:
            raise ValueError(f"Quantity for {product_id} must be at least 1")
        aggregated[product_id] = aggregated.get(product_id, 0) + qty

    for product_id, total_qty in aggregated.items():
        if product_id not in stock_by_id:
            raise ValueError(f"Product {product_id} not found")
        available = stock_by_id[product_id]
        if available <= 0:
            raise ValueError(f"Product {product_id} is sold out")
        if total_qty > available:
            raise ValueError(
                f"Requested {total_qty} of {product_id}, but only {available} in stock"
            )


def validate_battery(category: str, battery: int | None) -> int | None:
    """Devices require battery 0..100; accessories have no battery."""
    if category == "phu-kien":
        return None
    if battery is None:
        raise ValueError("Battery percentage is required for devices")
    if not (0 <= battery <= 100):
        raise ValueError("Battery percentage must be between 0 and 100")
    return battery


def validate_phone(phone: str) -> bool:
    return bool(PHONE_RE.match(phone.strip()))


def validate_email(email: str) -> bool:
    return bool(EMAIL_RE.match(email.strip()))
