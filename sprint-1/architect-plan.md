# Test-Toy: Implementation Plan

> **Reference**: See `TDD-test-toy.md` for full technical design, risks, security, and testing strategy.

## Context

**Test-Toy** is a greenfield web app for practicing Playwright E2E testing. Only a TDD doc and Claude skills exist — no code yet.

**Stack**: React 19 + TypeScript + Vite + Tailwind CSS v4 | FastAPI + Python 3.12 | Playwright
**Outcome**: Login, session management, interactive elements pages, todo CRUD — all WCAG 2.1 AA accessible with `data-testid` on every interactive element.

---

## Architecture

### System Overview

```
┌─────────────────────────────────────────────────────────┐
│                    Browser (Client)                      │
│                                                         │
│  ┌──────────────┐  ┌──────────────┐  ┌──────────────┐  │
│  │ localStorage  │  │sessionStorage│  │  React SPA   │  │
│  │  (JWT token)  │  │ (todo cache) │  │  (Vite dev)  │  │
│  └──────────────┘  └──────────────┘  └──────┬───────┘  │
│                                              │          │
└──────────────────────────────────────────────┼──────────┘
                                               │ REST/JSON
                                               │ :5173 → :8000
┌──────────────────────────────────────────────┼──────────┐
│                  FastAPI Backend              │          │
│                                              ▼          │
│  ┌─────────┐  ┌──────────┐  ┌──────────────────────┐   │
│  │  CORS   │→ │ Security │→ │   Router Layer       │   │
│  │Middleware│  │ Headers  │  │  /auth  /todos /health│  │
│  └─────────┘  └──────────┘  └──────────┬───────────┘   │
│                                         │               │
│               ┌─────────────────────────▼────────────┐  │
│               │        InMemoryStore (singleton)     │  │
│               │  users: dict   todos: dict           │  │
│               │  active_tokens: set                  │  │
│               └──────────────────────────────────────┘  │
└─────────────────────────────────────────────────────────┘
```

### Frontend Component Tree

```
<BrowserRouter>
  <AuthProvider>                          ← context/AuthContext.tsx
    <Routes>
      <Route path="/login" → LoginPage />
      <Route element={<ProtectedRoute />}>    ← layout/ProtectedRoute.tsx
        <Route element={<AppLayout />}>       ← layout/AppLayout.tsx
          │  ┌─────────────────────────────────────────────┐
          │  │ <SkipLink />                                │
          │  │ <header> user name + logout </header>       │
          │  │ ┌──────────┐ ┌────────────────────────────┐ │
          │  │ │ Sidebar  │ │ <main id="main-content">   │ │
          │  │ │ Dashboard│ │   <Suspense fallback>      │ │
          │  │ │ Elements▾│ │     <Outlet /> ← lazy page │ │
          │  │ │  Buttons │ │   </Suspense>              │ │
          │  │ │  Checkbox│ │ </main>                    │ │
          │  │ │ Todos    │ │                            │ │
          │  │ └──────────┘ └────────────────────────────┘ │
          │  │ <InactivityWarningModal />                   │
          │  └─────────────────────────────────────────────┘
          <Route path="/dashboard" → DashboardPage />
          <Route path="/elements" → ElementsPage>
            <Route path="buttons" → ButtonsPage />
            <Route path="checkboxes" → CheckboxesPage />
          </Route>
          <Route path="/todos" → TodoPage />
        </Route>
      </Route>
      <Route path="*" → NotFoundPage />
    </Routes>
  </AuthProvider>
</BrowserRouter>
```

### Data Flow: Auth

```
LoginPage                    AuthContext                  FastAPI
    │                            │                          │
    │── login(user, pass) ──────▶│                          │
    │                            │── POST /auth/login ─────▶│
    │                            │                          │── verify_credentials()
    │                            │                          │── jwt.encode(payload)
    │                            │◀── { token, user } ──────│── store.add_token()
    │                            │── localStorage.set(token)│
    │◀── setUser(user) ─────────│                          │
    │── navigate("/dashboard")   │                          │
```

### Data Flow: Protected Request

```
Any Page                    api.ts                      FastAPI
    │                          │                           │
    │── getTodos() ───────────▶│                           │
    │                          │── GET /todos              │
    │                          │   Authorization: Bearer T │
    │                          │──────────────────────────▶│
    │                          │                           │── get_current_user(T)
    │                          │                           │── decode JWT + check active_tokens
    │                          │◀── 200 { todos: [...] } ──│
    │◀── todos[] ──────────────│                           │
    │                          │                           │
    │   (on 401)               │                           │
    │                          │◀── 401 ──────────────────│
    │                          │── localStorage.clear()    │
    │◀── redirect("/login") ───│                           │
```

