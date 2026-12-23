from typing import List, Union
from pydantic_settings import BaseSettings
from pydantic import field_validator


class Settings(BaseSettings):
    PROJECT_NAME: str = "Simple Task Tracker API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"

    # Database configuration - defaults to local SQLite file
    DATABASE_URL: str = "sqlite:///./tasks.db"

    # CORS settings - list of allowed origins or comma-separated string
    ALLOWED_ORIGINS: Union[List[str], str] = [
        "http://localhost:5173",
        "http://localhost:3000",
        "http://127.0.0.1:5173",
        "http://127.0.0.1:3000",
    ]

    @field_validator("ALLOWED_ORIGINS", mode="before")
    @classmethod
    def assemble_cors_origins(cls, v: Union[str, List[str]]) -> List[str]:
        if isinstance(v, str) and not v.startswith("["):
            return [i.strip() for i in v.split(",") if i.strip()]
        elif isinstance(v, (list, str)):
            return v  # type: ignore
        raise ValueError(v)

    class Config:
        env_file = ".env"
        extra = "ignore"


settings = Settings()
