# Story #20: Implement Checkbox UI Component

**Workstream**: Frontend (FE)
**Priority**: P0
**Dependencies**: Story #2 (FE-frontend-init)

## Description

As a **frontend developer**, I want a reusable Checkbox component that supports indeterminate state so that checkbox interactions across the app are consistent and accessible.

## BDD Scenarios

```gherkin
Feature: Checkbox UI Component

  Scenario: Checkbox renders as native input
    Given I render a Checkbox component
    Then it renders as a native <input type="checkbox"> with a <label>

  Scenario: Checkbox toggles on click
    Given I render an unchecked Checkbox
    When I click the checkbox or its label
    Then the checkbox becomes checked

  Scenario: Checkbox supports indeterminate state
    Given I set the indeterminate prop to true
    Then the checkbox shows the indeterminate visual state
    And aria-checked is "mixed"

  Scenario: Checkbox supports disabled state
    Given I render a Checkbox with disabled prop
    Then the checkbox is not interactive
    And it has the disabled attribute

  Scenario: Checkbox supports aria-describedby
    Given I render a Checkbox with describedBy pointing to a description element
    Then the checkbox has aria-describedby set

  Scenario: Checkbox supports aria-invalid
    Given I render a Checkbox with error state
    Then the checkbox has aria-invalid="true"

  Scenario: Checkbox is keyboard accessible
    Given I focus the checkbox via Tab
    When I press Space
    Then the checkbox toggles its checked state
```

## Acceptance Criteria

- [ ] `src/components/ui/Checkbox.tsx`:
  - Native `<input type="checkbox">` (NOT a custom div)
  - Associated `<label>` element
  - Supports `indeterminate` state via ref (element.indeterminate = true)
  - When indeterminate: `aria-checked="mixed"`
  - Supports `disabled` prop
  - Supports `aria-describedby` and `aria-invalid`
  - Keyboard: Space to toggle
  - Styled with Tailwind (custom checkbox appearance)
  - Accepts `ref` as regular prop (React 19)
- [ ] Unit tests: toggle, indeterminate, disabled, aria attributes, keyboard

## Definition of Done

- [ ] Checkbox renders as native input with label
- [ ] Indeterminate state works visually and with aria-checked="mixed"
- [ ] Disabled state prevents interaction
- [ ] All ARIA attributes set correctly
- [ ] Keyboard accessible (Space to toggle)
- [ ] All unit tests pass
