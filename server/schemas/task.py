"""Pydantic schemas for request and response validation."""

from datetime import datetime
from typing import List, Optional
from pydantic import BaseModel, Field, field_validator


class TaskBase(BaseModel):
    title: str = Field(
        ..., min_length=1, max_length=255, description="Title of the task"
    )
    description: Optional[str] = Field(None, description="Optional task description")
    is_completed: bool = Field(default=False, description="Completion status")

    @field_validator("title")
    @classmethod
    def title_must_not_be_blank(cls, v: str) -> str:
        if not v or not v.strip():
            raise ValueError("Task title must not be empty or whitespace only.")
        return v.strip()


class TaskCreate(TaskBase):
    pass


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(
        None, min_length=1, max_length=255, description="Updated task title"
    )
    description: Optional[str] = Field(None, description="Updated task description")
    is_completed: Optional[bool] = Field(None, description="Updated completion status")

    @field_validator("title")
    @classmethod
    def validate_title_if_present(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            if not v.strip():
                raise ValueError("Task title must not be empty or whitespace only.")
            return v.strip()
        return v


class TaskResponse(BaseModel):
    id: str
    title: str
    description: Optional[str] = None
    is_completed: bool
    created_at: datetime
    updated_at: datetime

    class Config:
        from_attributes = True
        orm_mode = True


class TaskPageResponse(BaseModel):
    items: List[TaskResponse]
    total: int
    skip: int
    limit: int


class HealthResponse(BaseModel):
    status: str = "ok"
    version: str = "1.0.0"
