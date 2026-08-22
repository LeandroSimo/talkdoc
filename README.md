# 📄 TalkDoc — Assistente RAG Inteligente para Documentos PDF

O **TalkDoc** é uma aplicação Full Stack baseada em arquitetura **RAG (Retrieval-Augmented Generation)** que permite aos usuários fazer upload de arquivos PDF e interagir diretamente com o conteúdo através de um chat conversacional inteligente. As respostas geradas pela IA são estritamente fundamentadas no documento fornecido, com citações explícitas das páginas de origem `[Página X]` e cálculo de relevância dos trechos consultados.

---

## 🏛️ Arquitetura da Solução

O projeto adota uma arquitetura em **monorepo desacoplado**, separando claramente as responsabilidades de interface de usuário (Frontend) e do motor de processamento assíncrono de Inteligência Artificial e dados (Backend).

```mermaid
graph TD
    User([Usuário]) -->|1. Upload PDF / Chat| FE[Frontend - Next.js 14 / Tailwind]
    FE -->|2. REST API / JSON| BE[Backend - FastAPI Async]
    
    subgraph Pipeline RAG
        BE -->|3. Extração por página| PyMuPDF[PyMuPDF - fitz]
        PyMuPDF -->|4. Text Chunks com Metadados| Splitter[RecursiveCharacterTextSplitter]
        Splitter -->|5. Geração de Embeddings| GoogleEmb[Google Gemini Embeddings]
        GoogleEmb -->|6. Indexação Vetorial| Chroma[ChromaDB Vector Store]
    end

    subgraph Chat & Recuperação
        BE -->|7. Busca de Similaridade| Chroma
        Chroma -->|8. Top-K Chunks + Scores| PromptEngine[Prompt com Contexto Formatado]
        PromptEngine -->|9. Geração Fundamentada| GeminiLLM[Google Gemini 3.5 Flash]
        GeminiLLM -->|10. Resposta com Citações| BE
    end

    BE -->|11. Persistência de Histórico & Metadados| SQLite[(SQLite + SQLAlchemy Async)]
```

---

## 🛠️ Tecnologias Utilizadas

### **Backend**
- **FastAPI**: Framework web assíncrono em Python 3.12, ideal para APIs de alto desempenho e tipagem estrita com Pydantic v2.
- **SQLAlchemy 2.0 (Async)**: ORM assíncrono com driver `aiosqlite` para persistência relacional de metadados e histórico de mensagens.
- **PyMuPDF (`pymupdf`)**: Extração de texto ultra-rápida página por página, permitindo mapeamento determinístico de páginas.
- **LangChain & LangChain-Chroma**: Orquestração do pipeline RAG, divisão de chunks recursivos e integração com o banco vetorial.
- **ChromaDB**: Banco de dados vetorial in-process com persistência local em disco.
- **Google Generative AI**:
  - Embeddings: `models/gemini-embedding-001` (vetores densos de dimensão 3072).
  - LLM: `gemini-3.5-flash-lite` para inferência rápida com baixa latência.
- **Pytest**: Suíte de testes unitários automatizados para o backend.

### **Frontend**
- **Next.js 14 (App Router)**: Framework React com renderização híbrida e roteamento dinâmico.
- **TailwindCSS**: Estilização moderna com design system proprietário em **Dark Mode** e efeitos de **Glassmorphism**.
- **React Markdown**: Renderização rica de mensagens com formatação de listas, códigos e citações.
- **Date-fns**: Formatação internacionalizada e humanizada de datas relativas (pt-BR).
- **Jest & React Testing Library (RTL)**: Suíte de testes unitários para os componentes e fluxos de tela.

### **Infraestrutura & DevOps**
- **Docker & Docker Compose**: Orquestração completa de containers em ambiente multi-estágio (*multi-stage build*).

---

## ⚙️ Pré-requisitos

