import os
import pytest
from typing import Generator
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker, Session
from sqlalchemy.pool import StaticPool

# Ensure TESTING environment variable is set
os.environ["TESTING"] = "true"

from server.database import Base, get_db, seed_data
from server.models import User, MenuItem, Order, OrderItem  # noqa: F401
from server.main import app
from server.auth import create_access_token

# Single Shared In-Memory Test Engine
test_engine = create_engine(
    "sqlite:///:memory:",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)

TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=test_engine)


@pytest.fixture(scope="session", autouse=True)
def setup_test_database():
    """Create all tables and seed data once for the test session."""
    Base.metadata.create_all(bind=test_engine)
    db = TestingSessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()
    yield
    Base.metadata.drop_all(bind=test_engine)


@pytest.fixture
def db_session() -> Generator[Session, None, None]:
    """Provide a transactional database session for a test."""
    session = TestingSessionLocal()
    try:
        yield session
    finally:
        session.close()


@pytest.fixture
def client(db_session: Session) -> Generator[TestClient, None, None]:
    """TestClient fixture with dependency override for get_db."""

    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


@pytest.fixture
def employee_token(db_session: Session) -> str:
    """Generate a valid JWT token for test employee."""
    user = db_session.query(User).filter(User.email == "test@example.com").first()
    return create_access_token(
        data={"sub": user.email, "user_id": user.id, "role": user.role}
    )


@pytest.fixture
def auth_headers(employee_token: str) -> dict:
    """Authorization headers for test employee."""
    return {"Authorization": f"Bearer {employee_token}"}


@pytest.fixture
def admin_token(db_session: Session) -> str:
    """Generate a valid JWT token for test admin."""
    admin = db_session.query(User).filter(User.email == "admin@example.com").first()
    return create_access_token(
        data={"sub": admin.email, "user_id": admin.id, "role": admin.role}
    )


@pytest.fixture
def admin_auth_headers(admin_token: str) -> dict:
    """Authorization headers for test admin."""
    return {"Authorization": f"Bearer {admin_token}"}
