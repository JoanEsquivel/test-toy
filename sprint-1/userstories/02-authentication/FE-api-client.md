# Story #6: Implement API Client

**Workstream**: Frontend (FE)
**Priority**: P0
**Dependencies**: Story #2 (FE-frontend-init)

## Description

As a **frontend developer**, I want a typed fetch wrapper that handles authentication headers and 401 redirects so that all API calls are consistent and secure.

## BDD Scenarios

```gherkin
Feature: Typed API Client

  Scenario: API client includes auth token in requests
    Given a token exists in localStorage
    When the API client makes a request to any endpoint
    Then the Authorization header is set to "Bearer {token}"
    And Content-Type is "application/json"

  Scenario: API client handles 401 unauthorized
    Given the API client makes a request
    When the response status is 401
    Then localStorage is cleared
    And the user is redirected to "/login"

  Scenario: API client handles successful responses
    Given the API client makes a GET request
    When the response status is 200
    Then the response body is parsed as JSON and returned

  Scenario: API client handles 204 No Content
    Given the API client makes a DELETE request
    When the response status is 204
    Then undefined is returned

  Scenario: API client handles errors
    Given the API client makes a request
    When the response status is 500
    Then an Error is thrown with the response text

  Scenario: API client provides typed methods
    Given the api object is imported
    Then the following methods are available:
      | Method | HTTP Method |
      | get    | GET         |
      | post   | POST        |
      | put    | PUT         |
      | del    | DELETE      |
```

## Acceptance Criteria

- [ ] `src/services/api.ts`:
  - `BASE` reads from `import.meta.env.VITE_API_BASE_URL`
  - `request<T>(path, options?)`: generic fetch wrapper
  - Auto-attaches `Authorization: Bearer {token}` from localStorage
  - On 401: `localStorage.clear()`, redirect to `/login`
  - On non-ok: throws Error with response text
  - On 204: returns `undefined as T`
  - Exports `api` object with `get`, `post`, `put`, `del` methods
- [ ] Unit tests in `src/__tests__/services/api.test.ts` mocking fetch

## Definition of Done

- [ ] `api.ts` implements typed fetch wrapper
- [ ] All 6 scenarios covered by unit tests
- [ ] `npm run test` passes
