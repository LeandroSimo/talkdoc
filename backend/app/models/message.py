from sqlalchemy import Column, String, ForeignKey, DateTime
from sqlalchemy.orm import relationship
from datetime import datetime
import uuid
from app.database import Base

class Message(Base):
    __tablename__ = "messages"

    id = Column(String, primary_key=True, default=lambda: str(uuid.uuid4()), index=True)
    document_id = Column(String, ForeignKey("documents.id"))
    role = Column(String) # 'user' or 'assistant'
    content = Column(String)
    sources = Column(String, nullable=True) # JSON string of sources
    created_at = Column(DateTime, default=datetime.utcnow)

    document = relationship("Document", back_populates="messages")
