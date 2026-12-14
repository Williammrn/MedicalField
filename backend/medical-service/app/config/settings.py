from functools import lru_cache
from pathlib import Path

from pydantic import SecretStr
from pydantic_settings import (
    BaseSettings,
    SettingsConfigDict
)


SERVICE_ROOT = Path(__file__).resolve().parents[2]

PROJECT_ROOT = SERVICE_ROOT.parent.parent


class Settings(BaseSettings):

    model_config = SettingsConfigDict(
        env_file=PROJECT_ROOT / ".env",
        env_file_encoding="utf-8",
        extra="ignore",
        case_sensitive=False
    )

    # Aplicacao
    app_name: str = "MedicalField Medical Service"
    app_version: str = "1.0.0"
    app_env: str = "development"

    # Servidor
    medical_host: str = "127.0.0.1"
    medical_port: int = 8083

    # Banco de dados
    medical_db_host: str = "127.0.0.1"
    medical_db_port: int = 5432
    medical_db_name: str = "medicalfield"
    medical_db_user: str = "medicalfield_medical"
    medical_db_password: SecretStr
    medical_db_schema: str = "medical"

    # JWT
    jwt_issuer: str = "medicalfield-auth"
    jwt_audience: str = "medicalfield-api"

    jwt_public_key_path: Path = (
        Path.home()
        / ".medicalfield"
        / "keys"
        / "public.pem"
    )

    # Comunicacao entre APIs
    auth_service_url: str = "http://127.0.0.1:8081"
    people_service_url: str = "http://127.0.0.1:8082"

    http_timeout: float = 5.0

    # Armazenamento
    medical_storage_path: Path = (
        SERVICE_ROOT / "storage"
    )

    # SMTP
    smtp_host: str = ""
    smtp_port: int = 587
    smtp_user: str = ""
    smtp_password: SecretStr = SecretStr("")
    smtp_from: str = ""
    smtp_starttls: bool = True
    smtp_timeout: float = 15.0


@lru_cache
def get_settings() -> Settings:
    return Settings()


settings = get_settings()
