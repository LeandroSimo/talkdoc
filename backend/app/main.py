from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.config import settings
from app.database import engine, Base
from app.routers import documents, chat

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
)

# Configuração CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # Para dev, atualize em prod
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(documents.router)
app.include_router(chat.router)

@app.on_event("startup")
async def startup_event():
    # Inicializa as tabelas do BD
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)

@app.get("/")
async def root():
    return {"message": "Welcome to TalkDoc API"}
