"""Tasks router."""

from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, status
from sqlalchemy.orm import Session

from server.crud import (
    create_task,
    delete_task,
    get_task,
    get_tasks,
    update_task,
)
from server.database import get_db
from server.schemas import TaskCreate, TaskPageResponse, TaskResponse, TaskUpdate

router = APIRouter(prefix="/tasks", tags=["tasks"])


@router.get("", response_model=TaskPageResponse, status_code=status.HTTP_200_OK)
@router.get(
    "/",
    response_model=TaskPageResponse,
    status_code=status.HTTP_200_OK,
    include_in_schema=False,
)
def list_tasks(
    skip: int = Query(0, ge=0, description="Number of items to skip"),
    limit: int = Query(20, ge=1, le=100, description="Max items to return"),
    is_completed: Optional[bool] = Query(
        None, description="Filter by completion status"
    ),
    db: Session = Depends(get_db),
):
    """Retrieve tasks with optional pagination and filtering."""
    items, total = get_tasks(db, skip=skip, limit=limit, is_completed=is_completed)
    task_responses = [TaskResponse.model_validate(item) for item in items]
    return TaskPageResponse(items=task_responses, total=total, skip=skip, limit=limit)


@router.post("", response_model=TaskResponse, status_code=status.HTTP_201_CREATED)
@router.post(
    "/",
    response_model=TaskResponse,
    status_code=status.HTTP_201_CREATED,
    include_in_schema=False,
)
def create_new_task(
    task_in: TaskCreate,
    db: Session = Depends(get_db),
):
    """Create a new task."""
    return create_task(db=db, task_in=task_in)


@router.get("/{task_id}", response_model=TaskResponse, status_code=status.HTTP_200_OK)
def read_task(
    task_id: str,
    db: Session = Depends(get_db),
):
    """Get a task by its ID."""
    db_task = get_task(db=db, task_id=task_id)
    if not db_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Task not found"
        )
    return db_task


@router.patch("/{task_id}", response_model=TaskResponse, status_code=status.HTTP_200_OK)
def modify_task(
    task_id: str,
    task_in: TaskUpdate,
    db: Session = Depends(get_db),
):
    """Update task completion status or title/description."""
    db_task = get_task(db=db, task_id=task_id)
    if not db_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Task not found"
        )
    return update_task(db=db, db_task=db_task, task_in=task_in)


@router.delete("/{task_id}", status_code=status.HTTP_204_NO_CONTENT)
def remove_task(
    task_id: str,
    db: Session = Depends(get_db),
):
    """Delete a task permanently."""
    db_task = get_task(db=db, task_id=task_id)
    if not db_task:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND, detail="Task not found"
        )
    delete_task(db=db, db_task=db_task)
    return None
