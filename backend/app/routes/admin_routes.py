from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.user_model import User
from app.models.chat_model import Chat, Message
from app.models.file_model import FileRecord

router = APIRouter(prefix="/admin", tags=["Admin"])

@router.get("/users")
def get_users(db: Session = Depends(get_db)):
    return db.query(User).all()

@router.get("/chats")
def get_chats(db: Session = Depends(get_db)):
    return db.query(Chat).all()

@router.get("/messages")
def get_messages(db: Session = Depends(get_db)):
    return db.query(Message).all()

@router.get("/files")
def get_files(db: Session = Depends(get_db)):
    return db.query(FileRecord).all()