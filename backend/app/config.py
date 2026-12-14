import logging
from pathlib import Path
from typing import Literal
from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import SecretStr, BaseModel, Field

logger = logging.getLogger("uvicorn.error")

BASE_DIR = Path(__file__).resolve().parent

class LLMSettings(BaseModel):
    provider: Literal['fake', 'openai', 'google', 'anthropic'] = 'google'
    model: str = ''
    api_key: SecretStr | None = None
    temperature: float = Field(default=0.7, ge=0.0, le=2.0)
    max_tokens: int = Field(default=4096, gt=0)
    system_prompt: str | None = None

class ChunkingSettings(BaseModel):
    max_chars: int = Field(default=12_000)
    min_chars: int = Field(default=50)
    max_chunks_per_job: int = Field(default=24)

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=BASE_DIR / '.env',
        env_file_encoding='utf-8',
        env_nested_delimiter='__',
        extra='ignore',
        case_sensitive=False
    )

    app_name: str = 'CodeAnalyzerProject'
    debug: bool = True

    max_upload_bytes: int = 100000 # 100KB

    # Nested groups
    llm: LLMSettings = Field(default_factory=LLMSettings)
    chunking: ChunkingSettings = Field(default_factory=ChunkingSettings)

    def log_config(self) -> None:
        config = self.model_dump(mode="json")
        for key, value in config.items():
            source = ".env" if key in self.model_fields_set else "default"
            logger.info(f"Config | {key} => {value} ({source})")

settings = Settings()