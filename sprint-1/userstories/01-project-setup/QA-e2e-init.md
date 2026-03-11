# Story #3: Initialize E2E Test Infrastructure

**Workstream**: QA
**Priority**: P0
**Dependencies**: None

## Description

As a **QA engineer**, I want to initialize the Playwright E2E test project with proper configuration, fixtures, and page objects so that E2E test stories can build on a solid foundation.

## BDD Scenarios

```gherkin
Feature: E2E Test Infrastructure Initialization

  Scenario: Playwright project is created
    Given no e2e test code exists
    When the e2e project is initialized
    Then the following structure exists:
      | Path                          |
      | e2e/package.json              |
      | e2e/playwright.config.ts      |
      | e2e/tests/                    |
      | e2e/fixtures/auth.fixture.ts  |
      | e2e/pages/login.page.ts       |
      | e2e/pages/dashboard.page.ts   |
      | e2e/pages/todo.page.ts        |

  Scenario: Playwright is configured
    Given the e2e project is initialized
    When I open "playwright.config.ts"
    Then baseURL is set to "http://localhost:5173"
    And it configures Chromium, Firefox, and WebKit projects
    And it includes a webServer config to start both frontend and backend
    And retries are set to 2 for CI

  Scenario: Auth fixture provides authenticated state
    Given "fixtures/auth.fixture.ts" exists
    When a test uses the authenticated fixture
    Then the test starts with a valid auth token in localStorage
    And the test can navigate directly to protected pages

  Scenario: Page objects encapsulate selectors
    Given page object files exist
    When a test uses LoginPage
    Then it can call methods like "login(username, password)"
    And selectors use data-testid attributes

  Scenario: Dependencies are installed
    Given the e2e project is initialized
    When I run "npm install"
    Then @playwright/test and @axe-core/playwright are installed
    And Playwright browsers are downloaded
```

## Acceptance Criteria

- [ ] `e2e/package.json` with `@playwright/test` and `@axe-core/playwright`
- [ ] `playwright.config.ts`:
  - `baseURL`: `http://localhost:5173`
  - Projects: Chromium, Firefox, WebKit
  - `webServer` config for frontend (:5173) and backend (:8000)
  - `retries: process.env.CI ? 2 : 0`
  - `use.trace: 'on-first-retry'`
- [ ] `fixtures/auth.fixture.ts`: extends base test with authenticated page (sets localStorage token)
- [ ] `pages/login.page.ts`: Page object with selectors for `login-username-input`, `login-password-input`, `login-submit-button`, `login-error-message` and `login(username, password)` method
- [ ] `pages/dashboard.page.ts`: Page object with selectors for `dashboard-page`, `dashboard-heading`
- [ ] `pages/todo.page.ts`: Page object with selectors for `todo-add-input`, `todo-add-button`, `todo-item-{id}`, and CRUD methods

## Definition of Done

- [ ] All files created per project structure
- [ ] `npm install` succeeds
- [ ] `npx playwright install` downloads browsers
- [ ] `npx playwright test --list` lists available tests (may be placeholder)
- [ ] Page objects compile without TypeScript errors
- [ ] Auth fixture correctly sets up authenticated state
