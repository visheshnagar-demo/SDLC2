"""CRUD operations for tasks."""

from typing import List, Optional, Tuple
from sqlalchemy.orm import Session
from server.models.task import Task
from server.schemas.task import TaskCreate, TaskUpdate


def get_task(db: Session, task_id: str) -> Optional[Task]:
    """Retrieve a single task by ID."""
    return db.query(Task).filter(Task.id == task_id).first()


def get_tasks(
    db: Session,
    skip: int = 0,
    limit: int = 20,
    is_completed: Optional[bool] = None,
) -> Tuple[List[Task], int]:
    """Retrieve tasks with optional completion filter and pagination."""
    query = db.query(Task)
    if is_completed is not None:
        query = query.filter(Task.is_completed == is_completed)
    total = query.count()
    items = query.order_by(Task.created_at.desc()).offset(skip).limit(limit).all()
    return items, total


def create_task(db: Session, task_in: TaskCreate) -> Task:
    """Create a new task in the database."""
    db_task = Task(
        title=task_in.title,
        description=task_in.description,
        is_completed=task_in.is_completed,
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task


def update_task(db: Session, db_task: Task, task_in: TaskUpdate) -> Task:
    """Update an existing task."""
    update_data = task_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_task, field, value)
    db.commit()
    db.refresh(db_task)
    return db_task


def delete_task(db: Session, db_task: Task) -> None:
    """Delete a task from the database."""
    db.delete(db_task)
    db.commit()
