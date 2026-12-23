"""Health check router."""

from fastapi import APIRouter, status
from server.schemas import HealthResponse

router = APIRouter(tags=["health"])


@router.get("/health", response_model=HealthResponse, status_code=status.HTTP_200_OK)
def health_check():
    """Health check endpoint."""
    return HealthResponse(status="ok", version="1.0.0")
