import pytest
from app.services.chunk_service import ChunkService
from app.config import settings

def test_chunk_text_with_default_params():
    service = ChunkService()
    # Cria texto maior que o tamanho do chunk
    long_text = "A" * (settings.CHUNK_SIZE + 100)
    pages = [(1, long_text)]
    
    chunks = service.create_chunks(pages, "doc_123")
    
    assert len(chunks) >= 2
    assert chunks[0].metadata["page_number"] == 1
    assert chunks[0].metadata["document_id"] == "doc_123"
    assert chunks[0].metadata["chunk_index"] == 0

def test_chunk_empty_text():
    service = ChunkService()
    pages = [(1, "")]
    
    chunks = service.create_chunks(pages, "doc_123")
    
    assert len(chunks) == 0

def test_chunk_preserves_page_metadata():
    service = ChunkService()
    pages = [
        (1, "Text from page 1"),
        (2, "Text from page 2"),
    ]
    
    chunks = service.create_chunks(pages, "doc_123")
    
    assert len(chunks) == 2
    assert chunks[0].metadata["page_number"] == 1
    assert chunks[1].metadata["page_number"] == 2
