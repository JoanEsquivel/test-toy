# Story #27: UI Polish and Responsive Design

**Workstream**: Frontend (FE)
**Priority**: P2
**Dependencies**: Story #18 (FE-buttons-page), Story #21 (FE-checkboxes-page), Story #25 (FE-todo-page)

## Description

As a **user**, I want polished UI with loading states, error handling, transitions, and responsive design so that the application feels professional and works on all screen sizes.

## BDD Scenarios

```gherkin
Feature: UI Polish

  Scenario: Skeleton loading states
    Given I navigate to a page that loads data
    When the data is being fetched
    Then skeleton placeholder elements are shown
    And they are replaced by actual content once loaded

  Scenario: Error boundary catches page errors
    Given a page component throws an error
    When the error boundary catches it
    Then an error message is displayed
    And a "Try again" button allows recovery

  Scenario: Inline error messages for API failures
    Given an API call fails
    When the error is caught
    Then an inline error message appears with role="alert"
    And a retry action is available

  Scenario: Page transitions
    Given I navigate between pages
    Then content fades in smoothly

  Scenario: Responsive sidebar
    Given the viewport width is less than 768px
    When the layout renders
    Then the sidebar is hidden
    And a hamburger menu button is visible
    When I click the hamburger button
    Then the sidebar slides in as an overlay

  Scenario: Responsive sidebar closes on navigation
    Given the mobile sidebar is open
    When I click a navigation item
    Then the sidebar closes
    And the page navigates

  Scenario: Cards are responsive
    Given I am on the Buttons or Checkboxes page
    When the viewport is narrow
    Then cards stack vertically
    When the viewport is wide
    Then cards are in a grid layout

  Scenario: Focus-visible ring on all interactive elements
    Given I navigate via keyboard
    When an element receives focus
    Then a visible focus ring (focus-visible:ring-2) is shown
```

## Acceptance Criteria

- [ ] Skeleton loading components for data-fetching pages (TodoPage)
- [ ] Error boundary wraps page routes (already in Story #15, ensure it's integrated)
- [ ] Inline error messages with `role="alert"` for API failures
- [ ] Fade-in CSS transition on page mount
- [ ] Responsive sidebar:
  - Hidden on mobile (< 768px), hamburger button visible
  - Slides in as overlay on mobile
  - Closes on navigation or outside click
- [ ] Card grid responsive: `grid-cols-1 sm:grid-cols-2 lg:grid-cols-3`
- [ ] `focus-visible:ring-2 focus-visible:ring-ring` on all interactive elements
- [ ] Color contrast ≥ 4.5:1 for all text

## Definition of Done

- [ ] Loading skeletons show during data fetch
- [ ] Error boundary and inline errors work
- [ ] Page transitions are smooth
- [ ] Sidebar is responsive (collapse on mobile, hamburger to toggle)
- [ ] All cards responsive
- [ ] Focus rings visible on keyboard navigation
- [ ] Color contrast meets WCAG requirements
- [ ] `npm run build` — gzipped bundle < 200KB
