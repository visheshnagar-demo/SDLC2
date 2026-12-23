from datetime import datetime
from typing import Optional, List
from pydantic import BaseModel, Field, field_validator


class TaskBase(BaseModel):
    title: str
    description: Optional[str] = None


class TaskCreate(BaseModel):
    title: str = Field(
        ..., min_length=1, max_length=255, description="Title of the task"
    )
    description: Optional[str] = Field(None, description="Optional task description")

    @field_validator("title")
    @classmethod
    def validate_title_non_empty(cls, v: str) -> str:
        stripped = v.strip()
        if not stripped:
            raise ValueError("Task title cannot be empty or whitespace only")
        return stripped


class TaskUpdate(BaseModel):
    title: Optional[str] = Field(
        None, min_length=1, max_length=255, description="Updated title"
    )
    description: Optional[str] = Field(None, description="Updated description")
    is_completed: Optional[bool] = Field(None, description="Completion status")

    @field_validator("title")
    @classmethod
    def validate_title_optional(cls, v: Optional[str]) -> Optional[str]:
        if v is not None:
            stripped = v.strip()
            if not stripped:
                raise ValueError("Task title cannot be empty or whitespace only")
            return stripped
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


class TaskPageResponse(BaseModel):
    items: List[TaskResponse]
    total: int
    skip: int
    limit: int


class HealthResponse(BaseModel):
    status: str = "ok"
    version: str = "1.0.0"
    timestamp: datetime
