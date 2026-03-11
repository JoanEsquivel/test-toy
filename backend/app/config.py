import os

from dotenv import load_dotenv

load_dotenv()


class Settings:
    """Application settings loaded from environment variables."""

    cors_origins: str = os.getenv("CORS_ORIGINS", "http://localhost:5173")
    jwt_secret: str = os.getenv("JWT_SECRET", "test-secret-key")  # noqa: S105
    token_expiry_min: int = int(os.getenv("TOKEN_EXPIRY_MIN", "30"))

    @property
    def cors_origin_list(self) -> list[str]:
        return [origin.strip() for origin in self.cors_origins.split(",")]


settings = Settings()
