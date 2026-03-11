def test_health_check(client):
    """Test the health endpoint returns status ok."""
    response = client.get("/api/v1/health/")
    assert response.status_code == 200

    data = response.json()
    assert data["status"] == "ok"
    assert data["version"] == "0.1.0"
    assert "uptime" in data
    assert isinstance(data["uptime"], float)
