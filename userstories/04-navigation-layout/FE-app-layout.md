# Story #13: Implement App Layout with Skip Link

**Workstream**: Frontend (FE)
**Priority**: P0
**Dependencies**: Story #7 (FE-auth-context)

## Description

As a **frontend developer**, I want an AppLayout component with a skip-to-content link, header, sidebar, and main content area so that authenticated pages have a consistent, accessible layout.

## BDD Scenarios

```gherkin
Feature: App Layout

  Scenario: Layout renders with all sections
    Given the user is authenticated
    When they navigate to any protected page
    Then the layout shows:
      | Section    | data-testid   |
      | Layout     | app-layout    |
      | Header     | app-header    |
      | Sidebar    | (nav element) |
      | Main       | main element with id="main-content" |

  Scenario: Skip-to-content link is available
    Given the layout is rendered
    When the user presses Tab (first focusable element)
    Then a "Skip to main content" link becomes visible
    And clicking it moves focus to the main content area

  Scenario: Header shows user info and logout
    Given the user is logged in as "Test User"
    When the layout renders
    Then the header displays "Test User"
    And shows a logout button with data-testid "app-logout-button"

  Scenario: Logout button works
    Given the layout is rendered
    When I click the logout button
    Then the user is logged out and redirected to "/login"

  Scenario: Main content renders child routes
    Given the layout is rendered
    When a child route is active (e.g., /dashboard)
    Then the child page content renders inside <main> via <Outlet /> wrapped in <Suspense>

  Scenario: Layout includes inactivity warning modal
    Given the layout is rendered
    Then the InactivityWarningModal component is mounted
    And it will show when the user becomes inactive

  Scenario: Layout is responsive
    Given the viewport is mobile-sized (< 768px)
    When the layout renders
    Then the sidebar is hidden or collapsed
    And a hamburger menu button is available
```

## Acceptance Criteria

- [ ] `src/components/layout/AppLayout.tsx`:
  - Skip-to-content link (visually hidden, visible on focus, targets `#main-content`)
  - `<header data-testid="app-header">` with user display name + logout button
  - `<nav>` sidebar (contains NavMenu)
  - `<main id="main-content">` with `<Suspense fallback>` wrapping `<Outlet />`
  - Mounts `<InactivityWarningModal />`
  - `data-testid="app-layout"` on root
  - `data-testid="app-logout-button"` on logout button
  - Responsive: sidebar collapses on mobile
- [ ] Uses `useAuth()` for user info and logout
- [ ] Uses lazy-loaded routes via `<Suspense>`

## Definition of Done

- [ ] Layout renders header, sidebar, main content
- [ ] Skip link works correctly
- [ ] Logout button calls logout and redirects
- [ ] Responsive sidebar behavior
- [ ] Inactivity modal is mounted
- [ ] All sections have correct data-testids
