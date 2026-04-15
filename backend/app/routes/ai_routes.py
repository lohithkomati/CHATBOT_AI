from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.models.file_model import DocumentChunk, FileRecord
from app.models.chat_model import Message
from app.schemas.chat_schema import AskQuestionSchema
from app.services.retrieval_service import get_best_chunks
from app.services.llama_service import ask_llama
from app.services.excel_service import build_excel_context, get_excel_dashboard
from app.utils.prompts import build_document_prompt

router = APIRouter(prefix="/ai", tags=["AI"])


def build_general_prompt(question: str) -> str:
    return f"""
You are a helpful AI assistant.
Answer clearly, simply, and accurately.

Question:
{question}
"""


def build_excel_prompt(context: str, question: str) -> str:
    return f"""
You are an AI data assistant.

Use the provided table context to answer the user's question.
If the question asks for a dashboard, summary, trends, insights, highest values, averages,
top categories, or comparisons, answer based on the table context.

If the exact answer is not clearly available, say so honestly.

Table Context:
{context}

Question:
{question}
"""


@router.post("/ask")
def ask_question(data: AskQuestionSchema, db: Session = Depends(get_db)):
    answer = ""
    dashboard = None

    # If no file uploaded -> general AI mode
    if data.file_id is None:
        prompt = build_general_prompt(data.question)
        answer = ask_llama(prompt)

    else:
        # Find the uploaded file
        file_record = db.query(FileRecord).filter(FileRecord.id == data.file_id).first()

        if not file_record:
            prompt = build_general_prompt(data.question)
            answer = ask_llama(prompt)

        else:
            # PDF MODE
            if file_record.file_type == "pdf":
                chunks = db.query(DocumentChunk).filter(DocumentChunk.file_id == data.file_id).all()

                if chunks:
                    chunk_texts = [c.chunk_text for c in chunks]
                    best_chunks = get_best_chunks(data.question, chunk_texts)
                    context = "\n\n".join(best_chunks)

                    prompt = build_document_prompt(context, data.question)
                    answer = ask_llama(prompt)
                else:
                    prompt = build_general_prompt(data.question)
                    answer = ask_llama(prompt)

            # EXCEL / CSV / TABLE MODE
            elif file_record.file_type in ["excel", "table"]:
                context = build_excel_context(file_record.file_path)

                question_lower = data.question.lower()

                # If user asks for dashboard/chart/graph/visualization
                dashboard_keywords = [
                    "dashboard", "chart", "graph", "visual", "visualization",
                    "bar chart", "pie chart", "summary cards", "show dashboard"
                ]

                if any(word in question_lower for word in dashboard_keywords):
                    dashboard = get_excel_dashboard(file_record.file_path)

                prompt = build_excel_prompt(context, data.question)
                answer = ask_llama(prompt)

            # Fallback general mode
            else:
                prompt = build_general_prompt(data.question)
                answer = ask_llama(prompt)

    # Save chat messages
    db.add(Message(chat_id=data.chat_id, sender="user", message=data.question))
    db.add(Message(chat_id=data.chat_id, sender="bot", message=answer))
    db.commit()

    response = {"answer": answer}
    if dashboard is not None:
        response["dashboard"] = dashboard

    return response