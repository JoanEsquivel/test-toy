# Story #2: Initialize Frontend Project

**Workstream**: Frontend (FE)
**Priority**: P0
**Dependencies**: None

## Description

As a **frontend developer**, I want to initialize the React + Vite + Tailwind CSS v4 project with proper structure, design tokens, and utilities so that other frontend stories can build on a solid foundation.

## BDD Scenarios

```gherkin
Feature: Frontend Project Initialization

  Scenario: Vite React TypeScript project is created
    Given no frontend code exists
    When the frontend project is initialized with "npm create vite@latest frontend -- --template react-ts"
    Then the following structure exists:
      | Path                              |
      | frontend/package.json             |
      | frontend/vite.config.ts           |
      | frontend/tsconfig.json            |
      | frontend/.env.example             |
      | frontend/src/main.tsx             |
      | frontend/src/App.tsx              |
      | frontend/src/app.css              |
      | frontend/src/test-setup.ts        |
      | frontend/src/lib/utils.ts         |
      | frontend/src/types/auth.ts        |
      | frontend/src/types/todo.ts        |

  Scenario: Dependencies are installed
    Given the frontend project is initialized
    When I run "npm install"
    Then all runtime dependencies install:
      | Package                  |
      | tailwindcss              |
      | @tailwindcss/vite        |
      | react-router-dom         |
      | clsx                     |
      | tailwind-merge           |
      | class-variance-authority |
      | lucide-react             |
    And all dev dependencies install:
      | Package                       |
      | vitest                        |
      | @testing-library/react        |
      | @testing-library/jest-dom     |
      | @testing-library/user-event   |
      | jsdom                         |
      | vitest-axe                    |

  Scenario: Tailwind v4 CSS-first theme is configured
    Given the frontend project is initialized
    When I open "src/app.css"
    Then it contains '@import "tailwindcss"'
    And it contains an @theme block with OKLCH color tokens:
      | Token              | Value                    |
      | --color-background | oklch(1 0 0)             |
      | --color-foreground | oklch(0.145 0.017 285.82)|
      | --color-primary    | oklch(0.546 0.245 262.88)|
      | --color-destructive| oklch(0.577 0.245 27.33) |
      | --color-border     | oklch(0.922 0.004 286.32)|
      | --color-success    | oklch(0.627 0.194 149.21)|
      | --color-warning    | oklch(0.769 0.188 70.08) |

  Scenario: cn() utility is available
    Given "src/lib/utils.ts" exists
    When I import cn from "@/lib/utils"
    Then cn merges Tailwind classes correctly using clsx + tailwind-merge

  Scenario: Vite dev server starts
    Given all dependencies are installed
    When I run "npm run dev"
    Then the dev server starts on port 5173
    And the @ path alias resolves to src/

  Scenario: Vitest is configured
    Given vite.config.ts includes vitest configuration
    When I run "npm run test"
    Then vitest runs with jsdom environment and globals enabled
    And test-setup.ts is loaded (with @testing-library/jest-dom matchers)
```

## Acceptance Criteria

- [ ] `vite.config.ts`: tailwindcss plugin, `@` alias to `src/`, vitest config (`jsdom`, `globals: true`, `setupFiles`)
- [ ] `app.css`: Tailwind v4 `@import "tailwindcss"` + `@theme` block with all OKLCH tokens (background, foreground, primary, primary-foreground, destructive, border, ring, muted, muted-foreground, accent, card, success, warning, radius-sm/md/lg)
- [ ] `lib/utils.ts`: `cn()` function using `clsx` + `tailwind-merge`
- [ ] `types/auth.ts`: `User`, `LoginRequest`, `LoginResponse` types
- [ ] `types/todo.ts`: `Todo`, `TodoCreate`, `TodoUpdate` types
- [ ] `.env.example`: `VITE_API_BASE_URL`, `VITE_INACTIVITY_WARNING_MS`, `VITE_INACTIVITY_LOGOUT_MS`
- [ ] `test-setup.ts`: imports `@testing-library/jest-dom`
- [ ] Root `package.json` with `concurrently` for `dev:frontend` + `dev:backend`

## Definition of Done

- [ ] All files created per project structure
- [ ] `npm install` succeeds
- [ ] `npm run dev` starts Vite dev server on :5173
- [ ] `npm run test` runs vitest (tests may be placeholder)
- [ ] `npm run build` succeeds
- [ ] Tailwind classes render correctly in the browser
- [ ] `@` path alias works in imports
