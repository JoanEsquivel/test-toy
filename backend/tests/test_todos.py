from starlette.testclient import TestClient


def test_list_todos_returns_seeded_data(client: TestClient, auth_token: str):
    response = client.get(
        "/api/v1/todos/",
        headers={"Authorization": f"Bearer {auth_token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert "todos" in data
    assert len(data["todos"]) == 3
    titles = {t["title"] for t in data["todos"]}
    assert "Learn Playwright basics" in titles


def test_create_todo(client: TestClient, auth_token: str):
    response = client.post(
        "/api/v1/todos/",
        headers={"Authorization": f"Bearer {auth_token}"},
        json={"title": "New todo", "description": "A test todo"},
    )
    assert response.status_code == 201
    data = response.json()
    assert data["title"] == "New todo"
    assert data["description"] == "A test todo"
    assert data["completed"] is False
    assert data["id"].startswith("todo-")
    assert "createdAt" in data
    assert "updatedAt" in data


def test_get_single_todo(client: TestClient, auth_token: str):
    response = client.get(
        "/api/v1/todos/todo-00000001",
        headers={"Authorization": f"Bearer {auth_token}"},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["id"] == "todo-00000001"
    assert data["title"] == "Learn Playwright basics"


def test_get_nonexistent_todo_returns_404(client: TestClient, auth_token: str):
    response = client.get(
        "/api/v1/todos/todo-nonexistent",
        headers={"Authorization": f"Bearer {auth_token}"},
    )
    assert response.status_code == 404


def test_update_todo(client: TestClient, auth_token: str):
    # Get original first
    original = client.get(
        "/api/v1/todos/todo-00000001",
        headers={"Authorization": f"Bearer {auth_token}"},
    ).json()

    response = client.put(
        "/api/v1/todos/todo-00000001",
        headers={"Authorization": f"Bearer {auth_token}"},
        json={"title": "Updated title", "completed": True},
    )
    assert response.status_code == 200
    data = response.json()
    assert data["title"] == "Updated title"
    assert data["completed"] is True
    # description unchanged
    assert data["description"] == original["description"]
    # updatedAt should have changed
    assert data["updatedAt"] >= original["updatedAt"]


def test_delete_todo(client: TestClient, auth_token: str):
    response = client.delete(
        "/api/v1/todos/todo-00000001",
        headers={"Authorization": f"Bearer {auth_token}"},
    )
    assert response.status_code == 204

    # Confirm it's gone
    response = client.get(
        "/api/v1/todos/todo-00000001",
        headers={"Authorization": f"Bearer {auth_token}"},
    )
    assert response.status_code == 404


def test_unauthenticated_access_rejected(client: TestClient):
    response = client.get("/api/v1/todos/")
    assert response.status_code == 401
