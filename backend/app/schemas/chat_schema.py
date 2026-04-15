from typing import Optional
from pydantic import BaseModel


class NewChatSchema(BaseModel):
    user_id: int
    title: str = "New Chat"


class SaveMessageSchema(BaseModel):
    chat_id: int
    sender: str
    message: str


class AskQuestionSchema(BaseModel):
    chat_id: int
    file_id: Optional[int] = None
    question: str