def test_list_categories(client):
    # AC: Public can list categories
    response = client.get("/api/v1/categories")
    assert response.status_code == 200
    data = response.json()
    assert isinstance(data, list)
    assert len(data) >= 1
    category_names = [c["name"] for c in data]
    assert "Appetizers" in category_names


def test_create_category_admin(client, admin_headers):
    # AC: Admins can create new categories
    payload = {
        "name": "Chef Specials",
        "description": "Seasonal and limited time dishes crafted by the head chef",
        "is_active": True,
    }
    response = client.post("/api/v1/categories", json=payload, headers=admin_headers)
    assert response.status_code == 201
    data = response.json()
    assert data["name"] == "Chef Specials"
    assert (
        data["description"]
        == "Seasonal and limited time dishes crafted by the head chef"
    )
    assert data["is_active"] is True
    assert "id" in data


def test_create_category_customer_forbidden(client, customer_headers):
    # AC: Regular customers cannot create categories
    payload = {
        "name": "Customer Category",
        "description": "Should fail",
    }
    response = client.post("/api/v1/categories", json=payload, headers=customer_headers)
    assert response.status_code == 403


def test_create_duplicate_category(client, admin_headers):
    # AC: Duplicate category name returns 409
    payload = {
        "name": "Appetizers",
        "description": "Duplicate appetizers",
    }
    response = client.post("/api/v1/categories", json=payload, headers=admin_headers)
    assert response.status_code == 409


def test_get_category_by_id(client):
    # AC: Get category details with menu items
    list_res = client.get("/api/v1/categories")
    first_cat = list_res.json()[0]
    cat_id = first_cat["id"]

    response = client.get(f"/api/v1/categories/{cat_id}")
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == cat_id
    assert "menu_items" in data


def test_update_category_staff(client, staff_headers):
    # AC: Staff can update category details
    # Create category first
    create_res = client.post(
        "/api/v1/categories",
        json={"name": "Sides & Extras", "description": "Side orders"},
        headers=staff_headers,
    )
    assert create_res.status_code == 201
    cat_id = create_res.json()["id"]

    update_payload = {
        "description": "Delicious side orders, sauces, and extra bread",
    }
    response = client.put(
        f"/api/v1/categories/{cat_id}", json=update_payload, headers=staff_headers
    )
    assert response.status_code == 200
    assert (
        response.json()["description"]
        == "Delicious side orders, sauces, and extra bread"
    )


def test_delete_category_admin(client, admin_headers):
    # AC: Admin can delete a category
    create_res = client.post(
        "/api/v1/categories",
        json={"name": "Temporary Category", "description": "To be deleted"},
        headers=admin_headers,
    )
    cat_id = create_res.json()["id"]

    del_res = client.delete(f"/api/v1/categories/{cat_id}", headers=admin_headers)
    assert del_res.status_code == 204

    # Verify 404
    get_res = client.get(f"/api/v1/categories/{cat_id}")
    assert get_res.status_code == 404


def test_delete_category_customer_forbidden(client, customer_headers):
    # AC: Customer cannot delete category
    list_res = client.get("/api/v1/categories")
    cat_id = list_res.json()[0]["id"]

    response = client.delete(f"/api/v1/categories/{cat_id}", headers=customer_headers)
    assert response.status_code == 403
