from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from server.database import get_db
from server.models import Order, OrderItem, MenuItem, User
from server.schemas import (
    OrderCreate,
    OrderStatusUpdate,
    OrderResponse,
)
from server.dependencies import (
    get_current_active_user,
    require_staff_or_admin,
)

router = APIRouter(prefix="/api/v1/orders", tags=["Orders"])

VALID_STATUSES = ["Pending", "Preparing", "Ready", "Completed", "Cancelled"]


@router.post("", response_model=OrderResponse, status_code=status.HTTP_201_CREATED)
def create_order(
    request: OrderCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Place a new food order from the cart."""
    if not request.items:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="Order must contain at least one item",
        )

    # Validate all items and calculate pricing
    total_amount = 0.0
    order_items_to_create = []

    for item_req in request.items:
        menu_item = (
            db.query(MenuItem).filter(MenuItem.id == item_req.menu_item_id).first()
        )
        if not menu_item:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Menu item '{item_req.menu_item_id}' not found",
            )
        if not menu_item.is_available:
            raise HTTPException(
                status_code=status.HTTP_400_BAD_REQUEST,
                detail=f"Menu item '{menu_item.name}' is currently unavailable",
            )

        unit_price = float(menu_item.price)
        subtotal = round(unit_price * item_req.quantity, 2)
        total_amount += subtotal

        order_items_to_create.append(
            {
                "menu_item_id": menu_item.id,
                "quantity": item_req.quantity,
                "unit_price": unit_price,
                "subtotal": subtotal,
                "special_instructions": item_req.special_instructions,
            }
        )

    total_amount = round(total_amount, 2)

    # Create Order
    new_order = Order(
        user_id=current_user.id,
        status="Pending",
        total_amount=total_amount,
        delivery_address=request.delivery_address,
        special_notes=request.special_notes,
    )
    db.add(new_order)
    db.flush()  # Populates new_order.id

    for item_data in order_items_to_create:
        order_item = OrderItem(
            order_id=new_order.id,
            menu_item_id=item_data["menu_item_id"],
            quantity=item_data["quantity"],
            unit_price=item_data["unit_price"],
            subtotal=item_data["subtotal"],
            special_instructions=item_data["special_instructions"],
        )
        db.add(order_item)

    db.commit()

    # Re-query with eager loads for full response serialization
    created_order = (
        db.query(Order)
        .options(
            joinedload(Order.user),
            joinedload(Order.order_items).joinedload(OrderItem.menu_item),
        )
        .filter(Order.id == new_order.id)
        .first()
    )
    return created_order


@router.get("", response_model=List[OrderResponse], status_code=status.HTTP_200_OK)
def list_orders(
    status_filter: Optional[str] = Query(None, description="Filter orders by status"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Retrieve orders: customers see their own orders; staff/admin see all."""
    query = db.query(Order).options(
        joinedload(Order.user),
        joinedload(Order.order_items).joinedload(OrderItem.menu_item),
    )

    # Regular customers only see their own orders
    if current_user.role.lower() not in ["staff", "admin"]:
        query = query.filter(Order.user_id == current_user.id)

    if status_filter:
        query = query.filter(Order.status.ilike(status_filter.strip()))

    orders = query.order_by(Order.created_at.desc()).offset(skip).limit(limit).all()
    return orders


@router.get("/{order_id}", response_model=OrderResponse, status_code=status.HTTP_200_OK)
def get_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Get details and status tracking for a specific order."""
    order = (
        db.query(Order)
        .options(
            joinedload(Order.user),
            joinedload(Order.order_items).joinedload(OrderItem.menu_item),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    # Check authorization
    if (
        current_user.role.lower() not in ["staff", "admin"]
        and order.user_id != current_user.id
    ):
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to view this order",
        )

    return order


@router.patch(
    "/{order_id}/status", response_model=OrderResponse, status_code=status.HTTP_200_OK
)
@router.put(
    "/{order_id}/status", response_model=OrderResponse, status_code=status.HTTP_200_OK
)
def update_order_status(
    order_id: str,
    request: OrderStatusUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_admin),
):
    """Update order status (Pending -> Preparing -> Ready -> Completed -> Cancelled) (Staff/Admin only)."""
    # Normalize status casing
    matched_status = next(
        (s for s in VALID_STATUSES if s.lower() == request.status.strip().lower()), None
    )
    if not matched_status:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Invalid status '{request.status}'. Allowed statuses: {VALID_STATUSES}",
        )

    order = (
        db.query(Order)
        .options(
            joinedload(Order.user),
            joinedload(Order.order_items).joinedload(OrderItem.menu_item),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    order.status = matched_status
    db.commit()
    db.refresh(order)
    return order


@router.post(
    "/{order_id}/cancel", response_model=OrderResponse, status_code=status.HTTP_200_OK
)
@router.patch(
    "/{order_id}/cancel", response_model=OrderResponse, status_code=status.HTTP_200_OK
)
def cancel_order(
    order_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_active_user),
):
    """Cancel a pending order. Customers can cancel their own pending orders; Staff/Admin can cancel any."""
    order = (
        db.query(Order)
        .options(
            joinedload(Order.user),
            joinedload(Order.order_items).joinedload(OrderItem.menu_item),
        )
        .filter(Order.id == order_id)
        .first()
    )
    if not order:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Order not found",
        )

    # Authorization check
    is_staff_or_admin = current_user.role.lower() in ["staff", "admin"]
    if not is_staff_or_admin and order.user_id != current_user.id:
        raise HTTPException(
            status_code=status.HTTP_403_FORBIDDEN,
            detail="You are not authorized to cancel this order",
        )

    # Can only cancel if order is in Pending status
    if order.status.lower() != "pending" and not is_staff_or_admin:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail=f"Cannot cancel order in '{order.status}' status. Only Pending orders can be cancelled.",
        )

    order.status = "Cancelled"
    db.commit()
    db.refresh(order)
    return order
