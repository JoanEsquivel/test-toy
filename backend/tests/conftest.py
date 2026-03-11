import pytest
from starlette.testclient import TestClient

from app.main import app
from app.store.memory import store


@pytest.fixture(autouse=True)
def _reset_store():
    """Reset the in-memory store before each test."""
    store.seed()


@pytest.fixture
def client():
    """Provide a test client for the FastAPI app."""
    return TestClient(app)


@pytest.fixture
def auth_token() -> str:
    """Provide a placeholder auth token for testing.

    Full JWT token generation added in auth story.
    """
    return "test-token-placeholder"  # noqa: S105
