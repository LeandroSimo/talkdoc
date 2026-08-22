from langchain_text_splitters import RecursiveCharacterTextSplitter
from langchain_core.documents import Document as LangchainDocument
from typing import List, Tuple
from app.config import settings

class ChunkService:
    def __init__(self):
        self.text_splitter = RecursiveCharacterTextSplitter(
            chunk_size=settings.CHUNK_SIZE,
            chunk_overlap=settings.CHUNK_OVERLAP,
            separators=["\n\n", "\n", ". ", " ", ""]
        )

    def create_chunks(self, pages_text: List[Tuple[int, str]], document_id: str) -> List[LangchainDocument]:
        """
        Cria LangchainDocuments (chunks) a partir de uma lista de textos de páginas.
        Preserva os metadados page_number e document_id.
        """
        langchain_docs = []
        for page_num, text in pages_text:
            if not text:
                continue
                
            # Cria um único LangchainDocument para a página
            page_doc = LangchainDocument(
                page_content=text,
                metadata={
                    "page_number": page_num,
                    "document_id": document_id
                }
            )
            langchain_docs.append(page_doc)

        # Divide os documentos, o que preserva os metadados para cada chunk
        chunks = self.text_splitter.split_documents(langchain_docs)
        
        # Adiciona o metadado de índice do chunk por precaução
        for i, chunk in enumerate(chunks):
            chunk.metadata["chunk_index"] = i
            
        return chunks
