from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    GCP_PROJECT_ID: str = ""
    GCP_BUCKET_NAME: str = "cricket-analyzer-media"
    GOOGLE_API_KEY: str = ""
    MONGODB_URI: str = "mongodb://localhost:27017"
    MONGODB_DB_NAME: str = "cricket_analyzer"
    CORS_ORIGINS: str = "http://localhost:5173,http://localhost:3000"
    MAX_UPLOAD_SIZE_MB: int = 500

    class Config:
        env_file = ".env"


@lru_cache()
def get_settings() -> Settings:
    return Settings()