---

## Conventions & Principles

**FastAPI** (per skill):
- `Annotated` for all parameter/dependency declarations
- No `...` for required fields; return types on all endpoints
- Router-level `prefix`/`tags` (not in `include_router`)
- `uv` for package management, Ruff for linting
- Regular `def` unless genuinely awaiting something

**React/Frontend** (per skills):
- Tailwind CSS v4: `@import "tailwindcss"` + `@theme` in CSS (no `tailwind.config.ts`)
- OKLCH colors for semantic design tokens
- CVA (`class-variance-authority`) for component variants
- `cn()` utility from `clsx` + `tailwind-merge`
- React 19: no `forwardRef`, ref as regular prop
- Lazy loading all page routes

**Accessibility** (per skill + TDD):
- Semantic HTML first (`<button>`, `<nav>`, `<main>`, `<form>`, `<label>`)
- Keyboard: Tab, Enter, Space, Escape, Arrow keys
- `aria-live` for dynamic content, focus trap in modals
- `data-testid` on every interactive element per TDD naming convention
- axe-core automated testing in unit + E2E tests

---

## Modern Code Patterns

### Pattern 1: CVA Component Variants (Button.tsx)

```tsx
import { cva, type VariantProps } from "class-variance-authority"
import { cn } from "@/lib/utils"

const buttonVariants = cva(
  "inline-flex items-center justify-center rounded-md font-medium transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:pointer-events-none disabled:opacity-50",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:bg-primary/90",
        destructive: "bg-destructive text-destructive-foreground hover:bg-destructive/90",
        outline: "border border-border bg-background hover:bg-accent",
        secondary: "bg-secondary text-secondary-foreground hover:bg-secondary/80",
        ghost: "hover:bg-accent hover:text-accent-foreground",
        link: "text-primary underline-offset-4 hover:underline",
      },
      size: {
        default: "h-10 px-4 py-2",
        sm: "h-9 rounded-md px-3",
        lg: "h-11 rounded-md px-8",
        icon: "h-10 w-10",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  }
)

type ButtonProps = React.ButtonHTMLAttributes<HTMLButtonElement> &
  VariantProps<typeof buttonVariants> & { ref?: React.Ref<HTMLButtonElement> }

function Button({ className, variant, size, ref, ...props }: ButtonProps) {
  return <button ref={ref} className={cn(buttonVariants({ variant, size }), className)} {...props} />
}
```

### Pattern 2: cn() Utility

```tsx
// lib/utils.ts
import { clsx, type ClassValue } from "clsx"
import { twMerge } from "tailwind-merge"

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}
```

### Pattern 3: Tailwind v4 CSS-First Theme (app.css)

```css
@import "tailwindcss";

@theme {
  --color-background: oklch(1 0 0);
  --color-foreground: oklch(0.145 0.017 285.82);
  --color-primary: oklch(0.546 0.245 262.88);
  --color-primary-foreground: oklch(0.985 0.002 247.84);
  --color-destructive: oklch(0.577 0.245 27.33);
  --color-border: oklch(0.922 0.004 286.32);
  --color-ring: oklch(0.546 0.245 262.88);
  --color-muted: oklch(0.967 0.001 286.38);
  --color-muted-foreground: oklch(0.553 0.013 285.94);
  --color-accent: oklch(0.967 0.001 286.38);
  --color-card: oklch(1 0 0);
  --color-success: oklch(0.627 0.194 149.21);
  --color-warning: oklch(0.769 0.188 70.08);
  --radius-sm: 0.375rem;
  --radius-md: 0.5rem;
  --radius-lg: 0.75rem;
}
```

### Pattern 4: FastAPI Annotated Dependencies

```python
from typing import Annotated
from fastapi import Depends, Header, HTTPException

def get_current_user(
    authorization: Annotated[str | None, Header()] = None,
) -> dict:
    if not authorization or not authorization.startswith("Bearer "):
        raise HTTPException(status_code=401, detail="Missing token")
    token = authorization.removeprefix("Bearer ")
    # decode + validate JWT ...
    return user_dict

CurrentUserDep = Annotated[dict, Depends(get_current_user)]

# Usage in router:
@router.get("/")
def list_todos(user: CurrentUserDep) -> TodoListResponse:
    return TodoListResponse(todos=store.get_all_todos())
```

