# Story #16: E2E Tests for Navigation

**Workstream**: QA
**Priority**: P1
**Dependencies**: Story #14 (FE-navigation-menu), Story #15 (FE-dashboard-error-pages)

## Description

As a **QA engineer**, I want E2E tests for navigation so that menu items, active states, submenu behavior, and page routing are verified.

## BDD Scenarios

```gherkin
Feature: Navigation E2E Tests

  Scenario: Dashboard loads after login
    Given I am logged in
    Then I am on "/dashboard"
    And the dashboard heading is visible

  Scenario: Navigate to Elements > Buttons
    Given I am logged in and on the dashboard
    When I click "Elements" in the nav (data-testid "nav-menu-elements")
    And I click "Buttons" in the submenu (data-testid "nav-submenu-buttons")
    Then I am on "/elements/buttons"

  Scenario: Navigate to Elements > Checkboxes
    Given I am logged in
    When I expand Elements and click "Checkboxes" (data-testid "nav-submenu-checkboxes")
    Then I am on "/elements/checkboxes"

  Scenario: Navigate to Todos
    Given I am logged in
    When I click "Todos" in the nav (data-testid "nav-menu-todos")
    Then I am on "/todos"

  Scenario: Active state on navigation
    Given I am on "/dashboard"
    Then "Dashboard" nav item has the active style
    When I navigate to "/todos"
    Then "Todos" nav item has the active style

  Scenario: Elements submenu expand/collapse
    Given I am logged in
    When I click "Elements"
    Then the submenu is visible and aria-expanded="true"
    When I click "Elements" again
    Then the submenu is hidden and aria-expanded="false"

  Scenario: 404 page for unknown route
    Given I am logged in
    When I navigate to "/nonexistent"
    Then a "Page Not Found" message is visible

  Scenario: Navigation accessibility
    Given I am logged in
    Then the navigation passes axe-core scan
    And I can navigate all menu items via keyboard
```

## Acceptance Criteria

- [ ] `e2e/tests/navigation.spec.ts`:
  - Test: dashboard loads after login
  - Test: navigate to Elements > Buttons via submenu
  - Test: navigate to Elements > Checkboxes via submenu
  - Test: navigate to Todos
  - Test: active state changes on navigation
  - Test: Elements submenu expand/collapse with aria-expanded
  - Test: 404 page for unknown routes
  - Test: keyboard navigation through menu
  - Test: axe-core scan of navigation
- [ ] Uses authenticated fixture from `e2e/fixtures/auth.fixture.ts`
- [ ] Uses data-testid selectors

## Definition of Done

- [ ] All 8 E2E test scenarios pass
- [ ] Tests verify aria-expanded and aria-current attributes
- [ ] Accessibility scan passes
- [ ] Tests pass on Chromium
