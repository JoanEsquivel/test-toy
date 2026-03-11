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
def auth_token(client: TestClient) -> str:
    """Provide a real auth token by logging in as testuser."""
    response = client.post(
        "/api/v1/auth/login",
        json={"username": "testuser", "password": "password123"},
    )
    return response.json()["token"]
