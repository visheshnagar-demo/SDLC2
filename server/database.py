import uuid
from typing import Generator
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker, Session
from sqlalchemy.pool import StaticPool
from server.config import DATABASE_URL, TESTING

if TESTING or DATABASE_URL.startswith("sqlite"):
    connect_args = {"check_same_thread": False}
    if DATABASE_URL == "sqlite:///:memory:" or TESTING:
        engine = create_engine(
            "sqlite:///:memory:",
            connect_args=connect_args,
            poolclass=StaticPool,
        )
    else:
        engine = create_engine(DATABASE_URL, connect_args=connect_args)
else:
    engine = create_engine(DATABASE_URL)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)
Base = declarative_base()


def get_db() -> Generator[Session, None, None]:
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def seed_data(db: Session) -> None:
    from server.models import User, MenuItem
    from server.auth import get_password_hash

    # 1. Seed Test User
    test_user = db.query(User).filter(User.email == "test@example.com").first()
    if not test_user:
        try:
            test_user = User(
                id=str(uuid.uuid4()),
                email="test@example.com",
                hashed_password=get_password_hash("testpassword"),
                full_name="Test Employee",
                role="employee",
                is_active=True,
            )
            db.add(test_user)
            db.commit()
        except Exception:
            db.rollback()

    # 2. Seed Admin User
    admin_user = db.query(User).filter(User.email == "admin@example.com").first()
    if not admin_user:
        try:
            admin_user = User(
                id=str(uuid.uuid4()),
                email="admin@example.com",
                hashed_password=get_password_hash("adminpassword"),
                full_name="Cafeteria Admin",
                role="admin",
                is_active=True,
            )
            db.add(admin_user)
            db.commit()
        except Exception:
            db.rollback()

    # 3. Seed Menu Items
    initial_items = [
        {
            "name": "Classic Breakfast Platter",
            "description": "Scrambled eggs, crispy bacon, hash browns, and whole wheat toast.",
            "category": "Breakfast",
            "meal_type": "Breakfast",
            "price": 6.50,
            "day_of_week": "All",
            "is_available": True,
            "stock_quantity": 50,
            "image_url": "https://images.unsplash.com/photo-1533089860892-a7c6f0a88666?w=400",
        },
        {
            "name": "Oatmeal with Fresh Berries",
            "description": "Warm steel-cut oats topped with seasonal berries, almonds, and honey.",
            "category": "Breakfast",
            "meal_type": "Breakfast",
            "price": 4.75,
            "day_of_week": "All",
            "is_available": True,
            "stock_quantity": 40,
            "image_url": "https://images.unsplash.com/photo-1517673132405-a56a62b18caf?w=400",
        },
        {
            "name": "Grilled Chicken Salad",
            "description": "Tender grilled chicken breast over mixed greens, cherry tomatoes, cucumbers, and balsamic vinaigrette.",
            "category": "Lunch",
            "meal_type": "Lunch",
            "price": 8.50,
            "day_of_week": "All",
            "is_available": True,
            "stock_quantity": 60,
            "image_url": "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?w=400",
        },
        {
            "name": "Artisanal Turkey & Avocado Wrap",
            "description": "Sliced smoked turkey, fresh avocado, spinach, and herb mayo in a spinach tortilla.",
            "category": "Lunch",
            "meal_type": "Lunch",
            "price": 7.95,
            "day_of_week": "Monday",
            "is_available": True,
            "stock_quantity": 35,
            "image_url": "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400",
        },
        {
            "name": "Teriyaki Salmon Bowl",
            "description": "Pan-seared Atlantic salmon with steamed jasmine rice, broccoli, and sesame glaze.",
            "category": "Dinner",
            "meal_type": "Dinner",
            "price": 11.25,
            "day_of_week": "Wednesday",
            "is_available": True,
            "stock_quantity": 25,
            "image_url": "https://images.unsplash.com/photo-1467003909585-2f8a72700288?w=400",
        },
        {
            "name": "Vegetarian Pasta Primavera",
            "description": "Penne pasta with sautéed zucchini, bell peppers, asparagus in light garlic olive oil sauce.",
            "category": "Dinner",
            "meal_type": "Dinner",
            "price": 9.00,
            "day_of_week": "All",
            "is_available": True,
            "stock_quantity": 30,
            "image_url": "https://images.unsplash.com/photo-1621996346565-e3d5d6281222?w=400",
        },
        {
            "name": "Cold Brew Iced Coffee",
            "description": "Slow-steeped organic dark roast coffee served over ice.",
            "category": "Beverages",
            "meal_type": "Beverages",
            "price": 3.50,
            "day_of_week": "All",
            "is_available": True,
            "stock_quantity": 100,
            "image_url": "https://images.unsplash.com/photo-1517701550927-30cf4ba1dba5?w=400",
        },
        {
            "name": "Fresh Orange & Mango Smoothie",
            "description": "Blended real fruit smoothie with Greek yogurt and chia seeds.",
            "category": "Beverages",
            "meal_type": "Beverages",
            "price": 4.50,
            "day_of_week": "All",
            "is_available": True,
            "stock_quantity": 40,
            "image_url": "https://images.unsplash.com/photo-1505252585461-04db1eb84625?w=400",
        },
        {
            "name": "Sold Out Specialty Truffle Burger",
            "description": "Angus beef with truffle aioli on brioche (Currently Sold Out).",
            "category": "Lunch",
            "meal_type": "Lunch",
            "price": 12.00,
            "day_of_week": "Friday",
            "is_available": False,
            "stock_quantity": 0,
            "image_url": "https://images.unsplash.com/photo-1568901346375-23c9450c58cd?w=400",
        },
    ]

    for item_data in initial_items:
        existing = db.query(MenuItem).filter(MenuItem.name == item_data["name"]).first()
        if not existing:
            try:
                item = MenuItem(id=str(uuid.uuid4()), **item_data)
                db.add(item)
                db.commit()
            except Exception:
                db.rollback()


def init_db() -> None:
    from server import models  # noqa: F401

    Base.metadata.create_all(bind=engine)
    db = SessionLocal()
    try:
        seed_data(db)
    finally:
        db.close()
