from pathlib import Path
from uuid import UUID
from pydantic import BaseModel, SecretStr
from pydantic_settings import BaseSettings, SettingsConfigDict

class RunAppConfig(BaseModel):
    host: str = "0.0.0.0"
    port: int = 3000

class ApiPrefix(BaseModel):
    prefix: str = "/api"

class RequestConfig(BaseModel):
    api_url: str
    external_username: str
    external_password: SecretStr
    node_id: UUID
    timeout: int = 20
    connect_timeout: int = 30

class Settings(BaseSettings):
    model_config = SettingsConfigDict(
        env_file=Path(__file__).parent.parent / ".env",
        env_nested_delimiter="__",
        env_prefix="APPLICATION",
        extra="ignore",          # игнорировать лишние переменные
        case_sensitive=False,    # нечувствительность к регистру
    )
    run: RunAppConfig = RunAppConfig()
    api: ApiPrefix = ApiPrefix()
    request: RequestConfig

settings = Settings()