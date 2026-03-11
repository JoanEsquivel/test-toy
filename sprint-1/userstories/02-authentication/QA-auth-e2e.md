# Story #9: E2E Tests for Authentication

**Workstream**: QA
**Priority**: P0
**Dependencies**: Story #4 (BE-auth-endpoints), Story #8 (FE-login-page)

## Description

As a **QA engineer**, I want comprehensive E2E tests for the authentication flow so that login, logout, and protected route behavior is verified end-to-end.

## BDD Scenarios

```gherkin
Feature: Authentication E2E Tests

  Scenario: Login with valid credentials
    Given I navigate to the application
    When I enter "testuser" and "password123" on the login page
    And I click Sign In
    Then I am redirected to "/dashboard"
    And the dashboard heading is visible

  Scenario: Login with invalid credentials
    Given I navigate to "/login"
    When I enter "testuser" and "wrongpassword"
    And I click Sign In
    Then an error message with data-testid "login-error-message" is visible
    And I remain on "/login"

  Scenario: Login with second user
    Given I navigate to "/login"
    When I enter "admin" and "admin123"
    And I click Sign In
    Then I am redirected to "/dashboard"
    And the header shows "Admin User" display name

  Scenario: Logout clears session
    Given I am logged in as "testuser"
    When I click the logout button (data-testid "app-logout-button")
    Then I am redirected to "/login"
    And navigating to "/dashboard" redirects back to "/login"

  Scenario: Protected route redirects unauthenticated users
    Given I am not logged in
    When I navigate directly to "/dashboard"
    Then I am redirected to "/login"

  Scenario: Protected route redirects for all protected paths
    Given I am not logged in
    When I navigate directly to "/todos"
    Then I am redirected to "/login"

  Scenario: Login page keyboard navigation
    Given I am on the login page
    When I press Tab
    Then focus moves through: username → password → Sign In → Sign Up
    And I can submit the form with Enter

  Scenario: Login page accessibility
    Given I am on the login page
    Then the page has no axe-core violations
```

## Acceptance Criteria

- [ ] `e2e/tests/auth.spec.ts`:
  - Test: valid login → redirect to dashboard
  - Test: invalid login → error message visible
  - Test: login with admin user
  - Test: logout → redirect to login, session cleared
  - Test: unauthenticated access to /dashboard → redirect to login
  - Test: unauthenticated access to /todos → redirect to login
  - Test: keyboard navigation on login page
  - Test: axe-core accessibility scan of login page
- [ ] Uses LoginPage page object from `e2e/pages/login.page.ts`
- [ ] Uses DashboardPage page object from `e2e/pages/dashboard.page.ts`
- [ ] Uses `@axe-core/playwright` for accessibility assertions

## Definition of Done

- [ ] All 8 E2E test scenarios pass
- [ ] Tests use page objects (not raw selectors)
- [ ] Tests use data-testid selectors
- [ ] Accessibility scan passes with no critical violations
- [ ] Tests pass on Chromium (minimum)
