import os
from fastapi import APIRouter, Depends, UploadFile, File, Form, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.config import UPLOAD_DIR
from app.models.file_model import FileRecord, DocumentChunk
from app.services.pdf_service import extract_pdf_text, chunk_text
from app.services.excel_service import get_excel_summary, get_excel_dashboard

router = APIRouter(prefix="/files", tags=["Files"])


@router.post("/upload/pdf")
async def upload_pdf(
    user_id: int = Form(...),
    chat_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    try:
        os.makedirs(UPLOAD_DIR, exist_ok=True)

        file_path = os.path.join(UPLOAD_DIR, file.filename)

        with open(file_path, "wb") as f:
            f.write(await file.read())

        file_record = FileRecord(
            user_id=user_id,
            chat_id=chat_id,
            file_name=file.filename,
            file_type="pdf",
            file_path=file_path
        )
        db.add(file_record)
        db.commit()
        db.refresh(file_record)

        text = extract_pdf_text(file_path)

        if not text or not text.strip():
            raise HTTPException(
                status_code=400,
                detail="No readable text found in PDF. The PDF may be scanned or empty."
            )

        chunks = chunk_text(text)

        for idx, chunk in enumerate(chunks):
            db.add(
                DocumentChunk(
                    file_id=file_record.id,
                    chunk_index=idx,
                    chunk_text=chunk
                )
            )

        db.commit()

        return {
            "message": "PDF uploaded successfully",
            "file_id": file_record.id,
            "file_name": file_record.file_name,
            "chat_id": file_record.chat_id,
            "chunks_created": len(chunks)
        }

    except HTTPException:
        raise
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"PDF upload failed: {str(e)}")


@router.post("/upload/excel")
async def upload_excel(
    user_id: int = Form(...),
    chat_id: int = Form(...),
    file: UploadFile = File(...),
    db: Session = Depends(get_db)
):
    try:
        os.makedirs(UPLOAD_DIR, exist_ok=True)

        file_path = os.path.join(UPLOAD_DIR, file.filename)

        with open(file_path, "wb") as f:
            f.write(await file.read())

        # Keep file_type as "excel" for xlsx/xls/csv table uploads
        file_record = FileRecord(
            user_id=user_id,
            chat_id=chat_id,
            file_name=file.filename,
            file_type="excel",
            file_path=file_path
        )
        db.add(file_record)
        db.commit()
        db.refresh(file_record)

        summary = get_excel_summary(file_path)

        return {
            "message": "Excel/CSV uploaded successfully",
            "file_id": file_record.id,
            "file_name": file_record.file_name,
            "chat_id": file_record.chat_id,
            "summary": summary
        }

    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Excel/CSV upload failed: {str(e)}")


@router.get("/by-chat/{chat_id}")
def get_file_by_chat(chat_id: int, db: Session = Depends(get_db)):
    file_record = db.query(FileRecord).filter(FileRecord.chat_id == chat_id).first()

    if not file_record:
        raise HTTPException(status_code=404, detail="No file found for this chat")

    return {
        "file_id": file_record.id,
        "file_name": file_record.file_name,
        "file_type": file_record.file_type,
        "file_path": file_record.file_path,
        "chat_id": file_record.chat_id,
        "user_id": file_record.user_id
    }


@router.get("/user/{user_id}")
def get_files_by_user(user_id: int, db: Session = Depends(get_db)):
    files = db.query(FileRecord).filter(FileRecord.user_id == user_id).all()

    return [
        {
            "file_id": f.id,
            "file_name": f.file_name,
            "file_type": f.file_type,
            "file_path": f.file_path,
            "chat_id": f.chat_id,
            "user_id": f.user_id
        }
        for f in files
    ]


@router.get("/excel/dashboard/{file_id}")
def excel_dashboard(file_id: int, db: Session = Depends(get_db)):
    file_record = db.query(FileRecord).filter(FileRecord.id == file_id).first()

    if not file_record:
        raise HTTPException(status_code=404, detail="File not found")

    if file_record.file_type != "excel":
        raise HTTPException(status_code=400, detail="This file is not an Excel/CSV file")

    dashboard = get_excel_dashboard(file_record.file_path)
    return dashboard