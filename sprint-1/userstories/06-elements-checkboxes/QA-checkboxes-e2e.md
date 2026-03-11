# Story #22: E2E Tests for Checkboxes Page

**Workstream**: QA
**Priority**: P1
**Dependencies**: Story #21 (FE-checkboxes-page)

## Description

As a **QA engineer**, I want E2E tests for the Checkboxes page so that all 7 checkbox variants and interactions are verified end-to-end.

## BDD Scenarios

```gherkin
Feature: Checkboxes Page E2E Tests

  Scenario: All checkboxes are visible
    Given I am logged in and on "/elements/checkboxes"
    Then all checkbox variants are visible with their data-testids

  Scenario: Default checkbox toggles
    When I click data-testid "elements-checkbox-default"
    Then it is checked
    When I click it again
    Then it is unchecked

  Scenario: Pre-checked starts checked
    Then data-testid "elements-checkbox-prechecked" is checked

  Scenario: Disabled checkboxes are not interactive
    Then data-testid "elements-checkbox-disabled" has disabled attribute
    And data-testid "elements-checkbox-disabled-checked" is checked and disabled

  Scenario: Select All with indeterminate
    When I check data-testid "elements-checkbox-select-all"
    Then all "elements-checkbox-item-{n}" are checked
    When I uncheck one item
    Then "elements-checkbox-select-all" shows indeterminate (aria-checked="mixed")
    When I uncheck all items manually
    Then "elements-checkbox-select-all" is unchecked

  Scenario: Terms checkbox form validation
    Given the terms checkbox is unchecked
    When I attempt to submit the form
    Then submission is prevented
    When I check the terms checkbox and submit
    Then the form submits successfully

  Scenario: Described checkbox has description
    Then data-testid "elements-checkbox-described" has aria-describedby

  Scenario: Checkboxes page accessibility
    Then axe-core reports no violations
```

## Acceptance Criteria

- [ ] `e2e/tests/elements-checkboxes.spec.ts`:
  - Test: all checkbox variants visible
  - Test: default checkbox toggles
  - Test: pre-checked starts checked
  - Test: disabled checkboxes not interactive
  - Test: select-all checks/unchecks all items
  - Test: partial selection shows indeterminate on select-all
  - Test: terms checkbox required for form
  - Test: described checkbox has aria-describedby
  - Test: axe-core scan passes
- [ ] Uses authenticated fixture
- [ ] Uses data-testid selectors

## Definition of Done

- [ ] All E2E tests pass
- [ ] Tests verify aria-checked="mixed" for indeterminate state
- [ ] Accessibility scan passes
- [ ] Tests pass on Chromium
