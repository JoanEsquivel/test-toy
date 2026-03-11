# Story #5: Implement Health Check Endpoint

**Workstream**: Backend (BE)
**Priority**: P1
**Dependencies**: Story #1 (BE-backend-init)

## Description

As a **backend developer**, I want to implement a health check endpoint so that the frontend and E2E tests can verify the backend is running.

## BDD Scenarios

```gherkin
Feature: Health Check Endpoint

  Scenario: Health check returns OK
    Given the backend is running
    When I send GET /api/v1/health
    Then the response status is 200
    And the response body contains:
      | Field   | Type   |
      | status  | "ok"   |
      | version | string |
      | uptime  | number |

  Scenario: Health check is publicly accessible
    Given the backend is running
    When I send GET /api/v1/health without Authorization header
    Then the response status is 200
```

## Acceptance Criteria

- [ ] `app/schemas/health.py`: `HealthResponse(status: str, version: str, uptime: float)`
- [ ] `app/routers/health.py`: Router with prefix="/api/v1/health", tags=["health"]
  - `GET /` → returns status "ok", version from config, uptime in seconds
- [ ] No authentication required
- [ ] Test in `tests/test_health.py`

## Definition of Done

- [ ] Health endpoint returns correct response
- [ ] `uv run pytest tests/test_health.py -v` passes
- [ ] No auth required to access
