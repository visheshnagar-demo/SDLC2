from fastapi.testclient import TestClient


def test_register_user_success(client: TestClient):
    payload = {
        "email": "new.employee@company.com",
        "password": "securepassword123",
        "full_name": "Jane Employee",
        "role": "employee",
    }
    response = client.post("/api/v1/cafeteria/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "new.employee@company.com"
    assert data["full_name"] == "Jane Employee"
    assert "hashed_password" not in data
    assert data["is_active"] is True


def test_register_duplicate_email_fails(client: TestClient):
    payload = {
        "email": "test@example.com",
        "password": "anotherpassword",
        "full_name": "Duplicate User",
    }
    response = client.post("/api/v1/cafeteria/auth/register", json=payload)
    assert response.status_code == 400
    assert "already exists" in response.json()["detail"].lower()


def test_login_success_json(client: TestClient):
    payload = {
        "email": "test@example.com",
        "password": "testpassword",
    }
    response = client.post("/api/v1/cafeteria/auth/login", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "test@example.com"


def test_login_success_form_data(client: TestClient):
    response = client.post(
        "/api/v1/cafeteria/auth/login",
        data={"username": "test@example.com", "password": "testpassword"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"


def test_login_invalid_password_returns_401(client: TestClient):
    payload = {
        "email": "test@example.com",
        "password": "wrongpassword",
    }
    response = client.post("/api/v1/cafeteria/auth/login", json=payload)
    assert response.status_code == 401
    assert "invalid email or password" in response.json()["detail"].lower()


def test_login_nonexistent_user_returns_401(client: TestClient):
    payload = {
        "email": "nonexistent@company.com",
        "password": "somepassword",
    }
    response = client.post("/api/v1/cafeteria/auth/login", json=payload)
    assert response.status_code == 401
    assert "invalid email or password" in response.json()["detail"].lower()


def test_get_me_authenticated(client: TestClient, auth_headers: dict):
    response = client.get("/api/v1/cafeteria/auth/me", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test@example.com"


def test_get_me_unauthorized(client: TestClient):
    response = client.get("/api/v1/cafeteria/auth/me")
    assert response.status_code == 401


def test_logout_success(client: TestClient, auth_headers: dict):
    response = client.post("/api/v1/cafeteria/auth/logout", headers=auth_headers)
    assert response.status_code == 200
    data = response.json()
    assert "successfully logged out" in data["message"].lower()


def test_admin_login_success(client: TestClient):
    payload = {
        "email": "admin@example.com",
        "password": "adminpassword",
    }
    response = client.post("/api/v1/cafeteria/auth/login", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert data["user"]["role"] == "admin"
