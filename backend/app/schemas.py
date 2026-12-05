from datetime import datetime
from typing import Literal
from pydantic import BaseModel, Field, field_validator

from backend.app.rules import validate_email, validate_phone


class ProductBase(BaseModel):
    name: str = Field(min_length=1, max_length=200)
    category: Literal["laptop", "dien-thoai", "may-tinh-bang", "phu-kien"]
    grade: Literal["A", "B", "C", "Parts"]
    battery: int | None = None
    price: int = Field(ge=0)
    stock: int = Field(ge=0)
    image: str | None = None
    description: str = ""

    @field_validator("name")
    @classmethod
    def strip_name(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Product name is required")
        return cleaned


class ProductCreate(ProductBase):
    pass


class ProductUpdate(ProductBase):
    pass


class ProductOut(ProductBase):
    id: str


class OrderItemIn(BaseModel):
    product_id: str = Field(min_length=1)
    quantity: int = Field(ge=1)


class OrderCreate(BaseModel):
    customer_name: str = Field(min_length=1)
    customer_phone: str = Field(min_length=1)
    customer_email: str = Field(min_length=1)
    customer_address: str = Field(min_length=1)
    items: list[OrderItemIn] = Field(min_length=1)

    @field_validator("customer_name", "customer_address")
    @classmethod
    def non_empty_text(cls, v: str) -> str:
        cleaned = v.strip()
        if not cleaned:
            raise ValueError("Field is required")
        return cleaned

    @field_validator("customer_phone")
    @classmethod
    def check_phone(cls, v: str) -> str:
        cleaned = v.strip()
        if not validate_phone(cleaned):
            raise ValueError("Phone number must be 10 digits starting with 0")
        return cleaned

    @field_validator("customer_email")
    @classmethod
    def check_email(cls, v: str) -> str:
        cleaned = v.strip()
        if not validate_email(cleaned):
            raise ValueError("Invalid email address")
        return cleaned


class OrderItemOut(BaseModel):
    product_id: str | None
    product_name: str
    quantity: int
    unit_price: int


class OrderOut(BaseModel):
    id: int
    order_code: str
    customer_name: str
    customer_phone: str
    customer_email: str
    customer_address: str
    subtotal: int
    shipping_fee: int
    total: int
    status: str
    created_at: datetime
    items: list[OrderItemOut]


class OrderStatusUpdate(BaseModel):
    status: Literal["New", "Shipping", "Completed", "Cancelled"]


class AdminOverviewOut(BaseModel):
    revenue: int
    order_count: int
    low_stock_products: list[ProductOut]
