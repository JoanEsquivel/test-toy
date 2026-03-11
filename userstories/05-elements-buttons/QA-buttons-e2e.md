# Story #19: E2E Tests for Buttons Page

**Workstream**: QA
**Priority**: P1
**Dependencies**: Story #18 (FE-buttons-page)

## Description

As a **QA engineer**, I want E2E tests for the Buttons page so that all 9 button interactions are verified end-to-end.

## BDD Scenarios

```gherkin
Feature: Buttons Page E2E Tests

  Scenario: All buttons are visible
    Given I am logged in and on "/elements/buttons"
    Then all 9 buttons are visible with their data-testids

  Scenario: Primary button shows success
    Given I am on the Buttons page
    When I click data-testid "elements-button-primary"
    Then a success message is visible

  Scenario: Destructive button shows confirmation
    When I click data-testid "elements-button-destructive"
    Then a confirmation message appears

  Scenario: Loading button shows loading then done
    When I click data-testid "elements-button-loading"
    Then the button shows loading state
    And after waiting, the button shows "Done!"

  Scenario: Disabled button is not clickable
    Then data-testid "elements-button-disabled" has disabled attribute
    And it has aria-disabled="true"

  Scenario: Counter button increments
    When I click data-testid "elements-button-counter" 5 times
    Then the counter displays "5"

  Scenario: Toggle button changes aria-pressed
    When I click data-testid "elements-button-toggle"
    Then it has aria-pressed="true"
    When I click it again
    Then it has aria-pressed="false"

  Scenario: Buttons page accessibility
    Given I am on the Buttons page
    Then axe-core reports no violations
```

## Acceptance Criteria

- [ ] `e2e/tests/elements-buttons.spec.ts`:
  - Test: all 9 buttons visible
  - Test: primary/secondary/outline buttons show success messages
  - Test: destructive button shows confirmation
  - Test: loading button shows loading then done (wait for timer)
  - Test: disabled button has disabled + aria-disabled
  - Test: counter increments on multiple clicks
  - Test: toggle button flips aria-pressed
  - Test: axe-core scan passes
- [ ] Uses authenticated fixture
- [ ] Uses data-testid selectors for all interactions

## Definition of Done

- [ ] All E2E tests pass
- [ ] Tests verify aria-live regions for feedback messages
- [ ] Accessibility scan passes
- [ ] Tests pass on Chromium
