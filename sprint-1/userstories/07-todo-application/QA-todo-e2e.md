# Story #26: E2E Tests for Todo Application

**Workstream**: QA
**Priority**: P0
**Dependencies**: Story #23 (BE-todo-endpoints), Story #25 (FE-todo-page)

## Description

As a **QA engineer**, I want E2E tests for the Todo page so that all CRUD operations and interactions are verified end-to-end.

## BDD Scenarios

```gherkin
Feature: Todo Application E2E Tests

  Scenario: Todo page loads with seeded data
    Given I am logged in and navigate to "/todos"
    Then the todo list shows seeded items

  Scenario: Add a new todo
    Given I am on the Todos page
    When I type "E2E Test Todo" in data-testid "todo-add-input"
    And I click data-testid "todo-add-button"
    Then a new todo "E2E Test Todo" appears in the list

  Scenario: Add todo with Enter key
    When I type "Another Todo" in the add input
    And I press Enter
    Then the todo is added to the list

  Scenario: Toggle todo completion
    Given a todo exists in the list
    When I click the toggle checkbox for that todo
    Then the todo shows as completed (visual change)

  Scenario: Edit a todo inline
    Given a todo exists
    When I click the edit button for that todo
    And I change the title to "Updated Title"
    And I press Enter
    Then the todo title updates to "Updated Title"

  Scenario: Cancel edit with Escape
    Given I am editing a todo
    When I press Escape
    Then the original title is restored

  Scenario: Delete a todo
    Given a todo exists
    When I click the delete button
    And I confirm the deletion
    Then the todo is removed from the list

  Scenario: Todos persist on page reload
    Given I add a todo "Persistent Todo"
    When I reload the page
    Then "Persistent Todo" is still in the list

  Scenario: Empty state after deleting all
    Given all todos are deleted
    Then an empty state message is shown

  Scenario: Todo page accessibility
    Given I am on the Todos page
    Then axe-core reports no violations
    And the todo list has role="list"
```

## Acceptance Criteria

- [ ] `e2e/tests/todo.spec.ts`:
  - Test: page loads with seeded todos
  - Test: add new todo via button click
  - Test: add new todo via Enter key
  - Test: toggle todo completion
  - Test: edit todo inline (Enter to save)
  - Test: cancel edit (Escape)
  - Test: delete todo with confirmation
  - Test: todos persist on reload (backend + sessionStorage)
  - Test: empty state after all deleted
  - Test: axe-core accessibility scan
- [ ] Uses authenticated fixture
- [ ] Uses TodoPage page object from `e2e/pages/todo.page.ts`
- [ ] Uses data-testid selectors

## Definition of Done

- [ ] All 10 E2E test scenarios pass
- [ ] Tests use page objects
- [ ] Accessibility scan passes
- [ ] Tests pass on Chromium
