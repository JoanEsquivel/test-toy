# E2E Browser Automation Tool Benchmark Report

**Date**: March 11, 2026
**Benchmark**: 3 pages x 2 modes = 6 evaluations
**App**: React SPA (Vite) + FastAPI backend with JWT auth

---

## TL;DR

| | playwright-cli | playwright-mcp |
|---|---|---|
| **Best for** | Batching complex flows via `run-code` | Form-heavy pages, reliable sessions |
| **Biggest strength** | Auto-snapshots (free observation) | `fill_form` batching, incremental diffs |
| **Biggest weakness** | Daemon instability between calls | Requires explicit snapshot after every action |
| **Verdict** | Higher ceiling, lower floor | More predictable, slightly more verbose |

**Pick playwright-mcp** if you need reliability and predictable cost.
**Pick playwright-cli** if you can tolerate session instability and leverage `run-code` for atomic operations.

---

## What We Tested

| Page | URL | Key Interactions |
|------|-----|-----------------|
| Login | `/login` | Fill credentials, submit form |
| Buttons | `/elements/buttons` | Click primary, counter, toggle |
| Checkboxes | `/elements/checkboxes` | Check, uncheck, select all |

Each page was evaluated with both tools using the same protocol: navigate, observe, interact, generate a Playwright test file, report metrics.

---

## Results at a Glance

### Effective Calls (what it *should* cost)

These are the calls that directly contribute to the evaluation — no retries, no recovery.

| Page | playwright-cli | playwright-mcp | Winner |
|------|---------------|----------------|--------|
| Login | **4** | 12 | CLI |
| Buttons | **7** | 15 | CLI |
| Checkboxes | **12** | 20 | CLI |

**CLI wins on paper** because auto-snapshots count as +0 observation and `run-code` batches multiple actions into 1 call.

### Actual Calls (what it *really* cost)

Including retries from session drops, stale refs, and auth issues.

| Page | playwright-cli | playwright-mcp | Winner |
|------|---------------|----------------|--------|
| Login | 19 | **12** | MCP |
| Buttons | **11** | 15 | CLI |
| Checkboxes | 31 | **20** | MCP |

**MCP wins in practice** — CLI's daemon instability caused 15-19 retries per run, erasing its theoretical advantage.

### Test Output Quality

| Page | CLI (tests / lines) | MCP (tests / lines) |
|------|-------------------|-------------------|
| Login | 4 / 62 | 5 / 65 |
| Buttons | 6 / 83 | 9 / 111 |
| Checkboxes | 7 / 112 | 11 / 132 |

MCP consistently generated more comprehensive tests. Both produced valid, runnable Playwright specs.

---

## Tool Comparison

### playwright-cli

#### Advantages
- **Auto-snapshots are free.** Every command returns a snapshot automatically — no extra observation calls needed. This is the single biggest efficiency win when it works.
- **`run-code` is extremely powerful.** Batches fill + click + wait into a single atomic call, avoiding stale ref windows entirely. Collapsed 3 button clicks into 1 call on the buttons page.
- **`check`/`uncheck` are idempotent.** Clean, purpose-built commands for checkbox interactions that generate correct Playwright code (`getByTestId(...).check()`).
- **Auto-generated code hints.** CLI output includes `// Generated` comments with Playwright API calls, reducing manual locator work.

#### Disadvantages
- **Daemon session instability is severe.** The CLI daemon drops connections between Bash tool calls (each spawns a new shell), causing EADDRINUSE socket conflicts. Required `kill-all` + re-open cycles — this alone accounted for 60-80% of retry overhead.
- **No "wait for idle" mechanism.** Auto-snapshots during React's loading state capture "Loading..." text with no usable refs. There's no built-in way to wait for the app to settle, forcing `run-code` with `waitForSelector` as a workaround.
- **`localstorage-set` races with auth guards.** On SPAs that validate tokens asynchronously, the set command runs too late — the router redirects to `/login` before the token is persisted. The checkboxes agent gave up and used UI login instead.
- **`run-code` bypasses the ref model.** While powerful, using `run-code` effectively turns the CLI into a raw Playwright API wrapper, negating the simplicity of ref-based interactions.

### playwright-mcp

