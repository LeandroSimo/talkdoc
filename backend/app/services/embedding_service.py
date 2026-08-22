from langchain_google_genai import GoogleGenerativeAIEmbeddings
from langchain_chroma import Chroma
from langchain_core.documents import Document as LangchainDocument
from typing import List, Tuple
from app.config import settings

class EmbeddingService:
    def __init__(self):
        self.embeddings = GoogleGenerativeAIEmbeddings(
            model="models/gemini-embedding-001",
            google_api_key=settings.GOOGLE_API_KEY
        )
        self.persist_directory = settings.CHROMA_PERSIST_DIR

    def _get_collection_name(self, document_id: str) -> str:
        # Os nomes das collections do ChromaDB têm algumas restrições (alfanuméricos, underlines, hífens)
        return f"doc_{document_id.replace('-', '_')}"

    def get_vectorstore(self, document_id: str) -> Chroma:
        collection_name = self._get_collection_name(document_id)
        return Chroma(
            collection_name=collection_name,
            embedding_function=self.embeddings,
            persist_directory=self.persist_directory
        )

    async def store_chunks(self, chunks: List[LangchainDocument], document_id: str):
        vectorstore = self.get_vectorstore(document_id)
        # Armazena documentos em lotes para evitar rate limits/timeouts
        batch_size = 100
        for i in range(0, len(chunks), batch_size):
            batch = chunks[i:i + batch_size]
            vectorstore.add_documents(batch)
            
    def delete_document_embeddings(self, document_id: str):
        collection_name = self._get_collection_name(document_id)
        try:
            # Conecta diretamente ao cliente para deletar a collection
            client = Chroma(persist_directory=self.persist_directory)._client
            client.delete_collection(name=collection_name)
        except Exception:
            pass # Collection pode não existir ainda

    def similarity_search_with_score(self, query: str, document_id: str, k: int = 5) -> List[Tuple[LangchainDocument, float]]:
        vectorstore = self.get_vectorstore(document_id)
        # Busca por similaridade com score retorna (documento, distância)
        # No Chroma, distância menor significa maior similaridade
        results = vectorstore.similarity_search_with_score(query, k=k)
        return results
