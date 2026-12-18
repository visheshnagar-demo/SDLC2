from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, EmailStr, Field, ConfigDict


# ----------------------
# User / Auth Schemas
# ----------------------


class UserRegister(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=4)
    full_name: Optional[str] = None
    role: Optional[str] = "employee"


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class UserResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    email: str
    full_name: Optional[str] = None
    role: str
    is_active: bool
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenData(BaseModel):
    email: Optional[str] = None
    user_id: Optional[str] = None
    role: Optional[str] = None


# ----------------------
# Menu Item Schemas
# ----------------------


class MenuItemBase(BaseModel):
    name: str
    description: Optional[str] = None
    category: str
    meal_type: str
    price: float = Field(..., ge=0.0)
    day_of_week: str = "All"
    is_available: bool = True
    stock_quantity: int = 100
    image_url: Optional[str] = None


class MenuItemCreate(MenuItemBase):
    pass


class MenuItemUpdate(BaseModel):
    name: Optional[str] = None
    description: Optional[str] = None
    category: Optional[str] = None
    meal_type: Optional[str] = None
    price: Optional[float] = Field(None, ge=0.0)
    day_of_week: Optional[str] = None
    is_available: Optional[bool] = None
    stock_quantity: Optional[int] = None
    image_url: Optional[str] = None


class MenuItemResponse(MenuItemBase):
    model_config = ConfigDict(from_attributes=True)

    id: str
    created_at: datetime
    updated_at: datetime


# ----------------------
# Order Schemas
# ----------------------


class OrderItemCreate(BaseModel):
    menu_item_id: str
    quantity: int = Field(1, ge=1)
    special_instructions: Optional[str] = None


class OrderCreate(BaseModel):
    items: List[OrderItemCreate]
    pickup_time: str
    notes: Optional[str] = None


class OrderItemResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    menu_item_id: str
    quantity: int
    unit_price: float
    subtotal: float
    special_instructions: Optional[str] = None
    menu_item: Optional[MenuItemResponse] = None
    created_at: datetime


class OrderResponse(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: str
    user_id: str
    pickup_time: str
    status: str
    total_amount: float
    notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    order_items: List[OrderItemResponse] = []


class OrderStatusUpdate(BaseModel):
    status: str
