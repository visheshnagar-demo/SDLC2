import uuid
from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, status, Query
from sqlalchemy.orm import Session

from server.database import get_db
from server.models import MenuItem, User
from server.schemas import MenuItemCreate, MenuItemUpdate, MenuItemResponse
from server.auth import get_current_user, get_optional_user

router = APIRouter(prefix="/api/v1/cafeteria/menu", tags=["Menu"])


@router.get(
    "",
    response_model=List[MenuItemResponse],
    summary="Retrieve daily and weekly cafeteria menu items",
)
def get_menu_items(
    category: Optional[str] = Query(
        None,
        description="Filter by category (e.g. Breakfast, Lunch, Dinner, Beverages)",
    ),
    day_of_week: Optional[str] = Query(
        None, description="Filter by day of week (e.g. Monday, Tuesday, or All)"
    ),
    meal_type: Optional[str] = Query(None, description="Filter by meal type"),
    is_available: Optional[bool] = Query(
        None, description="Filter by item availability status"
    ),
    search: Optional[str] = Query(None, description="Search item name or description"),
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    db: Session = Depends(get_db),
    current_user: Optional[User] = Depends(get_optional_user),
):
    query = db.query(MenuItem)

    if category:
        query = query.filter(MenuItem.category.ilike(f"%{category.strip()}%"))
    if meal_type:
        query = query.filter(MenuItem.meal_type.ilike(f"%{meal_type.strip()}%"))
    if day_of_week:
        day_clean = day_of_week.strip()
        query = query.filter(
            (MenuItem.day_of_week.ilike(f"%{day_clean}%"))
            | (MenuItem.day_of_week == "All")
        )
    if is_available is not None:
        query = query.filter(MenuItem.is_available == is_available)
    if search:
        search_term = f"%{search.strip()}%"
        query = query.filter(
            (MenuItem.name.ilike(search_term))
            | (MenuItem.description.ilike(search_term))
        )

    items = (
        query.order_by(MenuItem.category, MenuItem.name).offset(skip).limit(limit).all()
    )
    return items


@router.get(
    "/categories",
    response_model=List[str],
    summary="List all distinct menu categories",
)
def get_categories(db: Session = Depends(get_db)):
    categories = db.query(MenuItem.category).distinct().all()
    return [c[0] for c in categories if c[0]]


@router.get(
    "/{item_id}",
    response_model=MenuItemResponse,
    summary="Get menu item details by ID",
)
def get_menu_item(item_id: str, db: Session = Depends(get_db)):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Menu item with ID '{item_id}' not found",
        )
    return item


@router.post(
    "",
    response_model=MenuItemResponse,
    status_code=status.HTTP_201_CREATED,
    summary="Create a new menu item",
)
def create_menu_item(
    item_in: MenuItemCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = MenuItem(
        id=str(uuid.uuid4()),
        name=item_in.name,
        description=item_in.description,
        category=item_in.category,
        meal_type=item_in.meal_type,
        price=item_in.price,
        day_of_week=item_in.day_of_week or "All",
        is_available=item_in.is_available,
        stock_quantity=item_in.stock_quantity,
        image_url=item_in.image_url,
    )
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.put(
    "/{item_id}",
    response_model=MenuItemResponse,
    summary="Update an existing menu item",
)
def update_menu_item(
    item_id: str,
    item_in: MenuItemUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Menu item with ID '{item_id}' not found",
        )

    update_data = item_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(item, field, value)

    db.commit()
    db.refresh(item)
    return item


@router.delete(
    "/{item_id}",
    status_code=status.HTTP_200_OK,
    summary="Delete a menu item",
)
def delete_menu_item(
    item_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    item = db.query(MenuItem).filter(MenuItem.id == item_id).first()
    if not item:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail=f"Menu item with ID '{item_id}' not found",
        )

    db.delete(item)
    db.commit()
    return {"message": f"Menu item '{item.name}' deleted successfully", "id": item_id}
