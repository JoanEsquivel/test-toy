# TDD - Test-Toy: Web & API Testing Practice Application

| Field          | Value                                          |
| -------------- | ---------------------------------------------- |
| Tech Lead      | @JoanMedia AI                                  |
| Team           | JoanMedia AI                                   |
| Epic/Ticket    | TBD                                            |
| Status         | Draft                                          |
| Created        | 2026-03-10                                     |
| Last Updated   | 2026-03-10                                     |

---

## Context

**Test-Toy** is a purpose-built web application designed as a target environment for practicing automated web and API testing. The application consists of a React + Tailwind CSS frontend and a FastAPI backend, intentionally architected to provide realistic, testable scenarios without the complexity of a production database.

The application serves as a self-contained testing playground where QA engineers and developers can practice writing Playwright tests against real UI components, API endpoints, and common web patterns (authentication flows, CRUD operations, session management, HTML5 element interactions). The backend returns test data from in-memory storage, simulating real API behavior.

**Background**: Testing practice environments are often either too simple (static HTML pages) or too complex (full production apps requiring infrastructure setup). Test-Toy fills the gap — a professionally structured, modern application that is easy to spin up locally but rich enough to cover a wide range of testing scenarios.

**Domain**: Developer tooling / QA automation training.

**Stakeholders**: QA engineers, SDETs, developers learning test automation, and teams evaluating Playwright as a testing framework.

---

## Problem Statement & Motivation

### Problems We're Solving

- **Lack of realistic testing targets**: Most testing tutorials use trivial examples (counter apps, static pages) that don't reflect real-world testing challenges like session management, API integration, or complex UI interactions.
  - Impact: Testers struggle to transfer skills from tutorials to production codebases.

- **High setup cost for practice environments**: Setting up a full-stack app with database, auth, and deployment just to practice testing is disproportionately expensive.
  - Impact: Hours wasted on infrastructure instead of learning testing patterns.

- **No standardized element playground**: HTML5 elements (buttons, checkboxes, forms) behave differently across frameworks. A dedicated page with interactive, accessible elements provides a consistent target for selector strategies.
  - Impact: Testers lack a controlled environment to practice element interaction and assertion patterns.

### Why Now?

- Playwright adoption is growing rapidly and teams need accessible practice environments.
- Modern frontend frameworks (React) require different testing strategies than traditional server-rendered apps.
- Accessibility-first testing (using the accessibility tree) is becoming an industry best practice.

### Impact of NOT Solving

- **Technical**: Testers rely on fragile, outdated practice apps that don't reflect modern web patterns.
- **Users**: Slower onboarding for new QA engineers; inconsistent testing skills across teams.

---

## Scope

### ✅ In Scope (V1 - MVP)

- **Login page** with hardcoded credential validation via the API
- **Sign-up button** on login page (UI only, functionality deferred)
- **Session management**: login state cached in browser (localStorage/sessionStorage), configurable inactivity timeout (default 5 min warning + 1 min auto-logout)
- **Environment variables** for session timeout configuration
- **Navigation menu** after login with expandable structure
- **Elements page** with submenu:
  - **Buttons subpage**: interactive buttons with real-like behaviors (click handlers, loading states, disabled states, confirmation actions)
  - **Checkbox subpage**: interactive checkboxes with real-like behaviors (toggle states, select all, indeterminate state, form validation)
- **Todo application page**: full CRUD (add, get, update, delete) via API, data persisted in browser session (sessionStorage)
- **FastAPI backend**: stateless REST API returning test data, in-memory storage per session, structured for future database integration
- **Accessibility**: WCAG 2.1 AA compliance, proper ARIA attributes, semantic HTML, accessible navigation
- **Test attributes**: `data-testid` on all interactive elements for Playwright automation
- **Modern design**: Tailwind CSS, responsive layout, clean UI

### ❌ Out of Scope (V1)

- Database integration (PostgreSQL, SQLite, etc.)
- User registration functionality (sign-up button is UI-only)
- Role-based access control (RBAC)
- Deployment / CI-CD pipeline
- Multi-user support / concurrent sessions on the backend
- Email verification / password recovery
- Internationalization (i18n)

### 🔮 Future Considerations (V2+)

