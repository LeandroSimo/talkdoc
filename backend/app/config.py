from pydantic_settings import BaseSettings
from pydantic import ConfigDict

class Settings(BaseSettings):
    # App
    PROJECT_NAME: str = "TalkDoc API"
    VERSION: str = "1.0.0"

    # API Keys
    GOOGLE_API_KEY: str = ""

    # Banco de Dados e Storage
    DATABASE_URL: str = "sqlite+aiosqlite:///./talkdoc.db"
    CHROMA_PERSIST_DIR: str = "./chroma_data"
    UPLOAD_DIR: str = "./uploads"

    # Configurações RAG
    CHUNK_SIZE: int = 1000
    CHUNK_OVERLAP: int = 200
    TOP_K: int = 5

    model_config = ConfigDict(env_file=(".env", "../.env"), env_file_encoding="utf-8", extra="ignore")

settings = Settings()
