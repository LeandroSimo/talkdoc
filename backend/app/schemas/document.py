from pydantic import BaseModel, ConfigDict
from datetime import datetime
from typing import Optional
from app.models.document import DocumentStatusEnum

class DocumentResponse(BaseModel):
    id: str
    original_name: str
    status: DocumentStatusEnum
    total_pages: int
    error_message: Optional[str] = None
    created_at: datetime

    model_config = ConfigDict(from_attributes=True)
