from datetime import datetime
from typing import Optional, List, Tuple
from sqlalchemy.orm import Session
from server.models import Task
from server.schemas import TaskCreate, TaskUpdate


def get_tasks(
    db: Session, skip: int = 0, limit: int = 20, is_completed: Optional[bool] = None
) -> Tuple[List[Task], int]:
    query = db.query(Task)
    if is_completed is not None:
        query = query.filter(Task.is_completed == is_completed)

    total = query.count()
    items = query.order_by(Task.created_at.desc()).offset(skip).limit(limit).all()
    return items, total


def get_task_by_id(db: Session, task_id: str) -> Optional[Task]:
    return db.query(Task).filter(Task.id == task_id).first()


def create_task(db: Session, task_in: TaskCreate) -> Task:
    db_task = Task(
        title=task_in.title,
        description=task_in.description,
        is_completed=False,
        created_at=datetime.utcnow(),
        updated_at=datetime.utcnow(),
    )
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task


def update_task(db: Session, db_task: Task, task_in: TaskUpdate) -> Task:
    update_data = task_in.model_dump(exclude_unset=True)
    for field, value in update_data.items():
        setattr(db_task, field, value)

    db_task.updated_at = datetime.utcnow()
    db.add(db_task)
    db.commit()
    db.refresh(db_task)
    return db_task


def delete_task(db: Session, db_task: Task) -> None:
    db.delete(db_task)
    db.commit()