### Pattern 5: Pydantic v2 Schemas with camelCase Aliases

```python
from pydantic import BaseModel, ConfigDict

class TodoResponse(BaseModel):
    model_config = ConfigDict(
        populate_by_name=True,
        alias_generator=lambda s: "".join(
            w.capitalize() if i else w for i, w in enumerate(s.split("_"))
        ),
    )

    id: str
    title: str
    description: str | None = None
    completed: bool
    created_at: str
    updated_at: str
```

### Pattern 6: React 19 Context + Hook (no forwardRef)

```tsx
const AuthContext = createContext<AuthContextType | null>(null)

export function useAuth() {
  const ctx = use(AuthContext)
  if (!ctx) throw new Error("useAuth must be inside AuthProvider")
  return ctx
}

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null)
  const [isLoading, setIsLoading] = useState(true)
  // verify on mount, login(), logout() ...
  return <AuthContext value={{ user, isLoading, login, logout }}>{children}</AuthContext>
}
```

### Pattern 7: Typed Fetch Wrapper (api.ts)

```tsx
const BASE = import.meta.env.VITE_API_BASE_URL

async function request<T>(path: string, options?: RequestInit): Promise<T> {
  const token = localStorage.getItem("token")
  const res = await fetch(`${BASE}${path}`, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...(token && { Authorization: `Bearer ${token}` }),
      ...options?.headers,
    },
  })
  if (res.status === 401) {
    localStorage.clear()
    window.location.href = "/login"
    throw new Error("Unauthorized")
  }
  if (!res.ok) throw new Error(await res.text())
  if (res.status === 204) return undefined as T
  return res.json()
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body: unknown) => request<T>(path, { method: "POST", body: JSON.stringify(body) }),
  put: <T>(path: string, body: unknown) => request<T>(path, { method: "PUT", body: JSON.stringify(body) }),
  del: <T>(path: string) => request<T>(path, { method: "DELETE" }),
}
```

### Pattern 8: Lazy Routes with Suspense

```tsx
const LoginPage = lazy(() => import("@/pages/LoginPage"))
const DashboardPage = lazy(() => import("@/pages/DashboardPage"))
const TodoPage = lazy(() => import("@/pages/TodoPage"))

// In App.tsx:
<Suspense fallback={<div className="flex h-screen items-center justify-center">Loading…</div>}>
  <Routes>{/* ... */}</Routes>
</Suspense>
```

---

## Project Structure

