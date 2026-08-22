from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import asc
from typing import List
import json

from app.database import get_db
from app.models.document import Document, DocumentStatusEnum
from app.models.message import Message
from app.schemas.chat import ChatRequest, ChatResponse, MessageResponse, Source
from app.services.rag_service import RAGService

router = APIRouter(prefix="/api/documents", tags=["chat"])

@router.post("/{document_id}/chat", response_model=ChatResponse)
async def chat_with_document(
    document_id: str,
    request: ChatRequest,
    db: AsyncSession = Depends(get_db)
):
    # Verifica se o documento existe e está pronto
    db_doc = await db.get(Document, document_id)
    if not db_doc:
        raise HTTPException(status_code=404, detail="Documento não encontrado")
    
    if db_doc.status != DocumentStatusEnum.ready:
        raise HTTPException(status_code=409, detail="Documento ainda está sendo processado")

    if not request.question.strip():
        raise HTTPException(status_code=422, detail="A pergunta não pode ser vazia")

    # Salvar mensagem do usuário
    user_msg = Message(
        document_id=document_id,
        role="user",
        content=request.question
    )
    db.add(user_msg)
    await db.commit()

    # Obter resposta do RAG
    rag_service = RAGService()
    try:
        answer, sources = await rag_service.get_answer(request.question, document_id)
    except Exception as e:
        raise HTTPException(status_code=500, detail=f"Erro ao gerar resposta: {str(e)}")

    # Salvar mensagem do assistente
    assistant_msg = Message(
        document_id=document_id,
        role="assistant",
        content=answer,
        sources=json.dumps([s.model_dump() for s in sources])
    )
    db.add(assistant_msg)
    await db.commit()

    return ChatResponse(answer=answer, sources=sources)

@router.get("/{document_id}/messages", response_model=List[MessageResponse])
async def get_message_history(document_id: str, db: AsyncSession = Depends(get_db)):
    # Verificar documento
    db_doc = await db.get(Document, document_id)
    if not db_doc:
        raise HTTPException(status_code=404, detail="Documento não encontrado")

    # Obter mensagens
    result = await db.execute(
        select(Message)
        .where(Message.document_id == document_id)
        .order_by(asc(Message.created_at))
    )
    messages = result.scalars().all()

    # Formatar resposta (fazer parse do JSON de fontes)
    response = []
    for msg in messages:
        msg_resp = MessageResponse.model_validate(msg)
        if msg.sources:
            try:
                sources_list = json.loads(msg.sources)
                msg_resp.sources = [Source(**s) for s in sources_list]
            except:
                msg_resp.sources = []
        response.append(msg_resp)

    return response
