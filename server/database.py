import os
from sqlalchemy import create_engine
from sqlalchemy.orm import declarative_base, sessionmaker
from sqlalchemy.exc import IntegrityError
from sqlalchemy.pool import StaticPool

DATABASE_URL = os.getenv("DATABASE_URL", "sqlite:///./restaurant.db")

connect_args = {"check_same_thread": False} if DATABASE_URL.startswith("sqlite") else {}
poolclass = StaticPool if DATABASE_URL == "sqlite:///:memory:" else None

engine = create_engine(
    DATABASE_URL,
    connect_args=connect_args,
    poolclass=poolclass if poolclass else None,
)

SessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)

Base = declarative_base()


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def init_db():
    from server import models  # noqa: F401

    Base.metadata.create_all(bind=engine)


_SEED_USERS = [
    {
        "email": "test@example.com",
        "password": "testpassword",
        "full_name": "Test Customer",
        "role": "customer",
    },
    {
        "email": "admin@example.com",
        "password": "adminpassword",
        "full_name": "System Admin",
        "role": "admin",
    },
    {
        "email": "staff@example.com",
        "password": "staffpassword",
        "full_name": "Kitchen Staff",
        "role": "staff",
    },
]

_SEED_CATEGORIES = [
    {"name": "Appetizers", "description": "Tasty starters and small bites"},
    {"name": "Main Courses", "description": "Delicious entrees and chef specials"},
    {"name": "Desserts", "description": "Sweet treats and artisan desserts"},
    {"name": "Beverages", "description": "Refreshing drinks and coffees"},
]

_SEED_MENU_ITEMS = [
    {
        "category_name": "Appetizers",
        "name": "Crispy Calamari",
        "description": "Tender calamari rings served with house garlic aioli and lemon wedges",
        "price": 12.99,
        "is_available": True,
        "image_url": "https://images.unsplash.com/photo-1604908176997-125f25cc6f3d?w=500",
    },
    {
        "category_name": "Appetizers",
        "name": "Truffle Bruschetta",
        "description": "Toasted sourdough topped with heirloom tomatoes, fresh basil, and truffle glaze",
        "price": 9.50,
        "is_available": True,
        "image_url": "https://images.unsplash.com/photo-1572695157366-5e585ab2b69f?w=500",
    },
    {
        "category_name": "Main Courses",
        "name": "Grilled Ribeye Steak",
        "description": "Prime 12oz ribeye grilled to perfection with rosemary garlic butter and asparagus",
        "price": 28.50,
        "is_available": True,
        "image_url": "https://images.unsplash.com/photo-1544025162-d76694265947?w=500",
    },
    {
        "category_name": "Main Courses",
        "name": "Wild Mushroom Risotto",
        "description": "Creamy arborio rice with porcini mushrooms, parmesan crisp, and white truffle oil",
        "price": 18.00,
        "is_available": True,
        "image_url": "https://images.unsplash.com/photo-1633964913295-ceb43826e7c9?w=500",
    },
    {
        "category_name": "Desserts",
        "name": "Molten Lava Cake",
        "description": "Warm Belgian chocolate cake with a molten center and vanilla bean gelato",
        "price": 8.50,
        "is_available": True,
        "image_url": "https://images.unsplash.com/photo-1606313564200-e75d5e30476c?w=500",
    },
    {
        "category_name": "Beverages",
        "name": "Signature Berry Lemonade",
        "description": "Hand-squeezed lemonade infused with blackberry syrup and fresh mint leaves",
        "price": 4.50,
        "is_available": True,
        "image_url": "https://images.unsplash.com/photo-1513558161293-cdaf765ed2fd?w=500",
    },
]


def seed_data(db):
    from server.models import User, Category, MenuItem
    from server.security import get_password_hash

    # Seed users
    for u in _SEED_USERS:
        existing = db.query(User).filter(User.email == u["email"]).first()
        if not existing:
            user = User(
                email=u["email"],
                hashed_password=get_password_hash(u["password"]),
                full_name=u["full_name"],
                role=u["role"],
                is_active=True,
                is_verified=True,
            )
            db.add(user)
            try:
                db.commit()
            except IntegrityError:
                db.rollback()

    # Seed categories
    category_map = {}
    for c in _SEED_CATEGORIES:
        existing = db.query(Category).filter(Category.name == c["name"]).first()
        if not existing:
            cat = Category(
                name=c["name"],
                description=c["description"],
                is_active=True,
            )
            db.add(cat)
            try:
                db.commit()
                db.refresh(cat)
                category_map[c["name"]] = cat
            except IntegrityError:
                db.rollback()
                category_map[c["name"]] = (
                    db.query(Category).filter(Category.name == c["name"]).first()
                )
        else:
            category_map[c["name"]] = existing

    # Seed menu items
    for item in _SEED_MENU_ITEMS:
        cat = category_map.get(item["category_name"])
        if not cat:
            cat = (
                db.query(Category)
                .filter(Category.name == item["category_name"])
                .first()
            )
        if cat:
            existing_item = (
                db.query(MenuItem).filter(MenuItem.name == item["name"]).first()
            )
            if not existing_item:
                m_item = MenuItem(
                    category_id=cat.id,
                    name=item["name"],
                    description=item["description"],
                    price=item["price"],
                    is_available=item["is_available"],
                    image_url=item["image_url"],
                )
                db.add(m_item)
                try:
                    db.commit()
                except IntegrityError:
                    db.rollback()
