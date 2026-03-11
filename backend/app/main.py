from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import FastAPI
from starlette.middleware.cors import CORSMiddleware

from app.config import settings
from app.middleware.logging import StructuredLoggingMiddleware
from app.middleware.security import SecurityHeadersMiddleware
from app.routers import auth, health, todos
from app.store.memory import store


@asynccontextmanager
async def lifespan(_app: FastAPI) -> AsyncIterator[None]:
    """Seed the in-memory store on startup."""
    store.seed()
    yield


def create_app() -> FastAPI:
    """Create and configure the FastAPI application."""
    app = FastAPI(
        title="Test-Toy API",
        description="Backend API for Test-Toy testing practice application",
        version="0.1.0",
        lifespan=lifespan,
    )

    app.add_middleware(
        CORSMiddleware,
        allow_origins=settings.cors_origin_list,
        allow_credentials=True,
        allow_methods=["*"],
        allow_headers=["*"],
    )
    app.add_middleware(SecurityHeadersMiddleware)
    app.add_middleware(StructuredLoggingMiddleware)

    app.include_router(health.router)
    app.include_router(auth.router)
    app.include_router(todos.router)

    return app


app = create_app()
