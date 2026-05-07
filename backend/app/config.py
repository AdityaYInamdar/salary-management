from __future__ import annotations
from pydantic_settings import BaseSettings


class Settings(BaseSettings):
    DATABASE_URL: str = "sqlite+aiosqlite:///./salary_management.db"

    class Config:
        env_file = ".env"


settings = Settings()
