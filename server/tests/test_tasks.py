def test_create_task_success(client):
    payload = {"title": "Buy groceries", "description": "Milk, Bread, Cheese"}
    response = client.post("/api/v1/tasks", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Buy groceries"
    assert data["description"] == "Milk, Bread, Cheese"
    assert data["is_completed"] is False
    assert "id" in data
    assert "created_at" in data
    assert "updated_at" in data


def test_create_task_minimal(client):
    payload = {"title": "Write documentation"}
    response = client.post("/api/v1/tasks", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "Write documentation"
    assert data["description"] is None
    assert data["is_completed"] is False


def test_create_task_empty_title_validation(client):
    response = client.post("/api/v1/tasks", json={"title": ""})
    assert response.status_code == 422

    response_ws = client.post("/api/v1/tasks", json={"title": "   "})
    assert response_ws.status_code == 422


def test_list_tasks_and_pagination(client):
    # Create two tasks
    client.post("/api/v1/tasks", json={"title": "Task 1"})
    client.post("/api/v1/tasks", json={"title": "Task 2"})

    response = client.get("/api/v1/tasks?skip=0&limit=10")
    assert response.status_code == 200
    data = response.json()
    assert "items" in data
    assert "total" in data
    assert data["total"] >= 2
    assert len(data["items"]) >= 2
    assert data["skip"] == 0
    assert data["limit"] == 10


def test_get_task_by_id(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Unique Task"})
    task_id = create_res.json()["id"]

    response = client.get(f"/api/v1/tasks/{task_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == task_id
    assert data["title"] == "Unique Task"


def test_get_nonexistent_task(client):
    response = client.get("/api/v1/tasks/non-existent-uuid-1234")
    assert response.status_code == 404
    assert "not found" in response.json()["detail"].lower()


def test_toggle_task_completed(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Task to complete"})
    task_id = create_res.json()["id"]
    assert create_res.json()["is_completed"] is False

    # Mark completed
    patch_res = client.patch(f"/api/v1/tasks/{task_id}", json={"is_completed": True})
    assert patch_res.status_code == 200
    assert patch_res.json()["is_completed"] is True

    # Unmark / toggle back
    patch_res2 = client.patch(f"/api/v1/tasks/{task_id}", json={"is_completed": False})
    assert patch_res2.status_code == 200
    assert patch_res2.json()["is_completed"] is False


def test_update_task_title_and_description(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Old Title"})
    task_id = create_res.json()["id"]

    patch_res = client.patch(
        f"/api/v1/tasks/{task_id}",
        json={"title": "New Title", "description": "New Desc"},
    )
    assert patch_res.status_code == 200
    assert patch_res.json()["title"] == "New Title"
    assert patch_res.json()["description"] == "New Desc"


def test_update_task_empty_title_validation(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Valid Title"})
    task_id = create_res.json()["id"]

    patch_res = client.patch(f"/api/v1/tasks/{task_id}", json={"title": "   "})
    assert patch_res.status_code == 422


def test_update_nonexistent_task(client):
    response = client.patch(
        "/api/v1/tasks/non-existent-uuid-1234", json={"is_completed": True}
    )
    assert response.status_code == 404


def test_filter_tasks_by_completion(client):
    client.post("/api/v1/tasks", json={"title": "Pending Task"})
    done_res = client.post("/api/v1/tasks", json={"title": "Done Task"})
    done_id = done_res.json()["id"]
    client.patch(f"/api/v1/tasks/{done_id}", json={"is_completed": True})

    # Filter completed
    res_completed = client.get("/api/v1/tasks?is_completed=true")
    assert res_completed.status_code == 200
    for item in res_completed.json()["items"]:
        assert item["is_completed"] is True

    # Filter active
    res_active = client.get("/api/v1/tasks?is_completed=false")
    assert res_active.status_code == 200
    for item in res_active.json()["items"]:
        assert item["is_completed"] is False


def test_delete_task_success(client):
    create_res = client.post("/api/v1/tasks", json={"title": "Task to delete"})
    task_id = create_res.json()["id"]

    delete_res = client.delete(f"/api/v1/tasks/{task_id}")
    assert delete_res.status_code == 204

    # Verify task is deleted
    get_res = client.get(f"/api/v1/tasks/{task_id}")
    assert get_res.status_code == 404


def test_delete_nonexistent_task(client):
    response = client.delete("/api/v1/tasks/non-existent-uuid-1234")
    assert response.status_code == 404