- Sign-up flow with form validation scenarios
- Forms page (text inputs, selects, date pickers, file upload)
- Tables page (sorting, filtering, pagination)
- Drag-and-drop page
- Modal/dialog interaction page
- API error simulation page (timeouts, 500s, rate limiting)
- Database integration (SQLite for lightweight persistence)
- Docker Compose for easy setup
- Pre-built Playwright test suite as examples

---

## Technical Solution

### Architecture Overview

The application follows a decoupled frontend/backend architecture. The frontend is a React SPA that communicates with the FastAPI backend via REST API. The backend is stateless and uses in-memory data structures to simulate database behavior.

**Key Components**:

- **Frontend (React + Tailwind CSS)**: SPA with client-side routing, session management, and accessible UI components
- **Backend (FastAPI)**: REST API with mock authentication, CRUD endpoints for todos, and test data generation
- **Session Layer (Browser)**: localStorage for auth token persistence, sessionStorage for todo data cache
- **Inactivity Monitor**: Frontend service that tracks user activity and manages timeout/logout flow

**Architecture Diagram**:

```mermaid
graph LR
    A[React SPA<br>Tailwind CSS] -->|REST API<br>HTTP/JSON| B[FastAPI Backend]
    A -->|Auth Token| C[(localStorage)]
    A -->|Todo Cache| D[(sessionStorage)]
    B -->|In-Memory| E[Test Data Store]
    A -->|Inactivity Timer| F[Session Monitor]
    F -->|Timeout| G[Warning Modal]
    G -->|No Response| H[Auto Logout]
```

### Data Flow

**Login Flow**:

1. User enters credentials on login page
2. Frontend sends `POST /api/v1/auth/login` with credentials
3. Backend validates against hardcoded credentials
4. Backend returns a mock JWT token
5. Frontend stores token in localStorage
6. Frontend redirects to dashboard/menu
7. Inactivity monitor starts tracking

**Todo CRUD Flow**:

1. User navigates to Todo page
2. Frontend sends `GET /api/v1/todos` with auth token
3. Backend returns todos from in-memory store (seeded with sample data)
4. User performs CRUD action → Frontend sends corresponding API request
5. Backend updates in-memory store and returns updated data
6. Frontend caches response in sessionStorage for resilience

**Inactivity Timeout Flow**:

1. Session monitor tracks mouse, keyboard, and touch events
2. After `INACTIVITY_WARNING_MINUTES` (default: 5) of no activity → display warning modal
3. If user interacts → reset timer, dismiss modal
4. If no interaction within `INACTIVITY_LOGOUT_MINUTES` (default: 1) → clear session, redirect to login

### APIs & Endpoints

#### Authentication

| Endpoint              | Method | Description              | Request Body                          | Response                        |
| --------------------- | ------ | ------------------------ | ------------------------------------- | ------------------------------- |
| `/api/v1/auth/login`  | POST   | Authenticate user        | `{ "username": "", "password": "" }`  | `{ "token": "", "user": {} }`   |
| `/api/v1/auth/verify` | GET    | Verify token is valid    | —                                     | `{ "valid": true, "user": {} }` |
| `/api/v1/auth/logout` | POST   | Invalidate token         | —                                     | `204 No Content`                |

#### Todos

| Endpoint               | Method | Description       | Request Body                              | Response              |
| ---------------------- | ------ | ----------------- | ----------------------------------------- | --------------------- |
| `/api/v1/todos`        | GET    | List all todos    | —                                         | `{ "todos": [] }`     |
| `/api/v1/todos`        | POST   | Create a todo     | `{ "title": "", "description": "" }`      | `{ "todo": {} }`      |
| `/api/v1/todos/{id}`   | GET    | Get todo by ID    | —                                         | `{ "todo": {} }`      |
| `/api/v1/todos/{id}`   | PUT    | Update a todo     | `{ "title": "", "completed": false }`     | `{ "todo": {} }`      |
| `/api/v1/todos/{id}`   | DELETE | Delete a todo     | —                                         | `204 No Content`      |

#### Health

| Endpoint       | Method | Description         | Response                          |
| -------------- | ------ | ------------------- | --------------------------------- |
| `/api/v1/health` | GET  | Health check        | `{ "status": "ok", "version": "" }` |