```
test-toy/
├── .gitignore
├── .editorconfig
├── package.json                    ← root: concurrently dev scripts
├── TDD-test-toy.md
├── architect-plan.md
│
├── backend/
│   ├── pyproject.toml              ← uv, fastapi[standard], pyjwt, ruff config
│   ├── .env / .env.example
│   ├── app/
│   │   ├── __init__.py
│   │   ├── main.py                 ← app factory, middleware, router includes
│   │   ├── config.py               ← Settings from env vars
│   │   ├── dependencies.py         ← get_current_user, CurrentUserDep
│   │   ├── routers/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py             ← POST login, GET verify, POST logout
│   │   │   ├── todos.py            ← CRUD /api/v1/todos
│   │   │   └── health.py           ← GET /api/v1/health
│   │   ├── schemas/
│   │   │   ├── __init__.py
│   │   │   ├── auth.py             ← LoginRequest, LoginResponse, UserResponse
│   │   │   ├── todos.py            ← TodoCreate, TodoUpdate, TodoResponse
│   │   │   └── health.py           ← HealthResponse
│   │   ├── models/
│   │   │   ├── __init__.py
│   │   │   ├── user.py             ← User dataclass
│   │   │   └── todo.py             ← Todo dataclass
│   │   ├── store/
│   │   │   ├── __init__.py
│   │   │   └── memory.py           ← InMemoryStore singleton
│   │   └── middleware/
│   │       ├── __init__.py
│   │       ├── logging.py          ← Structured JSON request logging
│   │       └── security.py         ← Security headers
│   └── tests/
│       ├── __init__.py
│       ├── conftest.py             ← TestClient + auth_token fixtures
│       ├── test_health.py
│       ├── test_auth.py
│       └── test_todos.py
│
├── frontend/
│   ├── package.json
│   ├── vite.config.ts              ← tailwindcss plugin, @ alias, vitest
│   ├── tsconfig.json
│   ├── .env / .env.example
│   └── src/
│       ├── main.tsx
│       ├── App.tsx                  ← Router with lazy routes
│       ├── app.css                  ← Tailwind v4 @import + @theme tokens
│       ├── test-setup.ts
│       ├── lib/utils.ts             ← cn()
│       ├── types/
│       │   ├── auth.ts
│       │   └── todo.ts
│       ├── services/
│       │   ├── api.ts               ← Typed fetch wrapper
│       │   ├── auth.service.ts
│       │   └── todo.service.ts
│       ├── context/
│       │   └── AuthContext.tsx       ← AuthProvider + useAuth
│       ├── hooks/
│       │   └── useInactivityMonitor.ts
│       ├── components/
│       │   ├── ui/
│       │   │   ├── Button.tsx       ← CVA variants
│       │   │   ├── Input.tsx
│       │   │   ├── Label.tsx
│       │   │   ├── Checkbox.tsx     ← indeterminate support
│       │   │   ├── Card.tsx         ← compound component
│       │   │   └── Modal.tsx        ← focus trap, aria-modal
│       │   ├── layout/
│       │   │   ├── AppLayout.tsx    ← skip link + sidebar + header + main
│       │   │   ├── Sidebar.tsx
│       │   │   ├── NavMenu.tsx      ← expandable menu item
│       │   │   └── ProtectedRoute.tsx
│       │   ├── session/
│       │   │   └── InactivityWarningModal.tsx
│       │   └── ErrorBoundary.tsx
│       ├── pages/
│       │   ├── LoginPage.tsx
│       │   ├── DashboardPage.tsx
│       │   ├── ElementsPage.tsx
│       │   ├── ButtonsPage.tsx
│       │   ├── CheckboxesPage.tsx
│       │   ├── TodoPage.tsx
│       │   └── NotFoundPage.tsx
│       └── __tests__/
│           ├── components/
│           ├── pages/
│           ├── hooks/
│           └── services/
│
└── e2e/
    ├── package.json
    ├── playwright.config.ts
    ├── tests/
    │   ├── auth.spec.ts
    │   ├── navigation.spec.ts
    │   ├── elements-buttons.spec.ts
    │   ├── elements-checkboxes.spec.ts
    │   ├── todo.spec.ts
    │   ├── session-timeout.spec.ts
    │   └── accessibility.spec.ts
    ├── fixtures/
    │   └── auth.fixture.ts
    └── pages/
        ├── login.page.ts
        ├── dashboard.page.ts
        └── todo.page.ts
```

---

## Implementation Phases

### Phase 1: Project Setup

1. `git init`, create `.gitignore` (Python + Node + IDE + OS), `.editorconfig`
2. Root `package.json` with `concurrently` for `dev:frontend` + `dev:backend`
3. Backend: `uv init`, install `fastapi[standard]`, `pyjwt`, `python-dotenv` + dev deps (`pytest`, `httpx`, `ruff`)
4. Frontend: `npm create vite@latest frontend -- --template react-ts`, install deps:
   - Runtime: `tailwindcss`, `@tailwindcss/vite`, `react-router-dom`, `clsx`, `tailwind-merge`, `class-variance-authority`, `lucide-react`
   - Dev: `vitest`, `@testing-library/react`, `@testing-library/jest-dom`, `@testing-library/user-event`, `jsdom`, `vitest-axe`
5. Configure `vite.config.ts`: tailwindcss plugin, `@` alias, vitest (`jsdom`, `globals: true`)
6. Create `app.css` with Tailwind v4 `@theme` OKLCH tokens (see Pattern 3)
7. Create `lib/utils.ts` with `cn()` (see Pattern 2)
8. E2E: `mkdir e2e`, install `@playwright/test` + `@axe-core/playwright`, configure `playwright.config.ts`

**Ruff config** (in `pyproject.toml`): target `py312`, line-length 88, select rules: E, W, F, I, N, UP, ASYNC, S, B, A, COM, C4, DTZ, T20, ICN, PIE, PT, RSE, RET, SLF, SIM, TID, ARG, ERA, FAST

### Phase 2: Authentication (Backend + Frontend)

