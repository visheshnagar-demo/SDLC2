import os
from typing import List

DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:////tmp/cafeteria.db")
JWT_SECRET_KEY: str = os.getenv(
    "JWT_SECRET_KEY", "dev-cafeteria-secret-key-change-in-production-2026"
)
JWT_ALGORITHM: str = os.getenv("JWT_ALGORITHM", "HS256")
ACCESS_TOKEN_EXPIRE_MINUTES: int = int(os.getenv("ACCESS_TOKEN_EXPIRE_MINUTES", "1440"))
TESTING: bool = os.getenv("TESTING", "").lower() in ("true", "1", "yes")

_raw_origins = os.getenv(
    "ALLOWED_ORIGINS", "http://localhost:5173,http://localhost:3000"
)
ALLOWED_ORIGINS: List[str] = [
    origin.strip() for origin in _raw_origins.split(",") if origin.strip()
]