1. **Git**
2. **Google AI Studio API Key** (chave gratuita para embeddings e LLM): [Obter chave aqui](https://aistudio.google.com/app/apikey).
3. **Docker & Docker Compose** *(opcional para execução em containers)* **OU** **Python 3.12+ e Node.js 18+** *(para execução local nativa)*.

---

## 🚀 Como Executar o Projeto

### Opção 1: Executando com Docker Compose (Recomendado)

1. Clone o repositório:
   ```bash
   git clone https://github.com/LeandroSimo/talkdoc.git
   cd talkdoc
   ```

2. Crie e configure o arquivo `.env`:
   ```bash
   cp .env.example .env
   ```
   Edite o arquivo `.env` inserindo sua chave:
   ```env
   GOOGLE_API_KEY=sua_chave_do_google_ai_studio
   ```

3. Suba os containers:
   ```bash
   docker compose up -d --build
   ```

4. Acesse as aplicações:
   - **Frontend**: [http://localhost:3000](http://localhost:3000)
   - **Backend (Documentação Swagger)**: [http://localhost:8000/docs](http://localhost:8000/docs)

---

### Opção 2: Executando Localmente (Sem Docker)

#### 1. Configurar o `.env`:
```powershell
cp .env.example .env
# Adicione sua GOOGLE_API_KEY no arquivo .env
```

#### 2. Iniciar o Backend (Terminal 1):
```powershell
cd backend
.\venv\Scripts\Activate.ps1
# Instale as dependências caso necessário: pip install -r requirements.txt
uvicorn app.main:app --reload --port 8000
```

#### 3. Iniciar o Frontend (Terminal 2):
```powershell
cd frontend
# Instale as dependências caso necessário: npm install
npm run dev
```

---

## 🧪 Testes Automatizados

O projeto possui cobertura de testes unitários automatizados para ambas as camadas da aplicação:

### Executando os Testes do Backend (Pytest):
```powershell
cd backend
.\venv\Scripts\python.exe -m pytest tests/ -v
```
> Valida os cenários de particionamento de texto, preservação de metadados por página e comportamento com textos vazios e sobreposições (overlap).

### Executando os Testes do Frontend (Jest + React Testing Library):
```powershell
cd frontend
npm test
```
> Valida os estados de carregamento, tratamento de erros de rede, polling de status e o diálogo modal customizado de exclusão.

---

## 🧠 Decisões Técnicas e Trade-offs

1. **Indexação por Página no Chunking**:
   - *Decisão*: Em vez de extrair o texto de todo o PDF como um bloco contínuo, a extração é particionada por página através do PyMuPDF, injetando o número da página no metadado de cada chunk.
   - *Benefício*: Permite que o modelo de linguagem cite exatamente `[Página X]` onde a evidência foi encontrada, mitigando alucinações.
2. **ChromaDB In-Process com Persistência em Disco**:
   - *Decisão*: Utilização do ChromaDB embutido no processo do backend com persistência na pasta `./chroma_data`.
   - *Benefício*: Simplicidade operacional e reprodutibilidade imediata para testes técnicos, eliminando a dependência de um cluster vetorial externo.
3. **Sessões Assíncronas Isoladas em Background Tasks**:
   - *Decisão*: A tarefa assíncrona de ingestão e vetorização de PDF cria sua própria sessão de banco de dados (`AsyncSessionLocal`) de forma desacoplada do ciclo de vida da requisição HTTP de upload.
   - *Benefício*: Evita travamentos ou erros de sessão fechada prematuramente após o retorno da resposta 201 Created.
4. **UI com Polling Reativo e Modal Customizado**:
   - *Decisão*: Acompanhamento de status em tempo real via polling e exclusão de documentos com modal glassmorphic customizado (substituindo `window.confirm`/`alert`).
   - *Benefício*: Experiência de uso fluida, moderna e consistente com padrões de Design System profissionais.

---

## ⚠️ Limitações Conhecidas & Evolução para Produção

- **Escalabilidade Horizontal do ChromaDB**: Por estar rodando *in-process*, múltiplos workers concorrentes podem competir pelo lock do SQLite do Chroma. Para produção em larga escala, recomenda-se adotar o ChromaDB em modo Client/Server ou serviços gerenciados (como Pinecone ou pgvector).
- **Fila de Background Jobs**: O processamento de PDFs atualmente utiliza `BackgroundTasks` do FastAPI. Em um ambiente distribuído de alta volumetria, deve-se adotar um broker de mensagens como **Celery + Redis** ou **RabbitMQ** com retries e Dead Letter Queues (DLQ).
- **Autenticação e Multi-Tenancy**: O MVP não possui autenticação de usuários (todos os documentos são visíveis a qualquer visitante). Para produção, incluir autenticação JWT / OAuth2 e isolamento de coleções vetoriais por tenant.

---

## 🤖 Uso de Ferramentas de IA

O desenvolvimento deste projeto contou com a assistência de **Inteligência Artificial (Antigravity IDE / Gemini 3.7 & 3.5)** nas seguintes etapas:
- **Scaffolding e Estruturação**: Auxílio na geração do boilerplate inicial de rotas do FastAPI e configurações do Next.js App Router.
- **Design Tokens e Glassmorphism**: Sugestão de classes utilitárias do TailwindCSS para aprimorar a identidade visual em Dark Mode.
- **Estratégia de Prompt Engineering**: Refinamento do prompt do RAG para forçar respostas baseadas estritamente nos trechos recuperados e formatar as citações de páginas.
- **Supervisão e Refatoração**: Todas as decisões de arquitetura, correções de concorrência assíncrona, migração de modelos da API e testes automatizados foram inspecionados, revisados e validados pelo desenvolvedor.
