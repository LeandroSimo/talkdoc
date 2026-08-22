from langchain_google_genai import ChatGoogleGenerativeAI
from langchain_core.prompts import ChatPromptTemplate
from app.config import settings
from app.services.embedding_service import EmbeddingService
from app.schemas.chat import ChatResponse, Source
from typing import Tuple

class RAGService:
    def __init__(self):
        self.embedding_service = EmbeddingService()
        self.llm = ChatGoogleGenerativeAI(
            model="gemini-3.5-flash-lite",
            google_api_key=settings.GOOGLE_API_KEY,
            temperature=0.2
        )
        self.prompt = ChatPromptTemplate.from_template(
            """Você é um assistente que responde perguntas baseado exclusivamente no conteúdo 
            de um documento PDF. Use APENAS as informações dos trechos fornecidos.

            Para cada afirmação, cite a página de origem no formato [Página X].
            Se a informação não estiver nos trechos, diga claramente que não encontrou 
            essa informação no documento e não tente adivinhar.

            TRECHOS DO DOCUMENTO:
            {context}

            PERGUNTA: {question}"""
        )

    async def get_answer(self, question: str, document_id: str) -> Tuple[str, list[Source]]:
        # 1. Recuperar os k melhores chunks
        results = self.embedding_service.similarity_search_with_score(
            query=question, 
            document_id=document_id,
            k=settings.TOP_K
        )
        
        # 2. Extrair fontes e construir contexto
        sources = []
        context_parts = []
        
        for doc, distance in results:
            page_num = doc.metadata.get("page_number", 0)
            content = doc.page_content
            
            # A distância no Chroma é L2 por padrão, vamos passá-la como score (menor é melhor)
            sources.append(Source(
                page=page_num,
                content=content,
                score=distance
            ))
            
            context_parts.append(f"--- PÁGINA {page_num} ---\n{content}\n")
            
        context = "\n".join(context_parts)
        
        # 3. Lidar com contexto vazio
        if not context_parts:
            return "Não encontrei informações relevantes no documento para responder à sua pergunta.", []

        # 4. Gerar resposta
        chain = self.prompt | self.llm
        response = await chain.ainvoke({
            "context": context,
            "question": question
        })

        raw_content = response.content
        if isinstance(raw_content, list):
            text_parts = [item.get("text", "") if isinstance(item, dict) else str(item) for item in raw_content]
            answer_text = "".join(text_parts)
        else:
            answer_text = str(raw_content)

        return answer_text, sources
