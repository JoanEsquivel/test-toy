# Story #15: Implement Dashboard, Error Boundary, and 404 Pages

**Workstream**: Frontend (FE)
**Priority**: P1
**Dependencies**: Story #13 (FE-app-layout)

## Description

As a **user**, I want a dashboard landing page, a 404 page for unknown routes, and an error boundary for crashes so that navigation is complete and errors are handled gracefully.

## BDD Scenarios

```gherkin
Feature: Dashboard Page

  Scenario: Dashboard renders after login
    Given I am logged in
    When I am redirected to "/dashboard"
    Then I see a page with data-testid "dashboard-page"
    And a heading with data-testid "dashboard-heading" containing "Dashboard"
    And quick-link cards to Elements and Todos

  Scenario: Quick links navigate to correct pages
    Given I am on the dashboard
    When I click the "Elements" quick link card
    Then I navigate to "/elements/buttons" or "/elements"
    When I click the "Todos" quick link card
    Then I navigate to "/todos"

Feature: Not Found Page

  Scenario: 404 page for unknown routes
    Given I am logged in
    When I navigate to "/nonexistent-page"
    Then I see a "Page Not Found" message
    And a link to return to the dashboard

  Scenario: 404 page for unauthenticated users
    Given I am not logged in
    When I navigate to "/nonexistent-page"
    Then I am redirected to "/login"

Feature: Error Boundary

  Scenario: Error boundary catches rendering errors
    Given a page component throws an error during render
    When the error boundary catches it
    Then an error message is displayed
    And a "Try again" button is shown
    And clicking "Try again" resets the error state
```

## Acceptance Criteria

- [ ] `src/pages/DashboardPage.tsx`:
  - `data-testid="dashboard-page"` on root
  - `<h1 data-testid="dashboard-heading">Dashboard</h1>`
  - Quick-link cards (using Card component) to Elements and Todos
  - Welcome message with user's display name
- [ ] `src/pages/NotFoundPage.tsx`:
  - "Page Not Found" heading
  - Link back to /dashboard
  - Friendly illustration or message
- [ ] `src/pages/ElementsPage.tsx`:
  - `data-testid="elements-page"`
  - Renders `<Outlet />` for child routes (buttons, checkboxes)
- [ ] `src/components/ErrorBoundary.tsx`:
  - Catches render errors
  - Shows error message + "Try again" button
  - "Try again" resets error state
- [ ] `src/App.tsx`: All routes configured with lazy loading per component tree:
  - `/login` → LoginPage
  - Protected routes wrapped in ProtectedRoute + AppLayout:
    - `/dashboard` → DashboardPage
    - `/elements` → ElementsPage (with children: buttons, checkboxes)
    - `/todos` → TodoPage
  - `*` → NotFoundPage

## Definition of Done

- [ ] Dashboard renders with heading and quick links
- [ ] 404 page shows for unknown routes
- [ ] Error boundary catches errors and allows retry
- [ ] All routes configured in App.tsx with lazy loading
- [ ] All data-testids are set correctly
