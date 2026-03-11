def test_health_check(client):
    """Scenario 1: Health check returns OK with status, version, and uptime."""
    response = client.get("/api/v1/health/")
    assert response.status_code == 200

    data = response.json()
    assert data["status"] == "ok"
    assert isinstance(data["version"], str)
    assert data["version"] == "0.1.0"
    assert "uptime" in data
    assert isinstance(data["uptime"], float)
    assert data["uptime"] >= 0


def test_health_check_publicly_accessible(client):
    """Scenario 2: Health check is publicly accessible without authentication."""
    response = client.get(
        "/api/v1/health/",
        headers={},  # explicitly no Authorization header
    )
    assert response.status_code == 200

    data = response.json()
    assert data["status"] == "ok"