**Backend:**
1. `models/user.py`: `User` dataclass (`id`, `username`, `password`, `display_name`)
2. `store/memory.py`: `InMemoryStore` singleton — hardcoded users (`testuser`/`password123`, `admin`/`admin123`), seeded todos, `active_tokens` set
3. `schemas/auth.py`: Pydantic v2 — `LoginRequest`, `UserResponse` (camelCase aliases), `LoginResponse`, `VerifyResponse`
4. `routers/auth.py`: `POST /login` (validate → JWT → 200 or 401), `GET /verify`, `POST /logout` (204)
5. `routers/health.py`: `GET /api/v1/health` → status, version, uptime
6. `dependencies.py`: `get_current_user` with `Annotated` pattern (see Pattern 4), `CurrentUserDep`
7. `main.py`: FastAPI app + CORS + security headers + logging middleware + router includes + lifespan seed
8. `middleware/security.py`: X-Content-Type-Options, X-Frame-Options, X-XSS-Protection, Referrer-Policy
9. Tests: 8 auth tests + 1 health test (see TDD for full scenario list)

**Frontend:**
1. `services/api.ts`: Typed fetch wrapper with auto-auth + 401 redirect (see Pattern 7)
2. `services/auth.service.ts`: `login()`, `verify()`, `logout()`
3. `context/AuthContext.tsx`: `AuthProvider` + `useAuth()` hook (see Pattern 6)
4. `components/layout/ProtectedRoute.tsx`: auth guard → `<Navigate to="/login" />` or `<Outlet />`
5. `pages/LoginPage.tsx`: form with `data-testid`s, error display (`role="alert"`), sign-up "Coming soon"
6. `hooks/useInactivityMonitor.ts`: activity tracking → warning → auto-logout
7. `components/session/InactivityWarningModal.tsx`: countdown, focus trap, `role="alertdialog"`
8. Unit tests: LoginPage (form + error + redirect + axe), useInactivityMonitor (timers + cleanup)

### Phase 3: Navigation & Layout

1. `App.tsx`: lazy-loaded routes in `<Suspense>` (see Pattern 8 and Component Tree)
2. `AppLayout.tsx`: skip-to-content link, sidebar + header + `<main>` + inactivity modal
3. `Sidebar.tsx`: `<nav aria-label="Main navigation">`, `NavLink` with `aria-current="page"`, expandable Elements submenu (`aria-expanded`)
4. `NavMenu.tsx`: reusable expandable menu item (keyboard: Enter/Space to toggle)
5. `DashboardPage.tsx`: `<h1>` + quick-link cards to Elements and Todos
6. `ErrorBoundary.tsx`: catch rendering errors, "Try again" button
7. `NotFoundPage.tsx`: friendly 404 + link to dashboard

### Phase 4: Elements Pages (parallel with Phase 5)

**UI Components** (CVA pattern — see Pattern 1):
- `Button.tsx`: 6 variants × 4 sizes, extends `ButtonHTMLAttributes`
- `Input.tsx`: error state, `aria-invalid`, label association
- `Label.tsx`: accessible label
- `Checkbox.tsx`: `indeterminate` via ref, `aria-describedby`, `aria-invalid`
- `Card.tsx`: compound component (Card, CardHeader, CardContent, CardFooter)
- `Modal.tsx`: `aria-modal`, focus trap, Escape closes, restore focus on close

**ButtonsPage.tsx** — 9 interactive buttons in cards:

| data-testid | Behavior |
|-------------|----------|
| `elements-button-primary` | Click → success message |
| `elements-button-secondary` | Click → success message |
| `elements-button-outline` | Click → success message |
| `elements-button-destructive` | Click → confirmation dialog |
| `elements-button-loading` | Click → 2s loading → "Done!" |
| `elements-button-disabled` | `disabled` + `aria-disabled="true"` |
| `elements-button-icon` | Icon + text button |
| `elements-button-counter` | Click → increment counter |
| `elements-button-toggle` | `aria-pressed` toggles |

All results in `aria-live="polite"` regions.

**CheckboxesPage.tsx** — 7 checkbox variants:

| data-testid | Behavior |
|-------------|----------|
| `elements-checkbox-default` | Simple toggle |
| `elements-checkbox-prechecked` | Starts checked |
| `elements-checkbox-disabled` | Not interactive |
| `elements-checkbox-disabled-checked` | Visual only |
| `elements-checkbox-select-all` + `elements-checkbox-item-{n}` | Group control, indeterminate when partial |
| `elements-checkbox-terms` | Required for form submit |
| `elements-checkbox-described` | `aria-describedby` |

Native `<input type="checkbox">` + `<label>`. Indeterminate via ref + `aria-checked="mixed"`.

**Tests**: ButtonsPage + CheckboxesPage (all interactions + axe-core)

