# Story #23: Implement Todo CRUD Endpoints

**Workstream**: Backend (BE)
**Priority**: P0
**Dependencies**: Story #4 (BE-auth-endpoints)

## Description

As a **backend developer**, I want CRUD endpoints for todos so that the frontend can create, read, update, and delete todo items.

## BDD Scenarios

```gherkin
Feature: Todo CRUD API

  Scenario: List all todos
    Given I am authenticated
    When I send GET /api/v1/todos
    Then the response status is 200
    And the response contains a "todos" array
    And seeded sample todos are included

  Scenario: Create a new todo
    Given I am authenticated
    When I send POST /api/v1/todos with:
      | title               | description                |
      | Write Playwright tests | Cover login and todo CRUD |
    Then the response status is 201
    And the response contains the created todo with:
      | Field       | Type    |
      | id          | string (format: "todo-{uuid[:8]}") |
      | title       | string  |
      | description | string  |
      | completed   | false   |
      | createdAt   | string (ISO datetime) |
      | updatedAt   | string (ISO datetime) |

  Scenario: Get a single todo
    Given I am authenticated
    And a todo with id "todo-12345678" exists
    When I send GET /api/v1/todos/todo-12345678
    Then the response status is 200
    And the response contains the todo details

  Scenario: Get a non-existent todo
    Given I am authenticated
    When I send GET /api/v1/todos/todo-nonexistent
    Then the response status is 404

  Scenario: Update a todo
    Given I am authenticated
    And a todo with id "todo-12345678" exists
    When I send PUT /api/v1/todos/todo-12345678 with:
      | title       | completed |
      | Updated title | true    |
    Then the response status is 200
    And the response contains the updated todo
    And updatedAt is newer than before

  Scenario: Delete a todo
    Given I am authenticated
    And a todo with id "todo-12345678" exists
    When I send DELETE /api/v1/todos/todo-12345678
    Then the response status is 204
    And GET /api/v1/todos/todo-12345678 returns 404

  Scenario: Unauthenticated access is rejected
    Given I do NOT have a valid token
    When I send GET /api/v1/todos
    Then the response status is 401
```

## Acceptance Criteria

- [ ] `app/models/todo.py`: `Todo` dataclass — `id`, `title`, `description`, `completed`, `created_at`, `updated_at`
  - id format: `todo-{uuid[:8]}`
- [ ] `app/schemas/todos.py`: Pydantic v2 models with camelCase alias_generator:
  - `TodoCreate(title: str, description: str | None = None)`
  - `TodoUpdate(title: str | None = None, description: str | None = None, completed: bool | None = None)`
  - `TodoResponse` with all fields
  - `TodoListResponse(todos: list[TodoResponse])`
- [ ] `app/routers/todos.py`: Router with prefix="/api/v1/todos", tags=["todos"]
  - Router-level dependency on `get_current_user`
  - `GET /` → list all todos → TodoListResponse
  - `POST /` → create todo → TodoResponse (201)
  - `GET /{todo_id}` → get single → TodoResponse or 404
  - `PUT /{todo_id}` → update → TodoResponse or 404
  - `DELETE /{todo_id}` → 204 or 404
- [ ] InMemoryStore seeded with 3-5 sample todos on startup
- [ ] All 7 test scenarios pass in `tests/test_todos.py`

## Definition of Done

- [ ] All CRUD endpoints work correctly
- [ ] `uv run pytest tests/test_todos.py -v` — all 7 tests pass
- [ ] `uv run ruff check .` — zero violations
- [ ] camelCase JSON responses (createdAt, updatedAt, not created_at)
- [ ] Auth required on all endpoints
