# Story #4: Implement Authentication Endpoints

**Workstream**: Backend (BE)
**Priority**: P0
**Dependencies**: Story #1 (BE-backend-init)

## Description

As a **backend developer**, I want to implement the authentication endpoints (login, verify, logout) so that the frontend can authenticate users and manage sessions.

## BDD Scenarios

```gherkin
Feature: Authentication API Endpoints

  Scenario: Successful login with valid credentials
    Given the backend is running
    And the InMemoryStore contains user "testuser" with password "password123"
    When I send POST /api/v1/auth/login with:
      | username  | password    |
      | testuser  | password123 |
    Then the response status is 200
    And the response body contains:
      | Field         | Type   |
      | token         | string |
      | user.id       | string |
      | user.username | string |
      | user.displayName | string |
    And the token is a valid JWT signed with HS256

  Scenario: Failed login with invalid credentials
    Given the backend is running
    When I send POST /api/v1/auth/login with:
      | username  | password |
      | testuser  | wrong    |
    Then the response status is 401
    And the response body contains error "Invalid credentials"

  Scenario: Failed login with missing fields
    Given the backend is running
    When I send POST /api/v1/auth/login with empty body
    Then the response status is 422

  Scenario: Token verification with valid token
    Given I have logged in as "testuser" and received a token
    When I send GET /api/v1/auth/verify with Authorization header "Bearer {token}"
    Then the response status is 200
    And the response body contains:
      | Field  | Value |
      | valid  | true  |
    And user details are returned

  Scenario: Token verification with invalid token
    Given the backend is running
    When I send GET /api/v1/auth/verify with Authorization header "Bearer invalid-token"
    Then the response status is 401

  Scenario: Token verification without token
    Given the backend is running
    When I send GET /api/v1/auth/verify without Authorization header
    Then the response status is 401

  Scenario: Successful logout
    Given I have logged in as "testuser" and received a token
    When I send POST /api/v1/auth/logout with Authorization header "Bearer {token}"
    Then the response status is 204
    And the token is removed from active_tokens
    And subsequent requests with that token return 401

  Scenario: Login with second valid user
    Given the backend is running
    When I send POST /api/v1/auth/login with:
      | username | password |
      | admin    | admin123 |
    Then the response status is 200
    And user.displayName is "Admin User"
```

## Acceptance Criteria

- [ ] `app/schemas/auth.py`: Pydantic v2 models
  - `LoginRequest(username: str, password: str)`
  - `UserResponse(id, username, display_name)` with camelCase alias_generator
  - `LoginResponse(token: str, user: UserResponse)`
  - `VerifyResponse(valid: bool, user: UserResponse)`
- [ ] `app/models/user.py`: `User` dataclass with `id`, `username`, `password`, `display_name`
- [ ] `app/routers/auth.py`: Router with prefix="/api/v1/auth", tags=["auth"]
  - `POST /login` → validate credentials, generate JWT, add to active_tokens, return LoginResponse
  - `GET /verify` → decode JWT, check active_tokens, return VerifyResponse
  - `POST /logout` → remove token from active_tokens, return 204
- [ ] `app/dependencies.py`: `get_current_user` using Annotated pattern, `CurrentUserDep`
- [ ] JWT payload includes: `sub` (user_id), `username`, `exp` (from TOKEN_EXPIRY_MIN env var)
- [ ] All 8 test scenarios pass in `tests/test_auth.py`

## Definition of Done

- [ ] All auth endpoint files created
- [ ] `uv run pytest tests/test_auth.py -v` — all 8 tests pass
- [ ] `uv run ruff check .` — zero violations
- [ ] Login returns valid JWT that can be verified
- [ ] Logout invalidates the token
