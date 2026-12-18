from fastapi.testclient import TestClient


def test_get_menu_items_list(client: TestClient):
    response = client.get("/api/v1/cafeteria/menu")
    assert response.status_code == 200
    items = response.json()
    assert isinstance(items, list)
    assert len(items) >= 5
    assert any(item["name"] == "Grilled Chicken Salad" for item in items)


def test_filter_menu_by_category(client: TestClient):
    response = client.get("/api/v1/cafeteria/menu?category=Breakfast")
    assert response.status_code == 200
    items = response.json()
    assert len(items) > 0
    assert all(item["category"] == "Breakfast" for item in items)


def test_filter_menu_by_availability(client: TestClient):
    response = client.get("/api/v1/cafeteria/menu?is_available=false")
    assert response.status_code == 200
    items = response.json()
    assert any("Sold Out" in item["name"] for item in items)
    assert all(item["is_available"] is False for item in items)


def test_filter_menu_by_day_of_week(client: TestClient):
    response = client.get("/api/v1/cafeteria/menu?day_of_week=Monday")
    assert response.status_code == 200
    items = response.json()
    assert len(items) > 0
    for item in items:
        assert item["day_of_week"] in ["Monday", "All"]


def test_search_menu_items(client: TestClient):
    response = client.get("/api/v1/cafeteria/menu?search=Salad")
    assert response.status_code == 200
    items = response.json()
    assert len(items) > 0
    assert any("Salad" in item["name"] for item in items)


def test_get_menu_categories(client: TestClient):
    response = client.get("/api/v1/cafeteria/menu/categories")
    assert response.status_code == 200
    categories = response.json()
    assert isinstance(categories, list)
    assert "Breakfast" in categories
    assert "Lunch" in categories
    assert "Beverages" in categories


def test_get_single_menu_item_success(client: TestClient):
    list_res = client.get("/api/v1/cafeteria/menu")
    first_item = list_res.json()[0]
    item_id = first_item["id"]

    response = client.get(f"/api/v1/cafeteria/menu/{item_id}")
    assert response.status_code == 200
    item = response.json()
    assert item["id"] == item_id
    assert item["name"] == first_item["name"]


def test_get_single_menu_item_not_found(client: TestClient):
    response = client.get("/api/v1/cafeteria/menu/nonexistent-item-uuid-12345")
    assert response.status_code == 404
    assert "not found" in response.json()["detail"].lower()


def test_create_menu_item_authenticated(client: TestClient, auth_headers: dict):
    payload = {
        "name": "Chef Special Vegan Burrito",
        "description": "Black beans, seasoned rice, roasted corn, guacamole in flour tortilla.",
        "category": "Lunch",
        "meal_type": "Lunch",
        "price": 8.95,
        "day_of_week": "Tuesday",
        "is_available": True,
        "stock_quantity": 25,
    }
    response = client.post("/api/v1/cafeteria/menu", json=payload, headers=auth_headers)
    assert response.status_code == 201
    created = response.json()
    assert created["name"] == "Chef Special Vegan Burrito"
    assert created["price"] == 8.95


def test_update_menu_item(client: TestClient, auth_headers: dict):
    # Create item
    payload = {
        "name": "Seasonal Fruit Tart",
        "description": "Crisp pastry filled with vanilla custard and fresh kiwi.",
        "category": "Snacks",
        "meal_type": "Snacks",
        "price": 4.50,
        "is_available": True,
        "stock_quantity": 15,
    }
    create_res = client.post(
        "/api/v1/cafeteria/menu", json=payload, headers=auth_headers
    )
    item_id = create_res.json()["id"]

    # Update item
    update_payload = {"price": 4.99, "stock_quantity": 10}
    update_res = client.put(
        f"/api/v1/cafeteria/menu/{item_id}", json=update_payload, headers=auth_headers
    )
    assert update_res.status_code == 200
    updated = update_res.json()
    assert updated["price"] == 4.99
    assert updated["stock_quantity"] == 10


def test_delete_menu_item(client: TestClient, auth_headers: dict):
    # Create item to delete
    payload = {
        "name": "Temporary Special Item",
        "category": "Snacks",
        "meal_type": "Snacks",
        "price": 2.00,
    }
    create_res = client.post(
        "/api/v1/cafeteria/menu", json=payload, headers=auth_headers
    )
    item_id = create_res.json()["id"]

    # Delete
    del_res = client.delete(f"/api/v1/cafeteria/menu/{item_id}", headers=auth_headers)
    assert del_res.status_code == 200

    # Verify deleted
    get_res = client.get(f"/api/v1/cafeteria/menu/{item_id}")
    assert get_res.status_code == 404
