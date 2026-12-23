"""Unit and integration tests for tasks API."""


def test_add_new_task_and_list(client):
    """Scenario 1: Adding a new task - User types 'Buy groceries' and adds it; appears in the task list."""
    response = client.post("/api/v1/tasks", json={"title": "Buy groceries"})
    assert response.status_code in [200, 201]
    data = response.json()
    assert data["title"] == "Buy groceries"
    assert data["is_completed"] is False
    assert "id" in data

    list_res = client.get("/api/v1/tasks")
    assert list_res.status_code == 200
    assert "Buy groceries" in list_res.text


def test_empty_task_not_added(client):
    """Scenario 1 Edge Cases: Empty task title should not be added."""
    # Empty string
    response = client.post("/api/v1/tasks", json={"title": ""})
    assert response.status_code in [400, 422]

    # Whitespace only
    response_ws = client.post("/api/v1/tasks", json={"title": "   "})
    assert response_ws.status_code in [400, 422]


def test_mark_task_completed_and_unmark(client):
    """Scenario 2: Marking a task as completed & unmarking on toggle."""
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
    create_res = client.post("/api/v1/tasks", json={"title": "Buy groceries"})
    task_id = create_res.json()["id"]

    # Delete task
    del_res = client.delete(f"/api/v1/tasks/{task_id}")
    assert del_res.status_code in [200, 204]

    # Verify task is no longer in list
    list_res = client.get("/api/v1/tasks")
    assert "Buy groceries" not in list_res.text


def test_get_single_task_and_not_found(client):
    """Test retrieving single task and 404 for non-existent task."""
    create_res = client.post("/api/v1/tasks", json={"title": "Single task"})
    task_id = create_res.json()["id"]

    get_res = client.get(f"/api/v1/tasks/{task_id}")
    assert get_res.status_code == 200
    assert get_res.json()["title"] == "Single task"

    not_found = client.get("/api/v1/tasks/non-existent-id")
    assert not_found.status_code == 404


def test_filter_tasks_by_completion(client):
    """Test filtering tasks by is_completed status."""
    res1 = client.post("/api/v1/tasks", json={"title": "Task 1"})
    t1_id = res1.json()["id"]
    client.post("/api/v1/tasks", json={"title": "Task 2"})

    # Complete Task 1
    client.patch(f"/api/v1/tasks/{t1_id}", json={"is_completed": True})

    # Filter completed
    comp_res = client.get("/api/v1/tasks?is_completed=true")
    assert comp_res.status_code == 200
    comp_items = comp_res.json()["items"]
    assert len(comp_items) == 1
    assert comp_items[0]["title"] == "Task 1"

    # Filter active
    act_res = client.get("/api/v1/tasks?is_completed=false")
    assert act_res.status_code == 200
    act_items = act_res.json()["items"]
    assert len(act_items) == 1
    assert act_items[0]["title"] == "Task 2"
