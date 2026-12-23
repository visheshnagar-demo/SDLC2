import pytest
from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from server.database import Base, get_db
from server.main import app

SQLALCHEMY_DATABASE_URL = "sqlite:///:memory:"

engine = create_engine(
    SQLALCHEMY_DATABASE_URL,
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


@pytest.fixture(scope="session", autouse=True)
def setup_test_db():
    Base.metadata.create_all(bind=engine)
    yield
    Base.metadata.drop_all(bind=engine)


@pytest.fixture
def db_session():
    connection = engine.connect()
    transaction = connection.begin()
    session = TestingSessionLocal(bind=connection)

    yield session

    session.close()
    transaction.rollback()
    connection.close()


@pytest.fixture
def client(db_session):
    def override_get_db():
        try:
            yield db_session
        finally:
            pass

    app.dependency_overrides[get_db] = override_get_db
    with TestClient(app) as test_client:
        yield test_client
    app.dependency_overrides.clear()


def test_add_task_scenario_1(client):
    payload = {"title": "Buy groceries"}
    response = client.post("/api/v1/tasks", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Buy groceries"
    assert data["is_completed"] is False
    assert "id" in data


def test_add_task_empty_rejected(client):
    response = client.post("/api/v1/tasks", json={"title": ""})
    assert response.status_code == 422


def test_mark_task_as_completed_and_unmark_scenario_2(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Buy groceries"})
    assert create_res.status_code == 201
    task_id = create_res.json()["id"]

    patch_res = client.patch(f"/api/v1/tasks/{task_id}", json={"is_completed": True})
    assert patch_res.status_code == 200
    assert patch_res.json()["is_completed"] is True

    unmark_res = client.patch(f"/api/v1/tasks/{task_id}", json={"is_completed": False})
    assert unmark_res.status_code == 200
    assert unmark_res.json()["is_completed"] is False


def test_delete_task_scenario_3(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Buy groceries"})
    assert create_res.status_code == 201
    task_id = create_res.json()["id"]

    delete_res = client.delete(f"/api/v1/tasks/{task_id}")
    assert delete_res.status_code == 204

    get_res = client.get(f"/api/v1/tasks/{task_id}")
    assert get_res.status_code == 404