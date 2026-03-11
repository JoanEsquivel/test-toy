# Story #14: Implement Navigation Menu

**Workstream**: Frontend (FE)
**Priority**: P0
**Dependencies**: Story #13 (FE-app-layout)

## Description

As a **user**, I want a navigation menu with expandable sections so that I can navigate between application pages.

## BDD Scenarios

```gherkin
Feature: Navigation Menu

  Scenario: Navigation menu shows all top-level items
    Given I am on any authenticated page
    Then the navigation menu shows:
      | Item       | data-testid         | Route      |
      | Dashboard  | nav-menu-dashboard  | /dashboard |
      | Elements   | nav-menu-elements   | (expands)  |
      | Todos      | nav-menu-todos      | /todos     |

  Scenario: Elements menu expands to show submenu
    Given I am on any authenticated page
    When I click on "Elements" (data-testid "nav-menu-elements")
    Then the submenu expands showing:
      | Item       | data-testid             | Route               |
      | Buttons    | nav-submenu-buttons     | /elements/buttons   |
      | Checkboxes | nav-submenu-checkboxes  | /elements/checkboxes|
    And the Elements item has aria-expanded="true"

  Scenario: Elements menu collapses
    Given the Elements submenu is expanded
    When I click on "Elements" again
    Then the submenu collapses
    And aria-expanded="false"

  Scenario: Active page is highlighted
    Given I am on "/dashboard"
    Then the Dashboard nav item has aria-current="page"
    And it is visually highlighted (active style)

  Scenario: Submenu active state
    Given I am on "/elements/buttons"
    Then the Elements menu is expanded
    And the Buttons submenu item has aria-current="page"

  Scenario: Keyboard navigation
    Given I focus on the navigation menu
    When I press Tab
    Then focus moves through menu items in order
    And I can activate items with Enter or Space

  Scenario: Navigation is accessible
    Given the navigation menu is rendered
    Then it is wrapped in <nav aria-label="Main navigation">
    And all items use NavLink or equivalent with proper ARIA
```

## Acceptance Criteria

- [ ] `src/components/layout/Sidebar.tsx`:
  - `<nav aria-label="Main navigation">`
  - Uses NavLink for route links with `aria-current="page"` on active
  - Contains NavMenu for expandable sections
  - Active link has visual highlight style
- [ ] `src/components/layout/NavMenu.tsx`:
  - Reusable expandable menu item
  - `aria-expanded` attribute toggles
  - Keyboard: Enter/Space to toggle expand/collapse
  - Renders children (submenu items) when expanded
- [ ] data-testids: `nav-menu-dashboard`, `nav-menu-elements`, `nav-menu-todos`, `nav-submenu-buttons`, `nav-submenu-checkboxes`
- [ ] Elements auto-expands when on an Elements child route

## Definition of Done

- [ ] All nav items render with correct data-testids
- [ ] Elements submenu expands/collapses with aria-expanded
- [ ] Active page highlighted with aria-current="page"
- [ ] Keyboard navigation works (Tab, Enter, Space)
- [ ] Navigation is in semantic <nav> with aria-label
