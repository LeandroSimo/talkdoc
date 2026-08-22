from fastapi import APIRouter, UploadFile, File, BackgroundTasks, Depends, HTTPException, status
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.future import select
from sqlalchemy import desc
from typing import List
import os
import shutil

from app.database import get_db, AsyncSessionLocal
from app.models.document import Document, DocumentStatusEnum
from app.schemas.document import DocumentResponse
from app.config import settings
from app.services.pdf_service import PDFService
from app.services.chunk_service import ChunkService
from app.services.embedding_service import EmbeddingService

router = APIRouter(prefix="/api/documents", tags=["documents"])

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)

async def process_document(document_id: str, file_path: str):
    async with AsyncSessionLocal() as db:
        try:
            # Atualiza status para processando
            db_doc = await db.get(Document, document_id)
            if not db_doc:
                return
            
            db_doc.status = DocumentStatusEnum.processing
            await db.commit()

            # 1. Extrair texto
            pages_text = PDFService.extract_text_from_pdf(file_path)
            total_pages = len(pages_text)
            
            db_doc.total_pages = total_pages
            await db.commit()

            # 2. Criar chunks de texto
            chunk_service = ChunkService()
            chunks = chunk_service.create_chunks(pages_text, document_id)

            # 3. Criar Embeddings
            embedding_service = EmbeddingService()
            await embedding_service.store_chunks(chunks, document_id)

            # Atualiza status para pronto
            db_doc.status = DocumentStatusEnum.ready
            await db.commit()

        except Exception as e:
            # Tratar erros
            print(f"Erro ao processar documento {document_id}: {e}")
            try:
                db_doc = await db.get(Document, document_id)
                if db_doc:
                    db_doc.status = DocumentStatusEnum.error
                    db_doc.error_message = str(e)
                    await db.commit()
            except Exception as inner_e:
                print(f"Erro ao gravar status de falha: {inner_e}")
        finally:
            # Limpar arquivo após processamento
            if os.path.exists(file_path):
                os.remove(file_path)

@router.post("/upload", response_model=DocumentResponse, status_code=status.HTTP_201_CREATED)
async def upload_document(
    background_tasks: BackgroundTasks,
    file: UploadFile = File(...),
    db: AsyncSession = Depends(get_db)
):
    if not file.filename.endswith(".pdf") or file.content_type != "application/pdf":
        raise HTTPException(status_code=422, detail="Somente arquivos PDF são permitidos.")

    # Criar registro de documento
    db_doc = Document(original_name=file.filename)
    db.add(db_doc)
    await db.commit()
    await db.refresh(db_doc)

    # Salvar arquivo
    file_path = os.path.join(settings.UPLOAD_DIR, f"{db_doc.id}.pdf")
    with open(file_path, "wb") as buffer:
        shutil.copyfileobj(file.file, buffer)

    # Iniciar processamento em background
    background_tasks.add_task(process_document, db_doc.id, file_path)

    return db_doc

@router.get("", response_model=List[DocumentResponse])
async def list_documents(db: AsyncSession = Depends(get_db)):
    result = await db.execute(select(Document).order_by(desc(Document.created_at)))
    return result.scalars().all()

@router.get("/{document_id}", response_model=DocumentResponse)
async def get_document(document_id: str, db: AsyncSession = Depends(get_db)):
    db_doc = await db.get(Document, document_id)
    if not db_doc:
        raise HTTPException(status_code=404, detail="Documento não encontrado")
    return db_doc

@router.delete("/{document_id}", status_code=status.HTTP_204_NO_CONTENT)
async def delete_document(document_id: str, db: AsyncSession = Depends(get_db)):
    db_doc = await db.get(Document, document_id)
    if not db_doc:
        raise HTTPException(status_code=404, detail="Documento não encontrado")

    # Deletar embeddings
    embedding_service = EmbeddingService()
    embedding_service.delete_document_embeddings(document_id)

    # Deletar registro do BD (apagará em cascata as mensagens)
    await db.delete(db_doc)
    await db.commit()
