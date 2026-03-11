# Story #25: Implement Todo Page

**Workstream**: Frontend (FE)
**Priority**: P1
**Dependencies**: Story #24 (FE-todo-service), Story #13 (FE-app-layout)

## Description

As a **user**, I want a Todo page where I can add, edit, delete, and toggle todo items so that I can practice testing CRUD operations.

## BDD Scenarios

```gherkin
Feature: Todo Page

  Scenario: Todo page renders with existing todos
    Given I navigate to "/todos"
    Then I see a heading "Todos"
    And the add form with:
      | Element       | data-testid      |
      | Title input   | todo-add-input   |
      | Add button    | todo-add-button  |
    And existing todos are listed as <ul role="list">

  Scenario: Add a new todo
    Given I am on the Todos page
    When I type "Buy groceries" in the add input (data-testid "todo-add-input")
    And I click the add button (data-testid "todo-add-button")
    Then a new todo "Buy groceries" appears in the list
    And the add input is cleared and re-focused
    And an aria-live region announces the addition

  Scenario: Add todo validates title is required
    Given I am on the Todos page
    When I click add without entering a title
    Then the add does not proceed
    And validation feedback is shown

  Scenario: Toggle todo completion
    Given a todo item exists with data-testid "todo-item-{id}"
    When I click the toggle checkbox (data-testid "todo-toggle-{id}")
    Then the todo's completed state toggles
    And the visual style changes (e.g., strikethrough)

  Scenario: Edit a todo inline
    Given a todo item exists
    When I click the edit button (data-testid "todo-edit-button-{id}")
    Then the title becomes an editable input
    When I change the title and press Enter
    Then the todo is updated via API
    And the input returns to display mode

  Scenario: Cancel edit with Escape
    Given I am editing a todo inline
    When I press Escape
    Then the edit is cancelled
    And the original title is restored

  Scenario: Delete a todo
    Given a todo item exists
    When I click the delete button (data-testid "todo-delete-button-{id}")
    Then a confirmation is shown
    When I confirm deletion
    Then the todo is removed from the list
    And focus moves to an adjacent item
    And an aria-live region announces the deletion

  Scenario: Empty state
    Given there are no todos
    Then an empty state message is shown (e.g., "No todos yet")

  Scenario: SessionStorage caching
    Given todos have been loaded from the API
    Then they are cached in sessionStorage
    When I reload the page
    Then cached todos show immediately while fresh data loads from API

  Scenario: Todo page is accessible
    Given I am on the Todos page
    Then the page passes axe-core scan
    And all interactive elements have data-testids
    And the todo list uses role="list"
    And state changes are announced via aria-live
```

## Acceptance Criteria

- [ ] `src/pages/TodoPage.tsx`:
  - `<h1>` heading "Todos"
  - Add form: `data-testid="todo-add-input"` (title), optional description, `data-testid="todo-add-button"`
  - Validation: title required
  - Todo list: `<ul role="list">`
  - Each todo item: `data-testid="todo-item-{id}"`
    - Toggle checkbox: `data-testid="todo-toggle-{id}"`
    - Edit button: `data-testid="todo-edit-button-{id}"`
    - Delete button: `data-testid="todo-delete-button-{id}"`
  - Inline edit: click edit → input appears, Enter saves, Escape cancels
  - Delete: confirmation before removal
  - Focus management: after add → input, after delete → adjacent item
  - `aria-live="polite"` for add/delete/update announcements
  - Empty state when no todos
  - sessionStorage cache: show cached immediately, then fetch fresh
- [ ] Uses todoService for API calls
- [ ] Uses Card component for layout
- [ ] Unit tests: add, edit, delete, toggle, empty state, caching, axe

## Definition of Done

- [ ] All CRUD operations work via UI
- [ ] All data-testids are correctly set
- [ ] Inline editing with Enter/Escape works
- [ ] Delete confirms before removing
- [ ] Focus management works (after add and delete)
- [ ] aria-live announces state changes
- [ ] sessionStorage caching works
- [ ] Empty state shows when no todos
- [ ] axe-core scan passes
- [ ] All unit tests pass
