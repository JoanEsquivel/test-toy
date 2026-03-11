"""BDD scenarios for authentication endpoints."""

from starlette.testclient import TestClient


class TestLogin:
    """POST /api/v1/auth/login"""

    def test_successful_login_with_valid_credentials(self, client: TestClient):
        response = client.post(
            "/api/v1/auth/login",
            json={"username": "testuser", "password": "password123"},
        )

        assert response.status_code == 200
        data = response.json()
        assert "token" in data
        assert data["user"]["id"] == "usr-001"
        assert data["user"]["username"] == "testuser"
        assert data["user"]["displayName"] == "Test User"

    def test_failed_login_with_invalid_credentials(self, client: TestClient):
        response = client.post(
            "/api/v1/auth/login",
            json={"username": "testuser", "password": "wrongpassword"},
        )

        assert response.status_code == 401
        assert response.json()["detail"] == "Invalid credentials"

    def test_failed_login_with_missing_fields(self, client: TestClient):
        response = client.post("/api/v1/auth/login", json={})

        assert response.status_code == 422

    def test_login_with_second_valid_user(self, client: TestClient):
        response = client.post(
            "/api/v1/auth/login",
            json={"username": "admin", "password": "admin123"},
        )

        assert response.status_code == 200
        data = response.json()
        assert data["user"]["id"] == "usr-002"
        assert data["user"]["username"] == "admin"
        assert data["user"]["displayName"] == "Admin User"


class TestVerify:
    """GET /api/v1/auth/verify"""

    def test_token_verification_with_valid_token(
        self, client: TestClient, auth_token: str,
    ):
        response = client.get(
            "/api/v1/auth/verify",
            headers={"Authorization": f"Bearer {auth_token}"},
        )

        assert response.status_code == 200
        data = response.json()
        assert data["valid"] is True
        assert data["user"]["username"] == "testuser"

    def test_token_verification_with_invalid_token(self, client: TestClient):
        response = client.get(
            "/api/v1/auth/verify",
            headers={"Authorization": "Bearer invalid-token"},
        )

        assert response.status_code == 401

    def test_token_verification_without_token(self, client: TestClient):
        response = client.get("/api/v1/auth/verify")

        assert response.status_code == 401


class TestLogout:
    """POST /api/v1/auth/logout"""

    def test_successful_logout_invalidates_token(
        self, client: TestClient, auth_token: str,
    ):
        # Logout
        response = client.post(
            "/api/v1/auth/logout",
            headers={"Authorization": f"Bearer {auth_token}"},
        )
        assert response.status_code == 204

        # Subsequent verify should fail
        response = client.get(
            "/api/v1/auth/verify",
            headers={"Authorization": f"Bearer {auth_token}"},
        )
        assert response.status_code == 401
