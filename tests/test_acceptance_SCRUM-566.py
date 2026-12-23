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


# TC-BE-01: Create Task with Valid Title
def test_create_task_valid(client):
    payload = {"title": "Buy groceries", "description": "Milk, eggs, bread"}
    response = client.post("/api/v1/tasks", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Buy groceries"
    assert data["is_completed"] is False
    assert "id" in data


# TC-BE-02: Create Task Validation (Empty / Whitespace Title)
def test_create_task_empty_title_validation(client):
    res_empty = client.post("/api/v1/tasks", json={"title": ""})
    assert res_empty.status_code == 422

    res_whitespace = client.post("/api/v1/tasks", json={"title": "   "})
    assert res_whitespace.status_code == 422


# TC-BE-03: List Tasks
def test_list_tasks(client):
    client.post("/api/v1/tasks", json={"title": "Task A"})
    client.post("/api/v1/tasks", json={"title": "Task B"})

    response = client.get("/api/v1/tasks")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data or isinstance(data, list)


# TC-BE-04: Get Task by ID
def test_get_task_by_id(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Task to find"})
    assert create_res.status_code == 201
    task_id = create_res.json()["id"]

    response = client.get(f"/api/v1/tasks/{task_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == task_id
    assert data["title"] == "Task to find"


def test_get_task_not_found(client):
    response = client.get("/api/v1/tasks/nonexistent-id-999")
    assert response.status_code == 404


# TC-BE-05: Mark Task as Completed
def test_mark_task_completed(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Buy groceries"})
    assert create_res.status_code == 201
    task_id = create_res.json()["id"]
    assert create_res.json()["is_completed"] is False

    patch_res = client.patch(f"/api/v1/tasks/{task_id}", json={"is_completed": True})
    assert patch_res.status_code == 200
    assert patch_res.json()["is_completed"] is True


# TC-BE-06: Unmark / Toggle Completed Task
def test_unmark_task_completed(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Buy groceries"})
    task_id = create_res.json()["id"]

    patch_res = client.patch(f"/api/v1/tasks/{task_id}", json={"is_completed": True})
    assert patch_res.status_code == 200
    assert patch_res.json()["is_completed"] is True

    unmark_res = client.patch(f"/api/v1/tasks/{task_id}", json={"is_completed": False})
    assert unmark_res.status_code == 200
    assert unmark_res.json()["is_completed"] is False


# TC-BE-07: Delete Task
def test_delete_task(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Buy groceries"})
    assert create_res.status_code == 201
    task_id = create_res.json()["id"]

    del_res = client.delete(f"/api/v1/tasks/{task_id}")
    assert del_res.status_code == 204

    get_res = client.get(f"/api/v1/tasks/{task_id}")
    assert get_res.status_code == 404


def test_delete_task_not_found(client):
    del_res = client.delete("/api/v1/tasks/nonexistent-id-999")
    assert del_res.status_code == 404