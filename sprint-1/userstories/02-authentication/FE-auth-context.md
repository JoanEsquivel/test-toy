# Story #7: Implement Auth Context & Protected Route

**Workstream**: Frontend (FE)
**Priority**: P0
**Dependencies**: Story #6 (FE-api-client)

## Description

As a **frontend developer**, I want an AuthProvider context and ProtectedRoute component so that the app can manage authentication state and guard protected pages.

## BDD Scenarios

```gherkin
Feature: Authentication Context

  Scenario: AuthProvider initializes by verifying stored token
    Given a token exists in localStorage
    When the AuthProvider mounts
    Then it calls GET /api/v1/auth/verify
    And if valid, sets user state with the returned user
    And if invalid, clears localStorage and sets user to null
    And isLoading becomes false after verification

  Scenario: AuthProvider handles no stored token
    Given no token exists in localStorage
    When the AuthProvider mounts
    Then user is null
    And isLoading is false immediately

  Scenario: login() authenticates and stores token
    Given the AuthProvider is mounted
    When login(username, password) is called
    Then POST /api/v1/auth/login is sent
    And on success, token is stored in localStorage
    And user state is updated
    And the function resolves

  Scenario: login() handles invalid credentials
    Given the AuthProvider is mounted
    When login(username, password) is called with wrong credentials
    Then POST /api/v1/auth/login returns 401
    And an error is thrown
    And user remains null

  Scenario: logout() clears session
    Given the user is logged in
    When logout() is called
    Then POST /api/v1/auth/logout is sent
    And localStorage is cleared
    And user state is set to null
    And user is redirected to "/login"

  Scenario: useAuth hook provides context
    Given a component is inside AuthProvider
    When it calls useAuth()
    Then it receives { user, isLoading, login, logout }

  Scenario: useAuth throws outside provider
    Given a component is NOT inside AuthProvider
    When it calls useAuth()
    Then an error is thrown: "useAuth must be inside AuthProvider"

Feature: Protected Route

  Scenario: Authenticated user can access protected routes
    Given the user is logged in
    When they navigate to a protected route
    Then the route renders its content via <Outlet />

  Scenario: Unauthenticated user is redirected
    Given the user is not logged in
    When they navigate to a protected route
    Then they are redirected to "/login"

  Scenario: Loading state shows nothing
    Given isLoading is true
    When a protected route is accessed
    Then a loading indicator is shown (not the page content)
```

## Acceptance Criteria

- [ ] `src/services/auth.service.ts`: `login()`, `verify()`, `logout()` functions using api client
- [ ] `src/context/AuthContext.tsx`:
  - `AuthContext` with `createContext<AuthContextType | null>(null)`
  - `useAuth()` hook using React 19 `use()` — throws if outside provider
  - `AuthProvider` component: manages `user`, `isLoading` state
  - On mount: checks localStorage for token, calls verify
  - `login(username, password)`: calls auth service, stores token, sets user
  - `logout()`: calls auth service, clears storage, redirects
- [ ] `src/components/layout/ProtectedRoute.tsx`:
  - If loading → show loading spinner
  - If no user → `<Navigate to="/login" />`
  - If user → `<Outlet />`
- [ ] Unit tests for AuthContext (mock api), ProtectedRoute (render with/without user)

## Definition of Done

- [ ] AuthProvider correctly manages auth state
- [ ] ProtectedRoute guards pages
- [ ] useAuth hook works inside provider, throws outside
- [ ] All unit tests pass
- [ ] No forwardRef used (React 19 pattern)
