"""FastAPI main application entrypoint."""

import os
from contextlib import asynccontextmanager
from typing import List
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from server.config import settings
from server.database import init_db
from server.routers.health import router as health_router
from server.routers.tasks import router as tasks_router


@asynccontextmanager
async def lifespan(app: FastAPI):
    """Application lifespan manager."""
    init_db()
    yield


app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    lifespan=lifespan,
)

# Also run init_db immediately for direct test imports
init_db()

# CORS configuration
allowed_origins_env = os.getenv("ALLOWED_ORIGINS")
if allowed_origins_env:
    origins: List[str] = [
        o.strip() for o in allowed_origins_env.split(",") if o.strip()
    ]
else:
    if isinstance(settings.ALLOWED_ORIGINS, list):
        origins = settings.ALLOWED_ORIGINS
    else:
        origins = [str(settings.ALLOWED_ORIGINS)]

app.add_middleware(
    CORSMiddleware,
    allow_origins=origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Register routers
app.include_router(health_router, prefix=settings.API_V1_STR)
app.include_router(health_router)
app.include_router(tasks_router, prefix=settings.API_V1_STR)


@app.get("/")
def root():
    """Root endpoint redirecting / describing the API."""
    return {"message": "Welcome to Task Tracker API", "docs": "/docs"}
