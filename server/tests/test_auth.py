def test_root_endpoint(client):
    # AC: Root endpoint returns service details
    response = client.get("/")
    assert response.status_code == 200
    data = response.json()
    assert "Restaurant Management System API" in data["message"]


def test_health_check_endpoint(client):
    # AC: Health check returns healthy status
    response = client.get("/health")
    assert response.status_code == 200
    assert response.json()["status"] == "healthy"

    response2 = client.get("/api/v1/health")
    assert response2.status_code == 200
    assert response2.json()["status"] == "healthy"


def test_user_registration_success(client):
    # AC: Secure registration via JWT with role-based access control
    payload = {
        "email": "newcustomer@example.com",
        "password": "securepassword123",
        "full_name": "New Customer",
        "role": "customer",
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 201
    data = response.json()
    assert data["email"] == "newcustomer@example.com"
    assert data["full_name"] == "New Customer"
    assert data["role"] == "customer"
    assert data["is_active"] is True
    assert "id" in data


def test_user_registration_duplicate_email(client):
    # AC: Duplicate registration returns 409 Conflict
    payload = {
        "email": "test@example.com",
        "password": "somepassword123",
        "full_name": "Existing User",
    }
    response = client.post("/api/v1/auth/register", json=payload)
    assert response.status_code == 409
    assert "already exists" in response.json()["detail"]


def test_user_login_success(client):
    # AC: User login authenticates credentials and returns JWT token
    payload = {
        "email": "test@example.com",
        "password": "testpassword",
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["token_type"] == "bearer"
    assert data["user"]["email"] == "test@example.com"
    assert data["user"]["role"] == "customer"


def test_user_login_invalid_password(client):
    # AC: User login with invalid password returns 401
    payload = {
        "email": "test@example.com",
        "password": "wrongpassword",
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 401
    assert "Invalid email or password" in response.json()["detail"]


def test_user_login_nonexistent_email(client):
    # AC: User login with non-existent email returns 401
    payload = {
        "email": "nonexistent@example.com",
        "password": "somepassword",
    }
    response = client.post("/api/v1/auth/login", json=payload)
    assert response.status_code == 401


def test_get_current_user_profile(client, customer_headers):
    # AC: Authenticated user can fetch their own profile
    response = client.get("/api/v1/auth/me", headers=customer_headers)
    assert response.status_code == 200
    data = response.json()
    assert data["email"] == "test@example.com"
    assert data["role"] == "customer"


def test_get_current_user_unauthorized(client):
    # AC: Unauthenticated request returns 401
    response = client.get("/api/v1/auth/me")
    assert response.status_code == 401
