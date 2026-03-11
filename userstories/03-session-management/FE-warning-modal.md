# Story #11: Implement Inactivity Warning Modal

**Workstream**: Frontend (FE)
**Priority**: P1
**Dependencies**: Story #10 (FE-inactivity-monitor)

## Description

As a **user**, I want to see a warning modal when my session is about to expire so that I can choose to continue working or log out.

## BDD Scenarios

```gherkin
Feature: Inactivity Warning Modal

  Scenario: Warning modal appears after inactivity
    Given I am logged in and idle for the warning period
    When the inactivity warning triggers
    Then a modal appears with data-testid "session-warning-modal"
    And it has role="alertdialog"
    And it displays a countdown timer
    And it has a "Continue Session" button (data-testid "session-continue-button")
    And it has a "Log Out" button (data-testid "session-logout-button")

  Scenario: Clicking Continue dismisses modal and resets timer
    Given the warning modal is showing
    When I click "Continue Session"
    Then the modal closes
    And the inactivity timer resets

  Scenario: Clicking Log Out performs logout
    Given the warning modal is showing
    When I click "Log Out"
    Then I am logged out
    And I am redirected to "/login"

  Scenario: Countdown reaches zero triggers auto-logout
    Given the warning modal is showing with 60 seconds remaining
    When the countdown reaches 0
    Then I am automatically logged out
    And I am redirected to "/login"

  Scenario: Modal traps focus
    Given the warning modal is showing
    When I press Tab
    Then focus cycles between "Continue Session" and "Log Out" buttons
    And focus does not leave the modal

  Scenario: Escape key continues session
    Given the warning modal is showing
    When I press Escape
    Then the modal closes
    And the session continues

  Scenario: Modal is accessible
    Given the warning modal is showing
    Then it has aria-modal="true"
    And it has an aria-label or aria-labelledby
    And focus is moved to the modal on open
    And focus returns to the previously focused element on close
```

## Acceptance Criteria

- [ ] `src/components/ui/Modal.tsx`: Reusable modal component
  - `aria-modal="true"`, `role="dialog"` (or "alertdialog" for warnings)
  - Focus trap: Tab cycles within modal
  - Escape key closes modal
  - Focus management: moves focus to modal on open, restores on close
  - Backdrop overlay
- [ ] `src/components/session/InactivityWarningModal.tsx`:
  - Uses Modal component
  - `data-testid="session-warning-modal"`, `role="alertdialog"`
  - Shows countdown timer (seconds remaining)
  - Continue button: `data-testid="session-continue-button"` → resets timer
  - Logout button: `data-testid="session-logout-button"` → calls logout
  - Integrated with `useInactivityMonitor` hook in AppLayout
- [ ] Unit tests: modal rendering, button actions, countdown, focus trap, keyboard

## Definition of Done

- [ ] Modal renders with correct data-testids
- [ ] Continue button resets session timer
- [ ] Logout button performs logout
- [ ] Countdown auto-logs out at zero
- [ ] Focus trap works correctly
- [ ] Escape key dismisses modal
- [ ] aria-modal and role="alertdialog" are set
- [ ] All unit tests pass
