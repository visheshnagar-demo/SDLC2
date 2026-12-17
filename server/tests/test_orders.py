def _create_test_order(client, customer_headers):
    items_res = client.get("/api/v1/menu-items?is_available=true")
    items = items_res.json()
    item = items[0]
    order_res = client.post(
        "/api/v1/orders",
        json={"items": [{"menu_item_id": item["id"], "quantity": 1}]},
        headers=customer_headers,
    )
    assert order_res.status_code == 201
    return order_res.json()


def test_create_order_success(client, customer_headers):
    # AC: Customers can add items to cart and place orders
    items_res = client.get("/api/v1/menu-items?is_available=true")
    items = items_res.json()
    item1 = items[0]
    item2 = items[1]

    payload = {
        "items": [
            {
                "menu_item_id": item1["id"],
                "quantity": 2,
                "special_instructions": "Extra sauce on side",
            },
            {
                "menu_item_id": item2["id"],
                "quantity": 1,
            },
        ],
        "delivery_address": "123 Main Street, Apt 4B",
        "special_notes": "Ring doorbell upon arrival",
    }
    response = client.post("/api/v1/orders", json=payload, headers=customer_headers)
    assert response.status_code == 201
    data = response.json()
    assert data["status"] == "Pending"
    assert data["delivery_address"] == "123 Main Street, Apt 4B"
    assert len(data["order_items"]) == 2

    expected_total = round(item1["price"] * 2 + item2["price"] * 1, 2)
    assert abs(data["total_amount"] - expected_total) < 0.01


def test_create_order_nonexistent_item(client, customer_headers):
    # AC: Placing order with invalid menu item returns 404
    payload = {
        "items": [
            {
                "menu_item_id": "non-existent-menu-item-9999",
                "quantity": 1,
            }
        ]
    }
    response = client.post("/api/v1/orders", json=payload, headers=customer_headers)
    assert response.status_code == 404


def test_list_orders_customer_and_admin(client, customer_headers, admin_headers):
    # AC: Customers view their own orders; Admin/Staff view all orders
    _create_test_order(client, customer_headers)

    # Customer gets their orders
    cust_res = client.get("/api/v1/orders", headers=customer_headers)
    assert cust_res.status_code == 200
    cust_orders = cust_res.json()
    assert isinstance(cust_orders, list)
    assert len(cust_orders) >= 1

    # Admin gets all orders
    admin_res = client.get("/api/v1/orders", headers=admin_headers)
    assert admin_res.status_code == 200
    admin_orders = admin_res.json()
    assert isinstance(admin_orders, list)
    assert len(admin_orders) >= len(cust_orders)


def test_get_order_by_id(client, customer_headers):
    # AC: View real-time order status and details
    created = _create_test_order(client, customer_headers)
    order_id = created["id"]

    response = client.get(f"/api/v1/orders/{order_id}", headers=customer_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == order_id
    assert "order_items" in data
    assert "status" in data


def test_update_order_status_workflow(client, staff_headers, customer_headers):
    # AC: Orders transition through standard statuses: Pending, Preparing, Ready, Completed
    created = _create_test_order(client, customer_headers)
    order_id = created["id"]

    # Transition to Preparing
    prep_res = client.patch(
        f"/api/v1/orders/{order_id}/status",
        json={"status": "Preparing"},
        headers=staff_headers,
    )
    assert prep_res.status_code == 200
    assert prep_res.json()["status"] == "Preparing"

    # Transition to Ready
    ready_res = client.patch(
        f"/api/v1/orders/{order_id}/status",
        json={"status": "Ready"},
        headers=staff_headers,
    )
    assert ready_res.status_code == 200
    assert ready_res.json()["status"] == "Ready"

    # Transition to Completed
    comp_res = client.patch(
        f"/api/v1/orders/{order_id}/status",
        json={"status": "Completed"},
        headers=staff_headers,
    )
    assert comp_res.status_code == 200
    assert comp_res.json()["status"] == "Completed"


def test_update_order_status_invalid(client, staff_headers, customer_headers):
    # AC: Invalid status returns 400 Bad Request
    created = _create_test_order(client, customer_headers)
    order_id = created["id"]

    response = client.patch(
        f"/api/v1/orders/{order_id}/status",
        json={"status": "InvalidStatus123"},
        headers=staff_headers,
    )
    assert response.status_code == 400


def test_cancel_order_customer(client, customer_headers):
    # AC: Customer can cancel their pending order
    created = _create_test_order(client, customer_headers)
    order_id = created["id"]

    cancel_res = client.post(
        f"/api/v1/orders/{order_id}/cancel", headers=customer_headers
    )
    assert cancel_res.status_code == 200
    assert cancel_res.json()["status"] == "Cancelled"
