import os
from contextlib import asynccontextmanager
from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware

from server.database import init_db, seed_data, SessionLocal
from server.schemas import HealthResponse
from server.routers import (
    auth,
    categories,
    menu_items,
    orders,
)


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize schema and seed default data
    init_db()
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()
    yield


app = FastAPI(
    title="Restaurant Management System API",
    description="Backend API for User Login, Menu Management, and Ordering Service",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS Middleware for full-stack integration
ALLOWED_ORIGINS = os.getenv(
    "ALLOWED_ORIGINS",
    "http://localhost:5173,http://localhost:3000,http://127.0.0.1:5173",
).split(",")

app.add_middleware(
    CORSMiddleware,
    allow_origins=[origin.strip() for origin in ALLOWED_ORIGINS if origin.strip()],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers
app.include_router(auth.router)
app.include_router(categories.router)
app.include_router(menu_items.router)
app.include_router(orders.router)


@app.get("/", response_model=dict, tags=["Root"])
def root():
    return {
        "message": "Restaurant Management System API",
        "version": "1.0.0",
        "docs_url": "/docs",
    }


@app.get("/health", response_model=HealthResponse, tags=["Health"])
@app.get("/api/v1/health", response_model=HealthResponse, tags=["Health"])
def health_check():
    return HealthResponse(status="healthy")
