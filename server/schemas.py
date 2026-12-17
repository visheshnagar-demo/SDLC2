from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, EmailStr, Field, ConfigDict


# -------------------------------------------------------------
# Base Pydantic Model with ORM mode enabled
# -------------------------------------------------------------
class ORMBaseModel(BaseModel):
    model_config = ConfigDict(from_attributes=True)


# -------------------------------------------------------------
# Authentication & User Schemas
# -------------------------------------------------------------
class UserRegisterRequest(BaseModel):
    email: EmailStr
    password: str = Field(..., min_length=6)
    full_name: Optional[str] = None
    role: Optional[str] = Field(
        "customer", description="Role: customer, staff, or admin"
    )


class UserLoginRequest(BaseModel):
    email: EmailStr
    password: str


class UserResponse(ORMBaseModel):
    id: str
    email: str
    full_name: Optional[str] = None
    role: str
    is_active: bool
    is_verified: bool
    created_at: datetime
    updated_at: datetime


class TokenResponse(BaseModel):
    access_token: str
    token_type: str = "bearer"
    user: UserResponse


class TokenPayload(BaseModel):
    sub: Optional[str] = None
    email: Optional[str] = None
    role: Optional[str] = None
    exp: Optional[int] = None


# -------------------------------------------------------------
# Category Schemas
# -------------------------------------------------------------
class CategoryCreate(BaseModel):
    name: str = Field(..., min_length=1, max_length=100)
    description: Optional[str] = None
    is_active: bool = True


class CategoryUpdate(BaseModel):
    name: Optional[str] = Field(None, min_length=1, max_length=100)
    description: Optional[str] = None
    is_active: Optional[bool] = None


class MenuItemSummary(ORMBaseModel):
    id: str
    category_id: str
    name: str
    description: Optional[str] = None
    price: float
    is_available: bool
    image_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime


class CategoryResponse(ORMBaseModel):
    id: str
    name: str
    description: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime
    menu_items: List[MenuItemSummary] = []


class CategorySimpleResponse(ORMBaseModel):
    id: str
    name: str
    description: Optional[str] = None
    is_active: bool
    created_at: datetime
    updated_at: datetime


# -------------------------------------------------------------
# Menu Item Schemas
# -------------------------------------------------------------
class MenuItemCreate(BaseModel):
    category_id: str
    name: str = Field(..., min_length=1, max_length=150)
    description: Optional[str] = None
    price: float = Field(..., gt=0)
    is_available: bool = True
    image_url: Optional[str] = None


class MenuItemUpdate(BaseModel):
    category_id: Optional[str] = None
    name: Optional[str] = Field(None, min_length=1, max_length=150)
    description: Optional[str] = None
    price: Optional[float] = Field(None, gt=0)
    is_available: Optional[bool] = None
    image_url: Optional[str] = None


class MenuItemResponse(ORMBaseModel):
    id: str
    category_id: str
    name: str
    description: Optional[str] = None
    price: float
    is_available: bool
    image_url: Optional[str] = None
    created_at: datetime
    updated_at: datetime


# -------------------------------------------------------------
# Order Schemas
# -------------------------------------------------------------
class OrderItemCreate(BaseModel):
    menu_item_id: str
    quantity: int = Field(..., gt=0)
    special_instructions: Optional[str] = None


class OrderItemResponse(ORMBaseModel):
    id: str
    order_id: str
    menu_item_id: str
    quantity: int
    unit_price: float
    subtotal: float
    special_instructions: Optional[str] = None
    created_at: datetime
    menu_item: Optional[MenuItemResponse] = None


class OrderCreate(BaseModel):
    items: List[OrderItemCreate] = Field(..., min_length=1)
    delivery_address: Optional[str] = None
    special_notes: Optional[str] = None


class OrderStatusUpdate(BaseModel):
    status: str = Field(
        ..., description="Pending, Preparing, Ready, Completed, or Cancelled"
    )


class OrderResponse(ORMBaseModel):
    id: str
    user_id: str
    status: str
    total_amount: float
    delivery_address: Optional[str] = None
    special_notes: Optional[str] = None
    created_at: datetime
    updated_at: datetime
    order_items: List[OrderItemResponse] = []
    user: Optional[UserResponse] = None


# -------------------------------------------------------------
# Common Utility Schemas
# -------------------------------------------------------------
class MessageResponse(BaseModel):
    message: str


class HealthResponse(BaseModel):
    status: str