**Example Request/Response**:

```json
// POST /api/v1/auth/login
{
  "username": "testuser",
  "password": "password123"
}

// Response 200 OK
{
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "usr-001",
    "username": "testuser",
    "displayName": "Test User"
  }
}
```

```json
// POST /api/v1/todos
{
  "title": "Write Playwright tests",
  "description": "Cover login flow and todo CRUD"
}

// Response 201 Created
{
  "todo": {
    "id": "todo-550e8400",
    "title": "Write Playwright tests",
    "description": "Cover login flow and todo CRUD",
    "completed": false,
    "createdAt": "2026-03-10T10:00:00Z",
    "updatedAt": "2026-03-10T10:00:00Z"
  }
}
```

### Hardcoded Test Credentials

The backend accepts the following credentials for authentication:

| Username   | Password      | Display Name | Notes          |
| ---------- | ------------- | ------------ | -------------- |
| `testuser` | `password123` | Test User    | Primary user   |
| `admin`    | `admin123`    | Admin User   | Secondary user |

### Frontend Page Structure

```
/login                    → Login page
/dashboard                → Main menu / landing page after login
/elements                 → Elements page (with submenu)
/elements/buttons         → Buttons subpage
/elements/checkboxes      → Checkboxes subpage
/todos                    → Todo application
```

### Environment Variables

**Frontend (.env)**:

| Variable                        | Default | Description                                    |
| ------------------------------- | ------- | ---------------------------------------------- |
| `VITE_API_BASE_URL`             | `http://localhost:8000` | Backend API base URL              |
| `VITE_INACTIVITY_WARNING_MS`    | `300000` (5 min) | Time before warning modal appears       |
| `VITE_INACTIVITY_LOGOUT_MS`    | `60000` (1 min) | Time after warning before auto-logout    |

**Backend (.env)**:

| Variable          | Default       | Description                         |
| ----------------- | ------------- | ----------------------------------- |
| `CORS_ORIGINS`    | `http://localhost:5173` | Allowed CORS origins        |
| `JWT_SECRET`      | `test-secret-key` | Secret for mock JWT signing     |
| `TOKEN_EXPIRY_MIN`| `30`          | Token expiration in minutes         |

### Accessibility Architecture

All interactive elements follow WCAG 2.1 AA guidelines:

- **Semantic HTML**: Use `<button>`, `<nav>`, `<main>`, `<form>`, `<label>`, `<input>` correctly
- **ARIA attributes**: `aria-label`, `aria-describedby`, `aria-checked`, `aria-expanded`, `aria-live` for dynamic content
- **Keyboard navigation**: All interactive elements focusable via Tab, actionable via Enter/Space
- **Focus management**: Visible focus indicators, logical tab order, focus trap in modals
- **Screen reader support**: Announce state changes, error messages, and navigation context
- **Color contrast**: Minimum 4.5:1 ratio for text, 3:1 for large text and UI components
- **`data-testid` attributes**: Applied to all interactive elements for Playwright selectors, without replacing accessibility semantics

**Naming convention for `data-testid`**:

```
page-component-variant

Examples:
  login-username-input
  login-password-input
  login-submit-button
  login-signup-button
  nav-menu-elements
  nav-submenu-buttons
  nav-submenu-checkboxes
  elements-button-primary
  elements-button-loading
  elements-checkbox-default
  elements-checkbox-select-all
  todo-add-input
  todo-item-{id}
  todo-delete-button-{id}
  todo-edit-button-{id}
  session-warning-modal
  session-continue-button
  session-logout-button
```

---

## Risks

| Risk | Impact | Probability | Mitigation |
|------|--------|-------------|------------|
| In-memory data loss on backend restart | Medium | High | Document this as expected behavior; frontend caches todos in sessionStorage as backup; seed sample data on startup |
| Session timeout UX confusion | Medium | Medium | Clear visual countdown in warning modal; configurable via env vars; thorough Playwright tests for the flow |
| Scope creep from adding too many element types early | Medium | High | Strict V1 scope (buttons + checkboxes only); architecture supports easy addition of new pages without refactoring |
| Accessibility implementation gaps | Medium | Medium | Use axe-core for automated a11y audits; manual screen reader testing; follow WCAG 2.1 AA checklist |
| CORS issues between frontend and backend in development | Low | Medium | Configure CORS middleware in FastAPI from day one; document setup in README |
| Frontend state desync with backend | Medium | Medium | Use sessionStorage as cache layer; implement optimistic updates with rollback; clear error messaging |

