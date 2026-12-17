def test_list_menu_items(client):
    # AC: Public can list menu items with filters and pagination
    response = client.get("/api/v1/menu-items")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    item_names = [i["name"] for i in data]
    assert "Crispy Calamari" in item_names


def test_filter_menu_items_by_search(client):
    # AC: Search menu items by query string
    response = client.get("/api/v1/menu-items?search=Steak")
    assert response.status_code == 200
    data = response.json()
    assert len(data) >= 1
    assert "Grilled Ribeye Steak" in data[0]["name"]


def test_create_menu_item_admin(client, admin_headers):
    # AC: Admins/Staff can create menu items
    cat_res = client.get("/api/v1/categories")
    cat_id = cat_res.json()[0]["id"]

    payload = {
        "category_id": cat_id,
        "name": "Artisan Garlic Bread",
        "description": "Crusty baguette with roasted garlic and fresh herb butter",
        "price": 6.50,
        "is_available": True,
        "image_url": "https://images.unsplash.com/photo-1573140247632-f8fd74997d5c?w=500",
    }
    response = client.post("/api/v1/menu-items", json=payload, headers=admin_headers)
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Artisan Garlic Bread"
    assert data["price"] == 6.50
    assert data["category_id"] == cat_id
    assert "id" in data


def test_create_menu_item_invalid_category(client, admin_headers):
    # AC: Creating menu item for non-existent category returns 404
    payload = {
        "category_id": "non-existent-cat-id-12345",
        "name": "Mystery Dish",
        "price": 10.00,
    }
    response = client.post("/api/v1/menu-items", json=payload, headers=admin_headers)
    assert response.status_code == 404


def test_create_menu_item_customer_forbidden(client, customer_headers):
    # AC: Regular customer cannot create menu items
    cat_res = client.get("/api/v1/categories")
    cat_id = cat_res.json()[0]["id"]

    payload = {
        "category_id": cat_id,
        "name": "Customer Special",
        "price": 5.00,
    }
    response = client.post("/api/v1/menu-items", json=payload, headers=customer_headers)
    assert response.status_code == 403


def test_get_menu_item_by_id(client):
    # AC: Retrieve single menu item
    items_res = client.get("/api/v1/menu-items")
    item_id = items_res.json()[0]["id"]

    response = client.get(f"/api/v1/menu-items/{item_id}")
    assert response.status_code == 200
    assert response.json()["id"] == item_id


def test_update_menu_item_staff(client, staff_headers):
    # AC: Staff can update price and availability of an item
    cat_res = client.get("/api/v1/categories")
    cat_id = cat_res.json()[0]["id"]

    create_res = client.post(
        "/api/v1/menu-items",
        json={
            "category_id": cat_id,
            "name": "Item To Update",
            "price": 10.00,
            "is_available": True,
        },
        headers=staff_headers,
    )
    assert create_res.status_code == 201
    item_id = create_res.json()["id"]

    update_payload = {
        "price": 14.25,
        "is_available": False,
    }
    response = client.put(
        f"/api/v1/menu-items/{item_id}", json=update_payload, headers=staff_headers
    )
    assert response.status_code == 200
    data = response.json()
    assert data["price"] == 14.25
    assert data["is_available"] is False


def test_delete_menu_item_admin(client, admin_headers):
    # AC: Admin can delete menu items
    cat_res = client.get("/api/v1/categories")
    cat_id = cat_res.json()[0]["id"]

    create_res = client.post(
        "/api/v1/menu-items",
        json={"category_id": cat_id, "name": "Temp Item", "price": 4.00},
        headers=admin_headers,
    )
    item_id = create_res.json()["id"]

    del_res = client.delete(f"/api/v1/menu-items/{item_id}", headers=admin_headers)
    assert del_res.status_code == 204

    # Verify 404
    get_res = client.get(f"/api/v1/menu-items/{item_id}")
    assert get_res.status_code == 404
