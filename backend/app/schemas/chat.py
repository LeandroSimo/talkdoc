from pydantic import BaseModel
from typing import List, Optional
from datetime import datetime

class ChatRequest(BaseModel):
    question: str

class Source(BaseModel):
    page: int
    content: str
    score: float

class ChatResponse(BaseModel):
    answer: str
    sources: List[Source]

class MessageResponse(BaseModel):
    id: str
    role: str
    content: str
    sources: Optional[List[Source]] = None
    created_at: datetime

    model_config = {"from_attributes": True}