---

## Implementation Plan

| Phase | Task | Description | Status | Estimate |
|-------|------|-------------|--------|----------|
| **Phase 1 - Project Setup** | Initialize frontend | Vite + React + TypeScript + Tailwind CSS v4 setup | TODO | 0.5d |
| | Initialize backend | FastAPI project structure with routers, schemas, and CORS | TODO | 0.5d |
| | Environment config | `.env` files with configurable variables for both FE and BE | TODO | 0.5d |
| **Phase 2 - Authentication** | Login API | `POST /auth/login`, `GET /auth/verify`, `POST /auth/logout` with hardcoded credentials | TODO | 1d |
| | Login page | Form with username/password, validation, error states, sign-up button (UI only) | TODO | 1d |
| | Session management | Token storage in localStorage, auth context, protected routes | TODO | 1d |
| | Inactivity monitor | Activity tracking, warning modal, auto-logout with configurable timers | TODO | 1d |
| **Phase 3 - Navigation & Layout** | App layout | Sidebar/top nav menu, responsive layout, route structure | TODO | 1d |
| | Navigation menu | Expandable menu items with active states, submenu for Elements | TODO | 0.5d |
| **Phase 4 - Elements Pages** | Buttons page | Primary, secondary, outline, loading, disabled, icon buttons with interactive behaviors | TODO | 1d |
| | Checkboxes page | Default, toggle, select all, indeterminate, disabled, form validation checkboxes | TODO | 1d |
| **Phase 5 - Todo Application** | Todo API | CRUD endpoints with in-memory store, seeded sample data | TODO | 1d |
| | Todo page | List view, add form, edit inline, delete with confirmation, mark complete | TODO | 1.5d |
| | Session persistence | Sync todo data with sessionStorage, handle cache invalidation | TODO | 0.5d |
| **Phase 6 - Polish & Accessibility** | Accessibility audit | axe-core integration, keyboard nav testing, screen reader testing | TODO | 1d |
| | `data-testid` pass | Ensure all interactive elements have consistent test IDs | TODO | 0.5d |
| | UI polish | Responsive design, transitions, loading states, error states | TODO | 1d |

**Total Estimate**: ~14 days (approximately 3 weeks)

**Dependencies**:

- Phase 2 depends on Phase 1 (project setup)
- Phase 3 depends on Phase 2 (auth required for protected routes)
- Phases 4 and 5 can run in parallel after Phase 3
- Phase 6 runs after Phases 4 and 5

---

## Testing Strategy

| Test Type | Scope | Coverage Target | Approach |
|-----------|-------|-----------------|----------|
| **Unit Tests** | React components, utility functions | > 80% | Vitest + React Testing Library |
| **API Tests** | FastAPI endpoints | 100% of endpoints | pytest + httpx |
| **E2E Tests** | Full user flows | All critical paths | Playwright |
| **Accessibility Tests** | All pages | WCAG 2.1 AA | axe-core + manual review |

### Test Scenarios

**API Tests (pytest)**:

- ✅ `POST /auth/login` with valid credentials → 200 + token
- ✅ `POST /auth/login` with invalid credentials → 401
- ✅ `GET /auth/verify` with valid token → 200
- ✅ `GET /auth/verify` with expired/invalid token → 401
- ✅ `GET /todos` → returns list of todos
- ✅ `POST /todos` with valid body → 201
- ✅ `PUT /todos/{id}` → updates todo
- ✅ `DELETE /todos/{id}` → 204
- ✅ `GET /todos/{invalid-id}` → 404
- ✅ All protected endpoints without token → 401

**E2E Tests (Playwright)**:

