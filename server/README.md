# Restaurant Management System - Backend API

Backend RESTful API service for Restaurant Management System, providing secure User Authentication (Customer, Staff, Admin), Menu and Category Management, and an Ordering Service.

## Tech Stack
- **Language**: Python 3.11+
- **Framework**: FastAPI
- **ORM**: SQLAlchemy 2.0
- **Database**: SQLite (local/test) / PostgreSQL (production)
- **Authentication**: JWT (JSON Web Tokens) with bcrypt password hashing
- **Testing**: pytest, pytest-asyncio, httpx

---

## API Endpoints

### Authentication (`/api/v1/auth`)
- `POST /api/v1/auth/register` — Register a new user account (Customer, Staff, Admin)
- `POST /api/v1/auth/login` — Log in with email and password, receives JWT token
- `GET /api/v1/auth/me` — Retrieve profile of the currently authenticated user

### Categories (`/api/v1/categories`)
- `GET /api/v1/categories` — List all categories (with items)
- `POST /api/v1/categories` — Create a new category (*Staff/Admin*)
- `GET /api/v1/categories/{category_id}` — Get category details
- `PUT /api/v1/categories/{category_id}` — Update category (*Staff/Admin*)
- `DELETE /api/v1/categories/{category_id}` — Delete category (*Admin*)

### Menu Items (`/api/v1/menu-items`)
- `GET /api/v1/menu-items` — List menu items with search and category filters
- `POST /api/v1/menu-items` — Create a new menu item (*Staff/Admin*)
- `GET /api/v1/menu-items/{item_id}` — Get menu item details
- `PUT /api/v1/menu-items/{item_id}` — Update menu item (*Staff/Admin*)
- `DELETE /api/v1/menu-items/{item_id}` — Delete menu item (*Admin*)

### Orders (`/api/v1/orders`)
- `POST /api/v1/orders` — Place a new food order from cart (*Authenticated Customer*)
- `GET /api/v1/orders` — List orders (Customers see own orders; Staff/Admin see all)
- `GET /api/v1/orders/{order_id}` — Get order details and tracking status
- `PATCH /api/v1/orders/{order_id}/status` — Update order status (Pending -> Preparing -> Ready -> Completed -> Cancelled) (*Staff/Admin*)
- `POST /api/v1/orders/{order_id}/cancel` — Cancel pending order

### System & Health
- `GET /` — API root information
- `GET /health` / `GET /api/v1/health` — System health check

---

## Local Development & Setup

### 1. Environment Setup
```bash
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate
pip install -r server/requirements.txt
```

### 2. Configure Environment Variables
Create a `.env` file at the repository root:
```env
DATABASE_URL=sqlite:///./restaurant.db
JWT_SECRET_KEY=restaurant-management-super-secret-jwt-key-2026
ACCESS_TOKEN_EXPIRE_MINUTES=1440
ALLOWED_ORIGINS=http://localhost:5173,http://localhost:3000
```

### 3. Run the Development Server
From the repository root:
```bash
python -m uvicorn server.main:app --reload --host 0.0.0.0 --port 8000
```
API Documentation will be available at `http://localhost:8000/docs`.

### 4. Running Automated Tests
```bash
pytest
```

---

## Test Credentials

The database is seeded on startup with ready-to-use accounts:
- **Customer Account**: `test@example.com` / `testpassword` (Role: `customer`)
- **Admin Account**: `admin@example.com` / `adminpassword` (Role: `admin`)
- **Staff Account**: `staff@example.com` / `staffpassword` (Role: `staff`)
