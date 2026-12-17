from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from server.database import get_db
from server.models import MenuItem, Category, User
from server.schemas import (
    MenuItemCreate,
    MenuItemUpdate,
    MenuItemResponse,
)
from server.dependencies import require_staff_or_admin, require_admin

router = APIRouter(prefix="/api/v1/menu-items", tags=["Menu Items"])


@router.get("", response_model=List[MenuItemResponse], status_code=status.HTTP_200_OK)
def list_menu_items(
    category_id: Optional[str] = Query(None, description="Filter by category ID"),
    is_available: Optional[bool] = Query(
        None, description="Filter by availability status"
    ),
    search: Optional[str] = Query(
        None, description="Search menu item name or description"
    ),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
):
    """List menu items with filtering and search capabilities."""
    query = db.query(MenuItem)

    if category_id:
        query = query.filter(MenuItem.category_id == category_id)

    if is_available is not None:
        query = query.filter(MenuItem.is_available == is_available)

    if search:
        search_pattern = f"%{search.strip()}%"
        query = query.filter(
            (MenuItem.name.ilike(search_pattern))
            | (MenuItem.description.ilike(search_pattern))
        )

    items = query.order_by(MenuItem.name.asc()).offset(skip).limit(limit).all()
    return items


@router.post("", response_model=MenuItemResponse, status_code=status.HTTP_201_CREATED)
def create_menu_item(
    request: MenuItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_admin),
):
    """Create a new menu item belonging to an active category (Staff/Admin only)."""
    category = db.query(Category).filter(Category.id == request.category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Category with id '{request.category_id}' does not exist",
        )

    menu_item = MenuItem(
        category_id=request.category_id,
        name=request.name.strip(),
        description=request.description,
        price=request.price,
        is_available=request.is_available,
        image_url=request.image_url,
    )
    db.add(menu_item)
    db.commit()
    db.refresh(menu_item)
    return menu_item


@router.get(
    "/{item_id}", response_model=MenuItemResponse, status_code=status.HTTP_200_OK
)
def get_menu_item(item_id: str, db: Session = Depends(get_db)):
    """Retrieve details for a single menu item."""
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )
    return item


@router.put(
    "/{item_id}", response_model=MenuItemResponse, status_code=status.HTTP_200_OK
)
def update_menu_item(
    item_id: str,
    request: MenuItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_admin),
):
    """Update details of an existing menu item (Staff/Admin only)."""
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )

    if request.category_id is not None:
        category = db.query(Category).filter(Category.id == request.category_id).first()
        if not category:
            raise HTTPException(
                status_code=status.HTTP_404_NOT_FOUND,
                detail=f"Category with id '{request.category_id}' does not exist",
            )
        item.category_id = request.category_id

    if request.name is not None:
        item.name = request.name.strip()

    if request.description is not None:
        item.description = request.description

    if request.price is not None:
        item.price = request.price

    if request.is_available is not None:
        item.is_available = request.is_available

    if request.image_url is not None:
        item.image_url = request.image_url

    db.commit()
    db.refresh(item)
    return item


@router.delete("/{item_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_menu_item(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Delete a menu item from the catalog (Admin only)."""
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Menu item not found",
        )

    db.delete(item)
    db.commit()
    return None