- ✅ Login with valid credentials → redirected to dashboard
- ✅ Login with invalid credentials → error message displayed
- ✅ Session timeout → warning modal appears → auto-logout after timeout
- ✅ Session timeout → user clicks "Continue" → session extended
- ✅ Navigate to Elements > Buttons → all buttons render and are interactive
- ✅ Navigate to Elements > Checkboxes → all checkboxes toggle correctly
- ✅ Todo: add new item → appears in list
- ✅ Todo: edit item → changes persisted
- ✅ Todo: delete item → removed from list
- ✅ Todo: mark complete → visual state changes
- ✅ Logout → redirected to login, token cleared
- ✅ Navigate to protected page without auth → redirected to login

**Accessibility Tests**:

- ✅ All pages pass axe-core scan (no critical/serious violations)
- ✅ Full keyboard navigation (Tab, Enter, Space, Escape)
- ✅ Focus management in modals (focus trap, restore focus on close)
- ✅ All form inputs have associated labels
- ✅ Color contrast meets 4.5:1 minimum

---

## Security Considerations

### Authentication

- **Method**: Mock JWT tokens (HS256 signed) for simulating real auth flow
- **Token storage**: localStorage (acceptable for test/practice app; document the trade-off vs. httpOnly cookies for real apps)
- **Token validation**: Backend verifies signature and expiry on every protected request
- **Hardcoded credentials**: Stored in backend config, never exposed via API

### Data Protection

- **No real user data**: Application uses only test/mock data
- **No PII collected**: No real emails, names, or sensitive information
- **Secrets**: JWT secret stored in environment variables, not committed to repository
- **CORS**: Strictly configured to allow only the frontend origin

### Best Practices Implemented (for testing realism)

- ✅ Input validation on all API endpoints (Pydantic schemas)
- ✅ Proper HTTP status codes (401, 403, 404, 422)
- ✅ Rate limiting headers (simulated, for testing purposes)
- ✅ CSRF-safe architecture (token-based auth, no cookies for state)
- ✅ Security headers (X-Content-Type-Options, X-Frame-Options via middleware)

> **Note**: Since this is a testing practice application, security measures are implemented to provide realistic testing scenarios, not to protect actual sensitive data.

---

## Monitoring & Observability

Since this is a local development/testing tool, monitoring is lightweight but structured for realism:

### Metrics to Track

| Metric | Type | Purpose |
|--------|------|---------|
| `api.request.count` | Counter | Track API usage patterns |
| `api.request.duration_ms` | Histogram | Identify slow endpoints |
| `api.error.count` | Counter | Track error rates |
| `auth.login.success` | Counter | Track login attempts |
| `auth.login.failure` | Counter | Detect invalid credential patterns |

### Structured Logging

**Backend (FastAPI)**:

```json
{
  "level": "info",
  "timestamp": "2026-03-10T10:00:00Z",
  "message": "Request processed",
  "context": {
    "method": "POST",
    "path": "/api/v1/todos",
    "status": 201,
    "duration_ms": 12,
    "user_id": "usr-001"
  }
}
```

**Frontend (Console)**:

- API call durations and status codes logged in development mode
- Session monitor events (activity detected, warning triggered, logout)

### Health Check

- `GET /api/v1/health` returns service status, version, and uptime
- Can be used by Playwright tests to verify backend is running before test suite starts

---

## Rollback Plan

### Development Environment

Since this is a local development application:

- **Git-based rollback**: Revert to previous commit if a change breaks functionality
- **Frontend**: Vite hot-reload allows instant feedback; broken builds caught immediately
- **Backend**: FastAPI auto-reload catches errors on save

### Feature Addition Strategy

- New element pages are added as independent routes — no risk to existing pages
- New API endpoints are added in separate routers — isolated from existing endpoints
- Configuration changes use environment variables with sensible defaults — app always starts with defaults

---

## Performance Requirements

| Metric | Requirement | Measurement Method |
|--------|-------------|-------------------|
| Frontend initial load (LCP) | < 2.0s | Lighthouse |
| Frontend interaction delay (INP) | < 200ms | Lighthouse |
| API response time (p95) | < 100ms | Backend logging |
| API response time (p99) | < 200ms | Backend logging |
| Time to Interactive (TTI) | < 3.0s | Lighthouse |
| Lighthouse Performance score | > 90 | Lighthouse |
| Lighthouse Accessibility score | > 95 | Lighthouse |
| Bundle size (gzipped) | < 200KB | Vite build output |

> **Note**: Since the backend uses in-memory storage with no database or external calls, API response times should be well within these targets.

