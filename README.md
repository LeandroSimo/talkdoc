# TalkDoc v2

TalkDoc é uma aplicação RAG full-stack que permite fazer upload de PDFs e interagir com o conteúdo através de chat fundamentado por IA.

## Tecnologias

- **Backend**: FastAPI, SQLAlchemy (Async), PyMuPDF
- **Frontend**: Next.js 14, TailwindCSS, React Markdown
- **RAG/IA**: LangChain, ChromaDB, Google Gemini (Flash 2.0) e Embeddings (`text-embedding-004`)
- **Infraestrutura**: Docker e Docker Compose

## Pré-requisitos

- Docker e Docker Compose instalados
- Uma API Key do Google AI Studio (gratuita)

## Como Executar

1. Clone o repositório:
```bash
git clone https://github.com/seu-usuario/talkdoc.git
cd talkdoc
```

2. Configure a variável de ambiente:
```bash
cp .env.example .env
```
Edite o arquivo `.env` e insira sua `GOOGLE_API_KEY`.

3. Inicie os containers:
```bash
docker compose up -d --build
```

A aplicação estará disponível em:
- **Frontend**: http://localhost:3000
- **Backend API Docs**: http://localhost:8000/docs

## Arquitetura e Decisões Técnicas

- **Separação Backend/Frontend**: Permite escalabilidade independente e evolução da UI separada do motor de IA pesada.
- **SQLite Async**: Utilizado para persistência simples sem necessidade de setup de um banco de dados relacional separado no docker compose, facilitando a reprodutibilidade.
- **ChromaDB**: Executado in-process no FastAPI com persistência em disco. Não requer um serviço externo, ideal para escopos de MVP/Estudos.
- **Google Gemini**: Escolhido por ser rápido, com contexto amplo e por possuir um tier gratuito excelente para o desafio, reduzindo a barreira de testes.

## Limitações Conhecidas

- Como o ChromaDB está rodando in-process, o backend não é escalável horizontalmente nesta configuração (vários workers competiriam pelo lock do DB sqlite do ChromaDB). Para produção real, seria usado o ChromaDB Client/Server.
- O processamento do PDF (chunking e embedding) ocorre em uma `BackgroundTask` do FastAPI, que não é resiliente a falhas de servidor. Em produção, seria ideal uma fila como Celery/Redis.
- Não há autenticação/multi-tenant real; todos os usuários veem todos os documentos.

## Uso de Ferramentas de IA
Este projeto foi construído em colaboração com a IA (Antigravity/Gemini), utilizada para scaffolding, design do frontend (Tailwind) e estruturação base do pipeline RAG. As escolhas arquiteturais, prompt engineering final e estratégias de chunking foram supervisionadas/definidas manualmente.
