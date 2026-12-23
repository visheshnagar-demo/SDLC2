from datetime import datetime
from fastapi import APIRouter
from server.schemas import HealthResponse

router = APIRouter(prefix="/health", tags=["Health"])


@router.get("", response_model=HealthResponse)
def health_check():
    return HealthResponse(status="ok", version="1.0.0", timestamp=datetime.utcnow())
