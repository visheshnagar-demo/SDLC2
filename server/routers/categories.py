from typing import List, Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session, joinedload

from server.database import get_db
from server.models import Category, User
from server.schemas import (
    CategoryCreate,
    CategoryUpdate,
    CategoryResponse,
    CategorySimpleResponse,
)
from server.dependencies import require_staff_or_admin, require_admin

router = APIRouter(prefix="/api/v1/categories", tags=["Categories"])


@router.get("", response_model=List[CategoryResponse], status_code=status.HTTP_200_OK)
def list_categories(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=500),
    active_only: Optional[bool] = Query(None),
    db: Session = Depends(get_db),
):
    """Retrieve all menu categories with optional active status filter and pagination."""
    query = db.query(Category).options(joinedload(Category.menu_items))
    if active_only is not None:
        query = query.filter(Category.is_active == active_only)

    categories = query.order_by(Category.name.asc()).offset(skip).limit(limit).all()
    return categories


@router.post(
    "", response_model=CategorySimpleResponse, status_code=status.HTTP_201_CREATED
)
def create_category(
    request: CategoryCreate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_admin),
):
    """Create a new menu category (Staff/Admin only)."""
    existing = (
        db.query(Category).filter(Category.name.ilike(request.name.strip())).first()
    )
    if existing:
        raise HTTPException(
            status_code=status.HTTP_409_CONFLICT,
            detail=f"Category '{request.name}' already exists",
        )

    category = Category(
        name=request.name.strip(),
        description=request.description,
        is_active=request.is_active,
    )
    db.add(category)
    db.commit()
    db.refresh(category)
    return category


@router.get(
    "/{category_id}", response_model=CategoryResponse, status_code=status.HTTP_200_OK
)
def get_category(category_id: str, db: Session = Depends(get_db)):
    """Get a specific category and its menu items by ID."""
    category = (
        db.query(Category)
        .options(joinedload(Category.menu_items))
        .filter(Category.id == category_id)
        .first()
    )
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )
    return category


@router.put(
    "/{category_id}", response_model=CategoryResponse, status_code=status.HTTP_200_OK
)
def update_category(
    category_id: str,
    request: CategoryUpdate,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_staff_or_admin),
):
    """Update category details (Staff/Admin only)."""
    category = (
        db.query(Category)
        .options(joinedload(Category.menu_items))
        .filter(Category.id == category_id)
        .first()
    )
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    if request.name is not None:
        name_clean = request.name.strip()
        existing = (
            db.query(Category)
            .filter(Category.name.ilike(name_clean), Category.id != category_id)
            .first()
        )
        if existing:
            raise HTTPException(
                status_code=status.HTTP_409_CONFLICT,
                detail=f"Another category with name '{name_clean}' already exists",
            )
        category.name = name_clean

    if request.description is not None:
        category.description = request.description

    if request.is_active is not None:
        category.is_active = request.is_active

    db.commit()
    db.refresh(category)
    return category


@router.delete("/{category_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_category(
    category_id: str,
    db: Session = Depends(get_db),
    current_user: User = Depends(require_admin),
):
    """Delete a category and its associated menu items (Admin only)."""
    category = db.query(Category).filter(Category.id == category_id).first()
    if not category:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="Category not found",
        )

    db.delete(category)
    db.commit()
    return None
