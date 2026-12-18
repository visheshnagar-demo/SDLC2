import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session, joinedload

from server.database import get_db
from server.models import Order, OrderItem, MenuItem, User
from server.schemas import OrderCreate, OrderResponse, OrderStatusUpdate
from server.auth import get_current_user

router = APIRouter(prefix="/api/v1/cafeteria/orders", tags=["Orders"])


@router.post(
    "",
    response_model=OrderResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Place a new meal order with pickup time",
)
def create_order(
    order_in: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if not order_in.items or len(order_in.items) == 0:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order cart cannot be empty. Please select at least one menu item.",
        )

    pickup_time_clean = (order_in.pickup_time or "").strip()
    if not pickup_time_clean:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Pickup time is required to schedule meal preparation.",
        )

    order_id = str(uuid.uuid4())
    total_amount = 0.0
    created_order_items = []

    for item_in in order_in.items:
        if item_in.quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Invalid quantity {item_in.quantity} for item '{item_in.menu_item_id}'. Must be at least 1.",
            )

        menu_item = (
            db.query(MenuItem).filter(MenuItem.id == item_in.menu_item_id).first()
        )
        if not menu_item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Menu item with ID '{item_in.menu_item_id}' not found.",
            )

        if not menu_item.is_available or menu_item.stock_quantity <= 0:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Menu item '{menu_item.name}' is currently sold out or unavailable.",
            )

        if menu_item.stock_quantity < item_in.quantity:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Insufficient stock for '{menu_item.name}'. Available: {menu_item.stock_quantity}, requested: {item_in.quantity}.",
            )

        subtotal = round(menu_item.price * item_in.quantity, 2)
        total_amount += subtotal

        # Deduct stock quantity
        menu_item.stock_quantity -= item_in.quantity
        if menu_item.stock_quantity == 0:
            menu_item.is_available = False

        order_item = OrderItem(
            id=str(uuid.uuid4()),
            order_id=order_id,
            menu_item_id=menu_item.id,
            quantity=item_in.quantity,
            unit_price=menu_item.price,
            subtotal=subtotal,
            special_instructions=item_in.special_instructions,
        )
        created_order_items.append(order_item)

    order = Order(
        id=order_id,
        user_id=current_user.id,
        pickup_time=pickup_time_clean,
        status="CONFIRMED",
        total_amount=round(total_amount, 2),
        notes=order_in.notes,
    )

    db.add(order)
    for oi in created_order_items:
        db.add(oi)

    db.commit()

    # Re-fetch order with relationships
    fresh_order = (
        db.query(Order)
        .options(joinedload(Order.order_items).joinedload(OrderItem.menu_item))
        .filter(Order.id == order_id)
        .first()
    )
    return fresh_order


@router.get(
    "",
    response_model=List[OrderResponse],
    summary="Retrieve user order history",
)
def get_orders(
    status_filter: Optional[str] = Query(
        None, alias="status", description="Filter by order status"
    ),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    query = db.query(Order).options(
        joinedload(Order.order_items).joinedload(OrderItem.menu_item)
    )

    # Admins can view all orders; regular employees only view their own
    if current_user.role != "admin":
        query = query.filter(Order.user_id == current_user.id)

    if status_filter:
        query = query.filter(Order.status.ilike(status_filter.strip()))

    orders = query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()
    return orders


@router.get(
    "/{order_id}",
    response_model=OrderResponse,
    summary="Retrieve specific order details",
)
def get_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = (
        db.query(Order)
        .options(joinedload(Order.order_items).joinedload(OrderItem.menu_item))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID '{order_id}' not found.",
        )

    if current_user.role != "admin" and order.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this order.",
        )

    return order


@router.patch(
    "/{order_id}/status",
    response_model=OrderResponse,
    summary="Update order status",
)
def update_order_status(
    order_id: str,
    status_in: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = (
        db.query(Order)
        .options(joinedload(Order.order_items).joinedload(OrderItem.menu_item))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID '{order_id}' not found.",
        )

    valid_statuses = [
        "PENDING",
        "CONFIRMED",
        "PREPARING",
        "READY_FOR_PICKUP",
        "COMPLETED",
        "CANCELLED",
    ]
    new_status = status_in.status.strip().upper()
    if new_status not in valid_statuses:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status '{status_in.status}'. Allowed values: {', '.join(valid_statuses)}",
        )

    order.status = new_status
    db.commit()
    db.refresh(order)
    return order


@router.post(
    "/{order_id}/cancel",
    response_model=OrderResponse,
    summary="Cancel an active meal order",
)
def cancel_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    order = (
        db.query(Order)
        .options(joinedload(Order.order_items).joinedload(OrderItem.menu_item))
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Order with ID '{order_id}' not found.",
        )

    if current_user.role != "admin" and order.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to cancel this order.",
        )

    if order.status in ["COMPLETED", "CANCELLED"]:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel order with status '{order.status}'.",
        )

    order.status = "CANCELLED"
    db.commit()
    db.refresh(order)
    return order
