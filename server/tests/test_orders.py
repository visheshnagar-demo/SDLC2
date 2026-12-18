from fastapi.testclient import TestClient


def test_place_order_success(client: TestClient, auth_headers: dict):
    # Get available item
    menu_res = client.get("/api/v1/cafeteria/menu?category=Lunch&is_available=true")
    item = menu_res.json()[0]

    payload = {
        "items": [
            {
                "menu_item_id": item["id"],
                "quantity": 2,
                "special_instructions": "Dressing on the side",
            }
        ],
        "pickup_time": "12:30 PM",
        "notes": "Please pack with extra napkins",
    }
    response = client.post(
        "/api/v1/cafeteria/orders", json=payload, headers=auth_headers
    )
    assert response.status_code == 201
    order = response.json()
    assert order["pickup_time"] == "12:30 PM"
    assert order["status"] == "CONFIRMED"
    expected_total = round(item["price"] * 2, 2)
    assert order["total_amount"] == expected_total
    assert len(order["order_items"]) == 1
    assert order["order_items"][0]["quantity"] == 2
    assert order["order_items"][0]["special_instructions"] == "Dressing on the side"


def test_place_order_empty_cart_fails(client: TestClient, auth_headers: dict):
    payload = {
        "items": [],
        "pickup_time": "12:30 PM",
    }
    response = client.post(
        "/api/v1/cafeteria/orders", json=payload, headers=auth_headers
    )
    assert response.status_code == 400
    assert "cart cannot be empty" in response.json()["detail"].lower()


def test_place_order_missing_pickup_time_fails(client: TestClient, auth_headers: dict):
    menu_res = client.get("/api/v1/cafeteria/menu")
    item = menu_res.json()[0]

    payload = {
        "items": [{"menu_item_id": item["id"], "quantity": 1}],
        "pickup_time": "   ",
    }
    response = client.post(
        "/api/v1/cafeteria/orders", json=payload, headers=auth_headers
    )
    assert response.status_code == 400
    assert "pickup time is required" in response.json()["detail"].lower()


def test_place_order_sold_out_item_fails(client: TestClient, auth_headers: dict):
    # Find sold out item
    menu_res = client.get("/api/v1/cafeteria/menu?is_available=false")
    sold_out_items = menu_res.json()
    assert len(sold_out_items) > 0
    sold_out_item = sold_out_items[0]

    payload = {
        "items": [{"menu_item_id": sold_out_item["id"], "quantity": 1}],
        "pickup_time": "1:00 PM",
    }
    response = client.post(
        "/api/v1/cafeteria/orders", json=payload, headers=auth_headers
    )
    assert response.status_code == 400
    assert "sold out" in response.json()["detail"].lower()


def test_place_order_nonexistent_item_fails(client: TestClient, auth_headers: dict):
    payload = {
        "items": [{"menu_item_id": "nonexistent-item-uuid-99999", "quantity": 1}],
        "pickup_time": "1:00 PM",
    }
    response = client.post(
        "/api/v1/cafeteria/orders", json=payload, headers=auth_headers
    )
    assert response.status_code == 404
    assert "not found" in response.json()["detail"].lower()


def test_place_order_insufficient_stock_fails(client: TestClient, auth_headers: dict):
    menu_res = client.get("/api/v1/cafeteria/menu?is_available=true")
    item = menu_res.json()[0]

    payload = {
        "items": [{"menu_item_id": item["id"], "quantity": 999999}],
        "pickup_time": "1:00 PM",
    }
    response = client.post(
        "/api/v1/cafeteria/orders", json=payload, headers=auth_headers
    )
    assert response.status_code == 400
    assert "insufficient stock" in response.json()["detail"].lower()


def test_get_orders_history(client: TestClient, auth_headers: dict):
    response = client.get("/api/v1/cafeteria/orders", headers=auth_headers)
    assert response.status_code == 200
    orders = response.json()
    assert isinstance(orders, list)
    assert len(orders) >= 1


def test_get_single_order_details(client: TestClient, auth_headers: dict):
    history_res = client.get("/api/v1/cafeteria/orders", headers=auth_headers)
    order_id = history_res.json()[0]["id"]

    response = client.get(f"/api/v1/cafeteria/orders/{order_id}", headers=auth_headers)
    assert response.status_code == 200
    order = response.json()
    assert order["id"] == order_id
    assert "order_items" in order


def test_update_order_status(client: TestClient, auth_headers: dict):
    history_res = client.get("/api/v1/cafeteria/orders", headers=auth_headers)
    order_id = history_res.json()[0]["id"]

    payload = {"status": "PREPARING"}
    response = client.patch(
        f"/api/v1/cafeteria/orders/{order_id}/status",
        json=payload,
        headers=auth_headers,
    )
    assert response.status_code == 200
    assert response.json()["status"] == "PREPARING"


def test_cancel_order_success(client: TestClient, auth_headers: dict):
    # Place a new order
    menu_res = client.get("/api/v1/cafeteria/menu?is_available=true")
    item = menu_res.json()[0]

    place_res = client.post(
        "/api/v1/cafeteria/orders",
        json={
            "items": [{"menu_item_id": item["id"], "quantity": 1}],
            "pickup_time": "2:00 PM",
        },
        headers=auth_headers,
    )
    order_id = place_res.json()["id"]

    # Cancel it
    cancel_res = client.post(
        f"/api/v1/cafeteria/orders/{order_id}/cancel", headers=auth_headers
    )
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "CANCELLED"
