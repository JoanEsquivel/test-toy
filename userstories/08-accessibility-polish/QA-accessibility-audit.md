# Story #28: Accessibility Audit E2E Tests

**Workstream**: QA
**Priority**: P1
**Dependencies**: Story #27 (FE-ui-polish)

## Description

As a **QA engineer**, I want comprehensive accessibility E2E tests covering all pages so that WCAG 2.1 AA compliance is verified across the entire application.

## BDD Scenarios

```gherkin
Feature: Accessibility Audit

  Scenario: Login page passes axe-core scan
    Given I navigate to "/login"
    Then axe-core reports no critical or serious violations

  Scenario: Dashboard page passes axe-core scan
    Given I am logged in and on "/dashboard"
    Then axe-core reports no critical or serious violations

  Scenario: Buttons page passes axe-core scan
    Given I am logged in and on "/elements/buttons"
    Then axe-core reports no critical or serious violations

  Scenario: Checkboxes page passes axe-core scan
    Given I am logged in and on "/elements/checkboxes"
    Then axe-core reports no critical or serious violations

  Scenario: Todo page passes axe-core scan
    Given I am logged in and on "/todos"
    Then axe-core reports no critical or serious violations

  Scenario: Keyboard navigation - Login
    Given I am on the login page
    When I use only the keyboard (Tab, Enter, Space)
    Then I can navigate to all interactive elements
    And I can submit the form

  Scenario: Keyboard navigation - Dashboard
    Given I am logged in
    When I use only the keyboard
    Then I can navigate all nav items, quick links, and logout button
    And skip-to-content link is the first Tab stop

  Scenario: Keyboard navigation - Buttons page
    Given I am on the Buttons page
    When I Tab through all buttons
    Then each button receives focus with visible focus ring
    And I can activate each button with Enter or Space

  Scenario: Keyboard navigation - Checkboxes page
    Given I am on the Checkboxes page
    When I Tab through all checkboxes
    Then each checkbox receives focus
    And I can toggle with Space

  Scenario: Keyboard navigation - Todo page
    Given I am on the Todos page
    When I Tab through the page
    Then I can add a todo (type + Enter)
    And I can toggle, edit, and delete todos via keyboard

  Scenario: Focus trap in warning modal
    Given the session warning modal is showing
    When I press Tab
    Then focus stays within the modal
    And I can press Escape to dismiss

  Scenario: All heading hierarchy is correct
    Given I am on any page
    Then the page has exactly one <h1>
    And heading levels do not skip (no h1 → h3 without h2)

  Scenario: All form inputs have labels
    Given I am on any page with form inputs
    Then every <input> has an associated <label> (via for/id or wrapping)

  Scenario: All images and icons have alt text or aria-label
    Given I am on any page
    Then decorative icons have aria-hidden="true"
    And meaningful images have alt text

  Scenario: Color contrast passes
    Given I am on any page
    Then all text meets 4.5:1 contrast ratio against its background
    And UI components meet 3:1 contrast ratio
```

## Acceptance Criteria

- [ ] `e2e/tests/accessibility.spec.ts`:
  - axe-core scan: login, dashboard, buttons, checkboxes, todos (5 page scans)
  - Keyboard flow: login page (Tab through form, Enter to submit)
  - Keyboard flow: navigation (Tab through nav items, Enter to navigate)
  - Keyboard flow: buttons page (Tab + Enter/Space on each button)
  - Keyboard flow: checkboxes page (Tab + Space on each checkbox)
  - Keyboard flow: todos page (add, toggle, edit, delete via keyboard)
  - Focus trap: session warning modal
  - Heading hierarchy: verify h1 exists on each page
  - Form labels: verify all inputs have labels
- [ ] Uses `@axe-core/playwright` for automated scans
- [ ] Uses authenticated fixture
- [ ] Reports specific violations if any are found

## Definition of Done

- [ ] All axe-core scans pass with zero critical/serious violations
- [ ] All keyboard navigation flows work
- [ ] Focus trap works in modal
- [ ] Heading hierarchy is correct on all pages
- [ ] All form inputs have associated labels
- [ ] Tests pass on Chromium
- [ ] Lighthouse Accessibility score > 95 (manual verification)
