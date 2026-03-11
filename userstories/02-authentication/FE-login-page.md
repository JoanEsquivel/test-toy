# Story #8: Implement Login Page

**Workstream**: Frontend (FE)
**Priority**: P0
**Dependencies**: Story #7 (FE-auth-context)

## Description

As a **user**, I want a login page with username and password fields so that I can authenticate and access the application.

## BDD Scenarios

```gherkin
Feature: Login Page

  Scenario: Login page renders correctly
    Given I navigate to "/login"
    Then I see a login form with:
      | Element              | data-testid            |
      | Username input       | login-username-input   |
      | Password input       | login-password-input   |
      | Sign In button       | login-submit-button    |
      | Sign Up button       | login-signup-button    |
    And the page title/heading says "Sign in to Test-Toy" or similar
    And the username input has focus

  Scenario: Successful login redirects to dashboard
    Given I am on the login page
    When I enter "testuser" in the username field
    And I enter "password123" in the password field
    And I click the Sign In button
    Then I am redirected to "/dashboard"

  Scenario: Failed login shows error message
    Given I am on the login page
    When I enter "testuser" in the username field
    And I enter "wrongpassword" in the password field
    And I click the Sign In button
    Then an error message appears with data-testid "login-error-message"
    And the error has role="alert"
    And the error message says "Invalid credentials" or similar

  Scenario: Login form validates required fields
    Given I am on the login page
    When I click Sign In without entering credentials
    Then the form shows validation (HTML5 required or custom)
    And no API call is made

  Scenario: Sign Up button shows coming soon
    Given I am on the login page
    When I click the Sign Up button
    Then a message indicates "Coming soon" or the button is visually distinct as unavailable

  Scenario: Login button shows loading state
    Given I am on the login page
    When I submit valid credentials
    Then the Sign In button shows a loading state
    And the button is disabled during the request

  Scenario: Already authenticated user is redirected
    Given I am already logged in (token in localStorage)
    When I navigate to "/login"
    Then I am redirected to "/dashboard"

  Scenario: Login page is accessible
    Given I am on the login page
    Then the page passes axe-core accessibility scan
    And all form inputs have associated labels
    And the form is navigable via keyboard (Tab between fields, Enter to submit)
```

## Acceptance Criteria

- [ ] `src/pages/LoginPage.tsx`:
  - Username input: `data-testid="login-username-input"`, type="text", required, with `<label>`
  - Password input: `data-testid="login-password-input"`, type="password", required, with `<label>`
  - Submit button: `data-testid="login-submit-button"`, type="submit"
  - Sign Up button: `data-testid="login-signup-button"`, shows "Coming soon" on click
  - Error message: `data-testid="login-error-message"`, `role="alert"`, hidden when no error
  - Loading state on submit button during API call
  - Auto-focus on username input on mount
  - Redirect to /dashboard if already authenticated
- [ ] Uses `useAuth()` hook for login
- [ ] Styled with Tailwind CSS, centered card layout
- [ ] Unit tests: render, successful login, error display, redirect, accessibility (axe-core)

## Definition of Done

- [ ] Login page renders all elements with correct data-testids
- [ ] Successful login redirects to /dashboard
- [ ] Error message displays on failed login with role="alert"
- [ ] Form validation prevents empty submissions
- [ ] Loading state on submit button
- [ ] Page passes axe-core scan
- [ ] All unit tests pass
