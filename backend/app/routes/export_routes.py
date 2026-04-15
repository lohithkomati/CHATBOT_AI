import os
from fastapi import APIRouter, Depends
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from reportlab.lib.pagesizes import letter
from reportlab.pdfgen import canvas
from app.database import get_db
from app.models.chat_model import Message
from app.config import EXPORT_DIR

router = APIRouter(prefix="/export", tags=["Export"])

@router.get("/chat/{chat_id}")
def export_chat(chat_id: int, db: Session = Depends(get_db)):
    messages = db.query(Message).filter(Message.chat_id == chat_id).all()
    file_path = os.path.join(EXPORT_DIR, f"chat_{chat_id}.pdf")

    c = canvas.Canvas(file_path, pagesize=letter)
    y = 750
    c.drawString(50, y, f"Chat Export - Chat ID {chat_id}")
    y -= 30

    for msg in messages:
        c.drawString(50, y, f"{msg.sender}: {msg.message[:100]}")
        y -= 20
        if y < 50:
            c.showPage()
            y = 750

    c.save()
    return FileResponse(file_path, filename=f"chat_{chat_id}.pdf", media_type="application/pdf")