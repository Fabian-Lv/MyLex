from pydantic_settings import BaseSettings, SettingsConfigDict
from typing import Optional

class Settings(BaseSettings):
    PROJECT_NAME: str = "MyLex API"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    ENVIRONMENT: str = "local"
    
    DATABASE_URL: str
    
    # Security
    SECRET_KEY: str
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 15
    ADMIN_API_KEY: Optional[str] = None
    EXTENSION_ORIGIN: Optional[str] = None
    EMAIL_LOGIN_ALLOWLIST: Optional[str] = None

    GOOGLE_CLIENT_ID: Optional[str] = None
    OPENAI_API_KEY: Optional[str] = None

    STRIPE_SECRET_KEY: Optional[str] = None
    STRIPE_WEBHOOK_SECRET: Optional[str] = None
    STRIPE_PRICE_PRO_MONTHLY: Optional[str] = None
    STRIPE_PRICE_PRO_YEARLY: Optional[str] = None
    STRIPE_PRICE_PREMIUM_MONTHLY: Optional[str] = None
    STRIPE_PRICE_PREMIUM_YEARLY: Optional[str] = None

    REDIS_URL: Optional[str] = None
    PIXABAY_API_KEY: Optional[str] = None
    BACKEND_BASE_URL: Optional[str] = None
    RESEND_API_KEY: Optional[str] = None
    FRONTEND_BASE_URL: Optional[str] = None
    EMAIL_SENDER: Optional[str] = None
    EMAIL_PASSWORD: Optional[str] = None
    CORS_ORIGIN:Optional[str]=None
    # AWS S3 & CloudFront (used when ENVIRONMENT in ("production", "staging"))
    AWS_S3_BUCKET: Optional[str] = None
    IMAGES_S3_BUCKET: Optional[str] = None
    AWS_REGION: Optional[str] = None
    AWS_ACCESS_KEY_ID: Optional[str] = None
    AWS_SECRET_ACCESS_KEY: Optional[str] = None
    AWS_ENDPOINT_URL: Optional[str] = None
    ASSETS_CDN_URL: Optional[str] = None

    model_config = SettingsConfigDict(
        env_file=".env",
        case_sensitive=True,
        extra="ignore"
    )

settings = Settings()