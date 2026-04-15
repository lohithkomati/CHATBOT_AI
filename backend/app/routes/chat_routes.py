from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session
from app.database import get_db
from app.models.chat_model import Chat, Message
from app.schemas.chat_schema import NewChatSchema, SaveMessageSchema

router = APIRouter(prefix="/chat", tags=["Chat"])

@router.post("/new")
def create_chat(data: NewChatSchema, db: Session = Depends(get_db)):
    chat = Chat(user_id=data.user_id, title=data.title)
    db.add(chat)
    db.commit()
    db.refresh(chat)
    return chat

@router.get("/history/{user_id}")
def get_chat_history(user_id: int, db: Session = Depends(get_db)):
    return db.query(Chat).filter(Chat.user_id == user_id).all()

@router.get("/{chat_id}")
def get_chat_messages(chat_id: int, db: Session = Depends(get_db)):
    return db.query(Message).filter(Message.chat_id == chat_id).all()

@router.post("/message")
def save_message(data: SaveMessageSchema, db: Session = Depends(get_db)):
    msg = Message(chat_id=data.chat_id, sender=data.sender, message=data.message)
    db.add(msg)
    db.commit()
    db.refresh(msg)
    return msg

@router.delete("/{chat_id}/clear")
def clear_chat(chat_id: int, db: Session = Depends(get_db)):
    db.query(Message).filter(Message.chat_id == chat_id).delete()
    db.commit()
    return {"message": "Chat cleared"}