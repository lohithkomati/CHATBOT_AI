from app.database import SessionLocal
from app.models.user_model import User
from app.utils.security import hash_password

db = SessionLocal()

existing_admin = db.query(User).filter(User.email == "admin@gmail.com").first()

if not existing_admin:
    admin = User(
        name="Admin",
        email="admin@gmail.com",
        password_hash=hash_password("admin123"),
        role="admin"
    )
    db.add(admin)
    db.commit()
    print("Admin created successfully")
else:
    print("Admin already exists")