# Story #12: E2E Tests for Session Management

**Workstream**: QA
**Priority**: P1
**Dependencies**: Story #11 (FE-warning-modal)

## Description

As a **QA engineer**, I want E2E tests for the session timeout flow so that the warning modal, continue, and auto-logout behaviors are verified.

## BDD Scenarios

```gherkin
Feature: Session Timeout E2E Tests

  Scenario: Warning modal appears after inactivity
    Given I am logged in
    When I remain idle for the warning period
    Then the session warning modal (data-testid "session-warning-modal") appears
    And it displays a countdown

  Scenario: Continue button resets session
    Given the warning modal is showing
    When I click the continue button (data-testid "session-continue-button")
    Then the modal disappears
    And I remain on the current page
    And the session timer resets

  Scenario: Logout button ends session
    Given the warning modal is showing
    When I click the logout button (data-testid "session-logout-button")
    Then I am redirected to "/login"

  Scenario: Auto-logout after countdown expires
    Given the warning modal is showing
    When the countdown reaches zero
    Then I am automatically redirected to "/login"

  Scenario: User activity dismisses warning
    Given the warning modal is showing
    When I press Escape
    Then the modal disappears
    And the session continues
```

## Acceptance Criteria

- [ ] `e2e/tests/session-timeout.spec.ts`:
  - Configure short timeout values for testing (override env vars or use test-specific config)
  - Test: warning modal appears after inactivity
  - Test: continue button dismisses and resets
  - Test: logout button redirects to login
  - Test: auto-logout after countdown
  - Test: Escape key dismisses modal
- [ ] Uses `page.clock` or similar Playwright time manipulation for timer tests
- [ ] Verifies data-testid selectors for all modal elements

## Definition of Done

- [ ] All 5 E2E test scenarios pass
- [ ] Tests handle timing correctly (not flaky)
- [ ] Tests verify modal accessibility attributes
- [ ] Tests pass on Chromium
