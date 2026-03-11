# Story #21: Implement Checkboxes Page

**Workstream**: Frontend (FE)
**Priority**: P1
**Dependencies**: Story #20 (FE-checkbox-component), Story #13 (FE-app-layout)

## Description

As a **user**, I want a Checkboxes page showcasing 7 checkbox variants including select-all with indeterminate state so that I can practice testing checkbox behaviors.

## BDD Scenarios

```gherkin
Feature: Checkboxes Page

  Scenario: Page renders all checkbox variants
    Given I navigate to "/elements/checkboxes"
    Then I see 7 checkbox sections in cards

  Scenario: Default checkbox toggles
    Given I am on the Checkboxes page
    When I click the default checkbox (data-testid "elements-checkbox-default")
    Then it becomes checked
    When I click it again
    Then it becomes unchecked

  Scenario: Pre-checked checkbox starts checked
    Given I am on the Checkboxes page
    Then the pre-checked checkbox (data-testid "elements-checkbox-prechecked") is already checked

  Scenario: Disabled checkbox is not interactive
    Given I am on the Checkboxes page
    Then the disabled checkbox (data-testid "elements-checkbox-disabled") cannot be toggled
    And it has the disabled attribute

  Scenario: Disabled-checked checkbox shows checked but is not interactive
    Given I am on the Checkboxes page
    Then the disabled-checked checkbox (data-testid "elements-checkbox-disabled-checked") is checked
    And it cannot be toggled

  Scenario: Select All controls group
    Given I am on the Checkboxes page
    When I check "Select All" (data-testid "elements-checkbox-select-all")
    Then all item checkboxes (data-testid "elements-checkbox-item-{n}") become checked
    When I uncheck "Select All"
    Then all item checkboxes become unchecked

  Scenario: Partial selection shows indeterminate
    Given I am on the Checkboxes page
    And "Select All" is unchecked
    When I check some but not all item checkboxes
    Then "Select All" shows indeterminate state (aria-checked="mixed")
    When I check all remaining items
    Then "Select All" becomes fully checked (aria-checked="true")

  Scenario: Terms checkbox is required for form
    Given I am on the Checkboxes page
    And the terms checkbox (data-testid "elements-checkbox-terms") is unchecked
    When I try to submit the associated form
    Then form validation prevents submission
    When I check the terms checkbox
    Then the form can be submitted

  Scenario: Described checkbox has help text
    Given I am on the Checkboxes page
    Then the described checkbox (data-testid "elements-checkbox-described") has aria-describedby
    And a description text is visible below it

  Scenario: Checkboxes page is accessible
    Given I am on the Checkboxes page
    Then the page passes axe-core scan
    And all checkboxes have associated labels
```

## Acceptance Criteria

- [ ] `src/pages/CheckboxesPage.tsx`:
  - `<h1>` heading "Checkboxes"
  - 7 checkbox sections in Card components:
    | data-testid | Behavior |
    |---|---|
    | `elements-checkbox-default` | Simple toggle |
    | `elements-checkbox-prechecked` | Starts checked |
    | `elements-checkbox-disabled` | Not interactive |
    | `elements-checkbox-disabled-checked` | Checked + disabled |
    | `elements-checkbox-select-all` + `elements-checkbox-item-{1,2,3}` | Group control with indeterminate |
    | `elements-checkbox-terms` | Required for form submit |
    | `elements-checkbox-described` | Has aria-describedby with description text |
  - All use native `<input type="checkbox">` + `<label>`
  - Indeterminate state via ref + `aria-checked="mixed"` on select-all
- [ ] Unit tests: each checkbox variant, select-all/indeterminate logic, terms validation, axe

## Definition of Done

- [ ] All 7 checkbox variants render with correct data-testids
- [ ] Default checkbox toggles on click
- [ ] Pre-checked starts checked
- [ ] Disabled checkboxes are not interactive
- [ ] Select All controls all items + shows indeterminate on partial
- [ ] Terms checkbox required for form submission
- [ ] Described checkbox has aria-describedby
- [ ] axe-core scan passes
- [ ] All unit tests pass
