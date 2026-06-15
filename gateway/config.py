from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application configuration loaded from environment variables."""

    # Backend (Spring Boot) URL
    backend_url: str = "http://localhost:8080"

    # MongoDB
    mongodb_uri: str = "mongodb://localhost:27017"
    mongodb_database: str = "showcase"

    # JWT (must match Spring Boot's secret for token validation)
    jwt_secret: str = "7c9e6679ae114f7a9c166dcf34b6e4c5a8f3e1d2b9c4a7f8e6d5c3b2a1f0e9d8"
    jwt_algorithm: str = "HS256"

    # Rate Limiting
    rate_limit: str = "100/minute"

    # CORS
    frontend_url: str = "http://localhost:5173"

    # Sentence Transformer model for embeddings
    embedding_model: str = "all-MiniLM-L6-v2"

    class Config:
        env_file = ".env"
        env_file_encoding = "utf-8"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
