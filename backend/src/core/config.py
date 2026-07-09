from pydantic_settings import BaseSettings, SettingsConfigDict
from pydantic import Field

class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8")

    DATABASE_URL: str = Field(default="postgresql://lablex_admin:lablex_password@localhost:5432/lablex_db")
    REDIS_URL: str = Field(default="redis://localhost:6379/0")
    
    MINIO_ENDPOINT: str = Field(default="localhost:9000")
    # Required from environment; no production-valid fallback. Production deployments
    # must supply real credentials via env (e.g. .env or container env). Source must
    # never embed usable MinIO defaults. Tests supply clearly test-only values via
    # the test environment setup only.
    MINIO_ACCESS_KEY: str = Field(...)
    MINIO_SECRET_KEY: str = Field(...)
    MINIO_BUCKET_NAME: str = Field(default="lablex-artifacts")
    
    JWT_SECRET: str = Field(...)
    JWT_ALGORITHM: str = Field(default="HS256")
    JWT_ACCESS_TOKEN_EXPIRE_MINUTES: int = Field(default=60)

    # Must be 32 bytes for AES-256-GCM KEK. Required from environment.
    # Production deployments MUST supply a securely-generated value via env.
    ENCRYPTION_KEY: str = Field(...)

    ENVIRONMENT: str = Field(default="development")
    ALLOWED_DOCKER_IMAGES: list[str] = Field(default=["alpine:latest", "python:3.9-slim", "node:16-slim"])
    ALLOW_PLAINTEXT_SECRETS_IN_DEV: bool = Field(default=True)
    ENABLE_LEGACY_INTERNAL_EXECUTION: bool = Field(default=False)
    RAW_STORAGE_DIR: str = Field(default="backend/raw_storage")


settings = Settings()
