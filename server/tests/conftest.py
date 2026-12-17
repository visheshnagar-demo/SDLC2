import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from server.database import Base, get_db, seed_data
from server.main import app
from server.security import create_access_token
from server.models import User

TEST_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    TEST_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="session", autouse=True)
def _create_schema_once():
    from server import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
    db = TestingSessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()
    yield
    Base.metadata.drop_all(bind=engine)


def _override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = _override_get_db


@pytest.fixture
def db_session():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture
def client():
    with TestClient(app) as c:
        yield c


@pytest.fixture
def customer_user(db_session):
    user = db_session.query(User).filter(User.email == "test@example.com").first()
    return user


@pytest.fixture
def admin_user(db_session):
    user = db_session.query(User).filter(User.email == "admin@example.com").first()
    return user


@pytest.fixture
def staff_user(db_session):
    user = db_session.query(User).filter(User.email == "staff@example.com").first()
    return user


@pytest.fixture
def customer_token(customer_user):
    token = create_access_token(
        {
            "sub": customer_user.id,
            "email": customer_user.email,
            "role": customer_user.role,
            "full_name": customer_user.full_name,
        }
    )
    return token


@pytest.fixture
def admin_token(admin_user):
    token = create_access_token(
        {
            "sub": admin_user.id,
            "email": admin_user.email,
            "role": admin_user.role,
            "full_name": admin_user.full_name,
        }
    )
    return token


@pytest.fixture
def staff_token(staff_user):
    token = create_access_token(
        {
            "sub": staff_user.id,
            "email": staff_user.email,
            "role": staff_user.role,
            "full_name": staff_user.full_name,
        }
    )
    return token


@pytest.fixture
def customer_headers(customer_token):
    return {"Authorization": f"Bearer {customer_token}"}


@pytest.fixture
def admin_headers(admin_token):
    return {"Authorization": f"Bearer {admin_token}"}


@pytest.fixture
def staff_headers(staff_token):
    return {"Authorization": f"Bearer {staff_token}"}
