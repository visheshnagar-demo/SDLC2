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


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


@pytest.fixture(autouse=True)
def setup_database():
    Base.metadata.create_all(bind=engine)
    app.dependency_overrides[get_db] = override_get_db
    yield
    Base.metadata.drop_all(bind=engine)
    app.dependency_overrides.clear()


@pytest.fixture
def client():
    with TestClient(app) as test_client:
        yield test_client


def test_add_new_task_and_list(client):
    """Scenario 1: Adding a new task - User types 'Buy groceries' and adds it; appears in the task list."""
    response = client.post("/api/v1/tasks", json={"title": "Buy groceries"})
    assert response.status_code in [200, 201]

    list_res = client.get("/api/v1/tasks")
    assert list_res.status_code == 200
    assert "Buy groceries" in list_res.text


def test_empty_task_not_added(client):
    """Scenario 1 Edge Cases: Empty task description should not be added."""
    # Empty string
    response = client.post("/api/v1/tasks", json={"title": ""})
    assert response.status_code in [400, 422]

    # Whitespace only
    response_ws = client.post("/api/v1/tasks", json={"title": "   "})
    assert response_ws.status_code in [400, 422]


def test_mark_task_completed_and_unmark(client):
    """Scenario 2: Marking a task as completed & unmarking on toggle."""
    # Add task
    create_res = client.post("/api/v1/tasks", json={"title": "Buy groceries"})
    task_id = create_res.json()["id"]

    # Mark as completed
    patch_res = client.patch(f"/api/v1/tasks/{task_id}", json={"is_completed": True})
    assert patch_res.status_code == 200
    assert patch_res.json()["is_completed"] is True

    # Edge case: Clicking an already completed task should unmark it
    unmark_res = client.patch(f"/api/v1/tasks/{task_id}", json={"is_completed": False})
    assert unmark_res.status_code == 200
    assert unmark_res.json()["is_completed"] is False


def test_delete_task(client):
    """Scenario 3: Deleting a task - permanently removes task from the list."""
    # Add task
    create_res = client.post("/api/v1/tasks", json={"title": "Buy groceries"})
    task_id = create_res.json()["id"]

    # Delete task
    del_res = client.delete(f"/api/v1/tasks/{task_id}")
    assert del_res.status_code in [200, 204]

    # Verify task is no longer in list
    list_res = client.get("/api/v1/tasks")
    assert "Buy groceries" not in list_res.text