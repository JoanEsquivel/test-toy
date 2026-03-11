# Story #1: Initialize Backend Project

**Workstream**: Backend (BE)
**Priority**: P0
**Dependencies**: None

## Description

As a **backend developer**, I want to initialize the FastAPI project with proper structure, dependencies, and configuration so that other backend stories can build on a solid foundation.

## BDD Scenarios

### Scenario: Project structure is created
```gherkin
Feature: Backend Project Initialization

  Scenario: FastAPI project scaffolding
    Given no backend code exists
    When the backend project is initialized
    Then the following structure exists:
      | Path                          |
      | backend/pyproject.toml        |
      | backend/.env.example          |
      | backend/app/__init__.py       |
      | backend/app/main.py           |
      | backend/app/config.py         |
      | backend/app/dependencies.py   |
      | backend/app/routers/__init__.py |
      | backend/app/schemas/__init__.py |
      | backend/app/models/__init__.py  |
      | backend/app/store/__init__.py   |
      | backend/app/store/memory.py     |
      | backend/app/middleware/__init__.py |
      | backend/tests/__init__.py     |
      | backend/tests/conftest.py     |

  Scenario: Dependencies are installed
    Given the backend project is initialized
    When I run "uv sync"
    Then all dependencies install successfully
    And FastAPI, PyJWT, python-dotenv are available
    And dev dependencies pytest, httpx, ruff are available

  Scenario: Application starts
    Given all dependencies are installed
    When I run "uv run fastapi dev app/main.py"
    Then the server starts on port 8000
    And CORS is configured for http://localhost:5173

  Scenario: InMemoryStore is seeded
    Given the application starts
    When the lifespan event runs
    Then the store contains hardcoded users:
      | username  | password    | display_name |
      | testuser  | password123 | Test User    |
      | admin     | admin123    | Admin User   |
    And the store contains sample seeded todos

  Scenario: Ruff linting passes
    Given the backend code is written
    When I run "uv run ruff check ."
    Then there are zero linting violations
```

## Acceptance Criteria

- [ ] `pyproject.toml` uses `uv`, includes `fastapi[standard]`, `pyjwt`, `python-dotenv`
- [ ] Dev deps: `pytest`, `httpx`, `ruff`
- [ ] Ruff config: target `py312`, line-length 88, select rules: E, W, F, I, N, UP, ASYNC, S, B, A, COM, C4, DTZ, T20, ICN, PIE, PT, RSE, RET, SLF, SIM, TID, ARG, ERA, FAST
- [ ] `app/config.py`: Settings class reading from env vars (`CORS_ORIGINS`, `JWT_SECRET`, `TOKEN_EXPIRY_MIN`)
- [ ] `app/main.py`: FastAPI app factory with CORS middleware, security headers middleware, router includes, lifespan seed
- [ ] `app/store/memory.py`: `InMemoryStore` singleton with `users`, `todos`, `active_tokens`
- [ ] `app/middleware/security.py`: X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy
- [ ] `app/middleware/logging.py`: Structured JSON request logging
- [ ] `.env.example` with all env vars documented
- [ ] `tests/conftest.py` with TestClient and auth_token fixtures
- [ ] Uses `Annotated` for all parameter/dependency declarations (FastAPI convention)
- [ ] Regular `def` endpoints (not async) unless genuinely awaiting

## Definition of Done

- [ ] All files created per project structure
- [ ] `uv sync` succeeds
- [ ] `uv run fastapi dev app/main.py` starts without errors
- [ ] `uv run ruff check .` passes with zero violations
- [ ] `uv run pytest` runs (tests may be minimal placeholders)
- [ ] CORS allows requests from `http://localhost:5173`