---

## Success Metrics

| Metric | Target | Measurement |
|--------|--------|-------------|
| All Playwright E2E tests pass | 100% pass rate | Playwright test runner |
| Accessibility score | > 95 (Lighthouse) | Lighthouse audit |
| API test coverage | 100% of endpoints | pytest coverage |
| Frontend component test coverage | > 80% | Vitest coverage |
| Zero critical axe-core violations | 0 critical/serious | axe-core scan |
| All interactive elements have `data-testid` | 100% coverage | Manual + automated check |
| Backend starts in < 2 seconds | < 2s cold start | Manual timing |
| All pages keyboard-navigable | Full Tab/Enter/Space/Escape support | Manual QA |

---

## Glossary

| Term | Description |
|------|-------------|
| **SPA** | Single Page Application — a web app that loads a single HTML page and dynamically updates content via JavaScript |
| **JWT** | JSON Web Token — a compact, URL-safe token format used for stateless authentication |
| **CRUD** | Create, Read, Update, Delete — the four basic operations on data |
| **WCAG** | Web Content Accessibility Guidelines — international standards for web accessibility |
| **ARIA** | Accessible Rich Internet Applications — HTML attributes that enhance accessibility for assistive technologies |
| **`data-testid`** | Custom HTML attribute used as a stable selector for automated test frameworks like Playwright |
| **Inactivity timeout** | A security mechanism that logs out users after a period of no interaction |
| **In-memory store** | Data storage that lives in application memory (RAM), lost on restart — used here to simulate a database |
| **sessionStorage** | Browser storage API that persists data for the duration of a browser tab session |
| **localStorage** | Browser storage API that persists data across sessions until explicitly cleared |
| **Playwright** | A modern end-to-end testing framework by Microsoft that supports Chromium, Firefox, and WebKit |
| **axe-core** | An accessibility testing engine that checks web pages against WCAG rules |
| **Lighthouse** | Google's automated tool for auditing web page quality (performance, accessibility, SEO) |
| **FastAPI** | A modern, high-performance Python web framework for building APIs |
| **Vite** | A fast frontend build tool for modern web projects |
| **Tailwind CSS** | A utility-first CSS framework for rapid UI development |
| **LCP** | Largest Contentful Paint — a Core Web Vital measuring loading performance |
| **INP** | Interaction to Next Paint — a Core Web Vital measuring responsiveness |
| **TTI** | Time to Interactive — measures when a page becomes fully interactive |

---

## Open Questions

| # | Question | Context | Status |
|---|----------|---------|--------|
| 1 | Sign-up button functionality — what should the sign-up flow include? | UI button exists in V1, functionality deferred | 🔴 Open |
| 2 | Should the todo API support filtering/sorting? | Useful for testing query parameters | 🔴 Open |
| 3 | Should the Elements pages include form input examples (text, select, radio)? | Natural next addition after buttons/checkboxes | 🔴 Open |
| 4 | Should Playwright example tests be included in the repo? | Could serve as documentation and onboarding for the app | 🔴 Open |
| 5 | Docker Compose setup for easy onboarding? | Single command to start both FE and BE | 🔴 Open |

---

## Validation Checklist

### Mandatory Sections

- [x] **Header & Metadata**: Tech Lead, Team present
- [x] **Context**: Background and domain described
- [x] **Problem Statement**: 3 specific problems with impact
- [x] **Scope**: Clear in-scope (10+) and out-of-scope (7) items
- [x] **Technical Solution**: Architecture diagram, API endpoints, data flow
- [x] **Risks**: 6 risks with impact/probability/mitigation
- [x] **Implementation Plan**: 6 phases with task breakdown and estimates

### Critical Sections

- [x] **Security Considerations**: Auth method, data protection, best practices
- [x] **Testing Strategy**: 4 test types with scenarios
- [x] **Monitoring & Observability**: Metrics, logging, health check
- [x] **Rollback Plan**: Git-based rollback, feature isolation strategy

### Suggested Sections

- [x] **Performance Requirements**: Lighthouse targets, API response times
- [x] **Success Metrics**: 8 measurable targets
- [x] **Glossary**: 19 domain terms defined
- [x] **Open Questions**: 5 pending decisions tracked