#### Advantages
- **Reliable sessions.** MCP maintained stable browser connections across all evaluations. No socket conflicts, no daemon restarts, no session drops.
- **`fill_form` batches multiple fields.** Fills username + password in 1 call (vs CLI's 2 separate `fill` calls). Clear win on form-heavy pages.
- **Incremental snapshot diffs.** After interactions, MCP returns only `<changed>` elements (3-5 lines) instead of the full tree (80+ lines). Significant token savings for post-action verification.
- **`browser_evaluate` is versatile.** Direct JS execution for auth injection, state manipulation, and debugging — no separate commands needed.

#### Disadvantages
- **Explicit snapshots required after every action.** MCP doesn't auto-return page state, so you must call `browser_snapshot` after each navigation and interaction. This adds 1-3 extra calls per evaluation compared to CLI.
- **No built-in checkbox commands.** Must use `browser_click` to toggle checkboxes — not idempotent, can't express "ensure checked" semantics like CLI's `check`/`uncheck`.
- **Snapshot refs still go stale.** While less frequent than CLI (no session drops), refs become invalid after navigation, form submissions, and SPA re-renders. Recovery requires snapshot + retry.
- **Higher baseline call count.** Even in ideal conditions, MCP needs ~50% more calls than CLI due to mandatory explicit snapshots.

---

## Systemic Issues (Both Tools)

These issues affected both tools and should be addressed regardless of which one you choose.

### 1. Auth Token Injection is Fragile
**Problem**: The SPA validates JWT tokens asynchronously on route change. `localStorage.setItem('token', ...)` runs, but the auth guard fires before the token is read, redirecting to `/login`.

**Impact**: 2-5 extra calls per protected page evaluation (both modes).

**Recommendation**: Use an atomic auth pattern:
```javascript
// In run-code (CLI) or browser_evaluate (MCP):
await fetch('/api/v1/auth/login', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({username:'testuser',password:'password123'}) })
  .then(r => r.json())
  .then(d => localStorage.setItem('token', d.token));
window.location.href = '/target-page';  // navigate AFTER token is set
```

### 2. React Async Hydration Breaks Refs
**Problem**: On initial load, React renders a "Loading..." state via Suspense. Snapshots taken during this phase contain no interactive elements. Refs extracted from the loading state are immediately stale.

**Impact**: 1-3 extra calls per page (snapshot during loading + re-snapshot after hydration).

**Recommendation**: Always wait for the app to settle before extracting refs:
- CLI: `playwright-cli run-code "await page.waitForSelector('[data-testid]')"`
- MCP: `browser_wait_for({ text: "<page-specific content>" })` or `browser_wait_for({ textGone: "Loading..." })`

### 3. Phantom Navigation on Protected Routes
**Problem**: On the buttons page, both tools observed unexpected navigation from `/elements/buttons` to `/elements/checkboxes` after lazy-loaded content appeared. Likely a React Suspense race condition with nested lazy routes.

**Impact**: 2-4 extra calls per affected page.

**Recommendation**: Investigate the frontend routing code for race conditions in nested `React.lazy()` + `Suspense` boundaries.

---

## Decision Matrix

Use this to pick the right tool for your situation:

| Scenario | Recommended Tool | Why |
|----------|-----------------|-----|
| CI/CD pipeline (must be reliable) | **playwright-mcp** | Session stability matters more than call count in automated runs |
| Form-heavy pages (login, registration) | **playwright-mcp** | `fill_form` batching saves calls; reliable sessions avoid auth retries |
| Checkbox/toggle-heavy pages | **playwright-cli** | `check`/`uncheck` are idempotent and purpose-built |
| Complex multi-step flows | **playwright-cli** | `run-code` batches entire flows atomically |
| Token budget is critical | **playwright-cli** | Auto-snapshots save 1-3 observation calls per page (when sessions are stable) |
| First time using / exploring | **playwright-mcp** | More predictable behavior, easier to reason about |

---

## Raw Numbers

### Full Call Breakdown

| Metric | CLI Login | MCP Login | CLI Buttons | MCP Buttons | CLI Checkboxes | MCP Checkboxes |
|--------|-----------|-----------|-------------|-------------|----------------|----------------|
| Phase A (auth) | 0 | 0 | 2 | 2 | 5 | 2 |
| Navigation | 1 | 1 | 1 | 5 | 2 | 7 |
| Observation | 1 | 4 | 2 | 4 | 1 | 3 |
| Interaction | 1 | 4 | 3 | 5 | 3 | 6 |
| File I/O | 1 | 2 | 1 | 1 | 1 | 1 |
| Retries | 15 | 0 | 4 | 0 | 19 | 0 |
| **Effective** | **4** | **12** | **7** | **15** | **12** | **20** |
| **Actual** | **19** | **12** | **11** | **15** | **31** | **20** |

### Totals Across All 3 Pages

| | playwright-cli | playwright-mcp |
|---|---|---|
| Effective calls | **23** | 47 |
| Retries | 38 | 0 |
| **Actual calls** | **61** | **47** |
| Tests generated | 17 | 25 |
| Lines of code | 257 | 308 |

---

## Next Steps

1. **Fix CLI daemon stability** — Investigate EADDRINUSE socket conflicts between Bash calls. If resolved, CLI would win on both effective AND actual calls.
2. **Implement atomic auth pattern** — Replace 2-step localStorage injection with single `evaluate`/`run-code` call that fetches JWT + sets token + navigates in one shot.
3. **Add app-ready wait to protocol** — Mandate waiting for Suspense/hydration to complete before extracting refs.
4. **Investigate phantom navigation** — Debug the React routing race condition on `/elements/buttons`.
5. **Re-run benchmark** after fixes to get clean comparison numbers.
