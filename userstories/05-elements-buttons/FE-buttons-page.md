# Story #18: Implement Buttons Page

**Workstream**: Frontend (FE)
**Priority**: P1
**Dependencies**: Story #17 (FE-button-component), Story #13 (FE-app-layout)

## Description

As a **user**, I want a Buttons page showcasing 9 interactive button variants so that I can practice testing different button behaviors.

## BDD Scenarios

```gherkin
Feature: Buttons Page

  Scenario: Page renders all 9 button cards
    Given I navigate to "/elements/buttons"
    Then I see 9 button cards, each with a title and interactive button

  Scenario: Primary button click
    Given I am on the Buttons page
    When I click the primary button (data-testid "elements-button-primary")
    Then a success message appears in an aria-live="polite" region

  Scenario: Secondary button click
    Given I am on the Buttons page
    When I click the secondary button (data-testid "elements-button-secondary")
    Then a success message appears

  Scenario: Outline button click
    Given I am on the Buttons page
    When I click the outline button (data-testid "elements-button-outline")
    Then a success message appears

  Scenario: Destructive button click
    Given I am on the Buttons page
    When I click the destructive button (data-testid "elements-button-destructive")
    Then a confirmation dialog/message appears

  Scenario: Loading button click
    Given I am on the Buttons page
    When I click the loading button (data-testid "elements-button-loading")
    Then the button shows a loading spinner/state
    And the button is disabled during loading
    And after ~2 seconds, the button shows "Done!"

  Scenario: Disabled button
    Given I am on the Buttons page
    Then the disabled button (data-testid "elements-button-disabled") is not clickable
    And it has disabled attribute and aria-disabled="true"

  Scenario: Icon button click
    Given I am on the Buttons page
    When I click the icon button (data-testid "elements-button-icon")
    Then the button shows it contains both an icon and text

  Scenario: Counter button increments
    Given I am on the Buttons page
    And the counter shows "0"
    When I click the counter button (data-testid "elements-button-counter") 3 times
    Then the counter shows "3"

  Scenario: Toggle button toggles state
    Given I am on the Buttons page
    When I click the toggle button (data-testid "elements-button-toggle")
    Then aria-pressed changes from "false" to "true"
    When I click it again
    Then aria-pressed changes back to "false"

  Scenario: All feedback is in aria-live regions
    Given I perform any button action
    When a result message appears
    Then it is inside an element with aria-live="polite"

  Scenario: Buttons page is accessible
    Given I am on the Buttons page
    Then the page passes axe-core scan
    And all buttons are keyboard-accessible
```

## Acceptance Criteria

- [ ] `src/pages/ButtonsPage.tsx`:
  - `<h1>` heading "Buttons"
  - 9 button cards using Card component, each with:
    | data-testid | Behavior |
    |---|---|
    | `elements-button-primary` | Click → success message |
    | `elements-button-secondary` | Click → success message |
    | `elements-button-outline` | Click → success message |
    | `elements-button-destructive` | Click → confirmation dialog |
    | `elements-button-loading` | Click → 2s loading spinner → "Done!" |
    | `elements-button-disabled` | `disabled` + `aria-disabled="true"` |
    | `elements-button-icon` | Icon (lucide-react) + text |
    | `elements-button-counter` | Click → increment counter display |
    | `elements-button-toggle` | `aria-pressed` toggles on click |
  - All result messages in `aria-live="polite"` regions
  - Uses Button component with appropriate variants
- [ ] Unit tests: each button behavior, counter state, toggle state, axe-core

## Definition of Done

- [ ] All 9 buttons render with correct data-testids
- [ ] Each button behavior works as specified
- [ ] Loading button shows spinner for ~2s then "Done!"
- [ ] Counter increments correctly
- [ ] Toggle button flips aria-pressed
- [ ] Disabled button is not interactive
- [ ] All feedback in aria-live regions
- [ ] axe-core scan passes
- [ ] All unit tests pass