### Phase 5: Todo Application (parallel with Phase 4)

**Backend:**
1. `models/todo.py`: `Todo` dataclass — `id` (`todo-{uuid[:8]}`), `title`, `description`, `completed`, `created_at`, `updated_at`
2. `schemas/todos.py`: `TodoCreate`, `TodoUpdate`, `TodoResponse` (camelCase aliases via `alias_generator`), `TodoListResponse`
3. `routers/todos.py`: CRUD with router-level auth dependency — GET list, POST create (201), GET single, PUT update, DELETE (204)
4. Tests: 7 cases (list, create, get, get-404, update, delete, auth-required)

**Frontend:**
1. `services/todo.service.ts`: `getTodos()`, `createTodo()`, `updateTodo()`, `deleteTodo()`
2. `pages/TodoPage.tsx`:
   - Add form: title input + description + add button (validation: title required)
   - List: `<ul role="list">` with items (`todo-item-{id}`), toggle checkbox, edit/delete buttons
   - Inline edit: click edit → input, Enter to save, Escape to cancel
   - Delete: confirmation before removal
   - `aria-live="polite"` for state change announcements
   - Focus management: after add → input, after delete → adjacent item
   - `sessionStorage` cache: show cache immediately, then fetch fresh
3. Tests: TodoPage (mock API, CRUD, empty state, axe) + todo.service (fetch assertions)

### Phase 6: Polish & Accessibility + E2E

**Accessibility audit** (every page):
- `<h1>` + correct heading hierarchy
- All interactive elements keyboard-accessible
- All `<label>`s associated, `data-testid` on every interactive element
- Color contrast ≥ 4.5:1, `aria-live` for dynamic content, `focus-visible:ring-2`
- axe-core in every page-level test

**UI polish**: skeleton loading, error boundary + inline errors, fade-in transitions, responsive sidebar (hamburger on mobile)

**E2E Tests** (Playwright):

| Spec | Scenarios |
|------|-----------|
| `auth.spec.ts` | Login valid/invalid, logout, protected redirect |
| `session-timeout.spec.ts` | Warning modal, "Continue" resets, auto-logout |
| `navigation.spec.ts` | Nav links, submenu expand/collapse, active state |
| `elements-buttons.spec.ts` | All variants, loading, disabled, counter |
| `elements-checkboxes.spec.ts` | All variants, select-all, indeterminate, terms |
| `todo.spec.ts` | Add/edit/delete/toggle, persistence on reload |
| `accessibility.spec.ts` | axe-core scan all pages, keyboard flows, focus trap |

---

## Dependency Graph

```
Phase 1 (Setup) → Phase 2 (Auth) → Phase 3 (Nav/Layout) → Phase 4 (Elements) ┐
                                                          → Phase 5 (Todos)    ├→ Phase 6 (Polish + E2E)
                                                                               ┘
```

---

## data-testid Reference

| Element | data-testid |
|---------|-------------|
| Login | `login-username-input`, `login-password-input`, `login-submit-button`, `login-signup-button`, `login-error-message` |
| Navigation | `nav-menu-dashboard`, `nav-menu-elements`, `nav-submenu-buttons`, `nav-submenu-checkboxes`, `nav-menu-todos` |
| Layout | `app-layout`, `app-header`, `app-logout-button`, `dashboard-page`, `dashboard-heading`, `elements-page` |
| Buttons | `elements-button-{primary,secondary,outline,destructive,loading,disabled,icon,counter,toggle}` |
| Checkboxes | `elements-checkbox-{default,prechecked,disabled,disabled-checked,select-all,terms,described}`, `elements-checkbox-item-{n}` |
| Todos | `todo-add-input`, `todo-add-button`, `todo-item-{id}`, `todo-toggle-{id}`, `todo-edit-button-{id}`, `todo-delete-button-{id}` |
| Session | `session-warning-modal`, `session-continue-button`, `session-logout-button` |

---

## Verification

1. `cd backend && uv run pytest -v` — all 16+ tests pass
2. `cd frontend && npm run test` — all unit tests pass, 0 axe-core violations
3. `npm run dev` from root — both servers start, :5173 loads, :8000/api/v1/health returns "ok"
4. Smoke test: login → dashboard → Elements → Buttons → Checkboxes → Todos (CRUD) → logout
5. `cd e2e && npx playwright test` — all specs pass
6. Lighthouse: Accessibility > 95 on each page
7. `cd frontend && npm run build` — gzipped < 200KB
