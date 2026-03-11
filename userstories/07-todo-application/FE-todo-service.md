# Story #24: Implement Todo Service

**Workstream**: Frontend (FE)
**Priority**: P1
**Dependencies**: Story #6 (FE-api-client)

## Description

As a **frontend developer**, I want a todo service that wraps API calls so that the Todo page can perform CRUD operations through a clean interface.

## BDD Scenarios

```gherkin
Feature: Todo Service

  Scenario: Get all todos
    Given the api client is configured
    When I call todoService.getTodos()
    Then it sends GET /api/v1/todos
    And returns the todos array

  Scenario: Create a todo
    When I call todoService.createTodo({ title: "New", description: "Desc" })
    Then it sends POST /api/v1/todos with the body
    And returns the created todo

  Scenario: Update a todo
    When I call todoService.updateTodo("todo-123", { completed: true })
    Then it sends PUT /api/v1/todos/todo-123 with the body
    And returns the updated todo

  Scenario: Delete a todo
    When I call todoService.deleteTodo("todo-123")
    Then it sends DELETE /api/v1/todos/todo-123
    And returns undefined
```

## Acceptance Criteria

- [ ] `src/services/todo.service.ts`:
  - `getTodos(): Promise<Todo[]>` — GET /api/v1/todos, extracts todos array
  - `createTodo(data: TodoCreate): Promise<Todo>` — POST /api/v1/todos
  - `updateTodo(id: string, data: TodoUpdate): Promise<Todo>` — PUT /api/v1/todos/{id}
  - `deleteTodo(id: string): Promise<void>` — DELETE /api/v1/todos/{id}
- [ ] Uses api client from `services/api.ts`
- [ ] Uses types from `types/todo.ts`
- [ ] Unit tests in `src/__tests__/services/todo.service.test.ts` mocking api

## Definition of Done

- [ ] All 4 CRUD methods implemented
- [ ] Uses typed api client
- [ ] Unit tests pass with mocked API
