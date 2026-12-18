from contextlib import asynccontextmanager
from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware

from server.config import ALLOWED_ORIGINS
from server.database import init_db
from server.routers import auth, menu, orders


@asynccontextmanager
async def lifespan(app: FastAPI):
    # Initialize database tables and seed test accounts & menu items
    init_db()
    yield


app = FastAPI(
    title="Cafeteria Management System API",
    description="Enterprise API for Employee User Login, Daily Menu Browsing, and Meal Ordering Service (SCRUM-562)",
    version="1.0.0",
    lifespan=lifespan,
)

# CORS Middleware (Constitutional Requirement for Fullstack)
app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Include API Routers under /api/v1/cafeteria/
app.include_router(auth.router)
app.include_router(menu.router)
app.include_router(orders.router)


@app.get("/health", tags=["Health"])
@app.get("/api/v1/cafeteria/health", tags=["Health"])
def health_check():
    return {
        "status": "healthy",
        "service": "Cafeteria Management System API",
        "version": "1.0.0",
    }


@app.get("/", tags=["Root"])
def root():
    return {
        "message": "Welcome to the Cafeteria Management System API",
        "docs_url": "/docs",
        "health_check": "/api/v1/cafeteria/health",
    }


if __name__ == "__main__":
    import uvicorn

    uvicorn.run("server.main:app", host="0.0.0.0", port=8000, reload=True)
