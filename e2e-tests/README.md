# E2E Browser Automation Tool Benchmark Report

**Date**: March 11, 2026
**Benchmark**: 3 pages x 3 modes = 9 evaluations
**App**: React SPA (Vite) + FastAPI backend with JWT auth

---

## TL;DR

| | playwright-cli | playwright-mcp | vibium |
|---|---|---|---|
| **Best for** | Batching complex flows via `run-code` | Form-heavy pages, reliable sessions | General-purpose, balanced efficiency |
| **Biggest strength** | Auto-snapshots (free observation) | `fill_form` batching, incremental diffs | Stable daemon + `diff map` + idempotent `check`/`uncheck` |
| **Biggest weakness** | Daemon instability between calls | Requires explicit snapshot after every action | No auto-snapshots, no form batching |
| **Effective calls** | 23 (lowest theoretical) | 47 (highest) | **24** (close to CLI's floor) |
| **Actual calls** | 61 (highest — retries) | 47 (no retries) | **25** (lowest — near-zero retries) |
| **Verdict** | Highest ceiling, lowest floor | Predictable but verbose | **Best overall: efficient AND reliable** |

**Pick vibium** if you want the best balance of efficiency and reliability.
**Pick playwright-mcp** if you need `fill_form` batching on form-heavy pages.
**Pick playwright-cli** if you can tolerate session instability and need `run-code` for atomic multi-step flows.

---

## What We Tested

| Page | URL | Key Interactions |
|------|-----|-----------------|
| Login | `/login` | Fill credentials, submit form |
| Buttons | `/elements/buttons` | Click primary, counter, toggle |
| Checkboxes | `/elements/checkboxes` | Check, uncheck, select all |

Each page was evaluated with all 3 tools using the same 2-phase protocol: Phase A (auth setup, counted separately) + Phase B (navigate, observe, interact, generate test file, report metrics).

### Execution Model

Each tool was run in its **natural execution model** — the way you'd actually use it in production.

| | playwright-cli | playwright-mcp | vibium |
|---|---|---|---|
| **Execution** | 3 agents in parallel | 3 agents in parallel | 3 agents **sequentially** |
| **Browser isolation** | Each agent spawns its own browser | Each agent spawns its own browser | Shared daemon — one browser at a time |
| **Resource contention** | 3 browsers + 3 backend connections | 3 browsers + 3 backend connections | 1 browser + 1 backend connection |

**Why they ran differently:**
- **CLI and MCP** can each spawn isolated browser instances, so concurrent execution is their natural operating mode. However, this means 3 browsers running simultaneously, 3 backend connections, and — in CLI's case — 3 agents competing for daemon ports, which directly caused EADDRINUSE socket conflicts and 38 retries.
- **Vibium** uses a shared daemon (single browser process), so sequential execution is its natural operating mode. One agent runs at a time with no resource contention.

**This is not a benchmark flaw — it's a real architectural difference:**
- CLI's daemon instability under concurrent load is a **real production characteristic**, not a test artifact. If you run CLI agents in parallel (which is its natural use), you will hit these socket conflicts.
- Vibium's sequential model means **lower throughput** (evaluations take 3x longer wall-clock time) but **higher reliability** per evaluation.
- MCP ran concurrently with **zero retries**, proving that concurrent execution doesn't inherently cause instability — CLI's daemon architecture does.
- **Effective call counts are unaffected** by execution model — they measure protocol cost, not runtime stability. Vibium's 24 vs MCP's 47 is a real efficiency gap regardless of how they ran.

---

## Results at a Glance

### Effective Calls (what it *should* cost)

These are the calls that directly contribute to the evaluation — no retries, no recovery.

| Page | playwright-cli | playwright-mcp | vibium | Winner |
|------|---------------|----------------|--------|--------|
| Login | **4** | 12 | 7 | CLI |
| Buttons | **7** | 15 | **7** | CLI / Vibium (tie) |
| Checkboxes | 12 | 20 | **10** | Vibium |
| **Total** | **23** | **47** | **24** | CLI (by 1) |

CLI and Vibium are nearly tied on effective calls. CLI wins on login (auto-snapshots = +0), Vibium wins on checkboxes (idempotent `check`/`uncheck` + efficient `diff map`). MCP is consistently the most verbose due to mandatory explicit snapshots.

### Actual Calls (what it *really* cost)

Including retries from session drops, stale refs, and auth issues.

| Page | playwright-cli | playwright-mcp | vibium | Winner |
|------|---------------|----------------|--------|--------|
| Login | 19 | 12 | **7** | **Vibium** |
| Buttons | 11 | 15 | **7** | **Vibium** |
| Checkboxes | 31 | 20 | **11** | **Vibium** |
| **Total** | **61** | **47** | **25** | **Vibium** |

**Vibium wins decisively in practice.** CLI's daemon instability caused 38 retries across 3 pages. MCP had 0 retries but higher baseline. Vibium achieved near-CLI efficiency with near-zero retries (1 total, from a CSS selector guess on checkboxes).

### Test Output Quality

| Page | CLI (tests / lines) | MCP (tests / lines) | Vibium (tests / lines) |
|------|-------------------|-------------------|----------------------|
| Login | 4 / 62 | 5 / 65 | 3 / 41 |
| Buttons | 6 / 83 | 9 / 111 | 5 / 60 |
| Checkboxes | 7 / 112 | 11 / 132 | 10 / 127 |
| **Total** | **17 / 257** | **25 / 308** | **18 / 228** |

MCP generated the most comprehensive tests. Vibium and CLI produced comparable test counts. All three generated valid, runnable Playwright specs.

---

## Tool Comparison

### playwright-cli

#### Advantages
- **Auto-snapshots are free.** Every command returns a snapshot automatically — no extra observation calls needed. This is the single biggest efficiency win when it works.
- **`run-code` is extremely powerful.** Batches fill + click + wait into a single atomic call, avoiding stale ref windows entirely. Collapsed 3 button clicks into 1 call on the buttons page.
- **`check`/`uncheck` are idempotent.** Clean, purpose-built commands for checkbox interactions that generate correct Playwright code.
- **Auto-generated code hints.** CLI output includes `// Generated` comments with Playwright API calls, reducing manual locator work.

#### Disadvantages
- **Daemon session instability is severe.** The CLI daemon drops connections between Bash tool calls (each spawns a new shell), causing EADDRINUSE socket conflicts. Required `kill-all` + re-open cycles — this alone accounted for 60-80% of retry overhead (38 retries across 3 pages).
- **No "wait for idle" mechanism.** Auto-snapshots during React's loading state capture "Loading..." text with no usable refs.
- **`localstorage-set` races with auth guards.** On SPAs that validate tokens asynchronously, the set command runs too late. The checkboxes agent gave up and used UI login instead.
- **`run-code` bypasses the ref model.** While powerful, it effectively turns the CLI into a raw Playwright API wrapper, negating the simplicity of ref-based interactions.

### playwright-mcp

#### Advantages
- **Reliable sessions.** MCP maintained stable browser connections across all evaluations. No socket conflicts, no daemon restarts, no session drops.
- **`fill_form` batches multiple fields.** Fills username + password in 1 call (vs 2 separate `fill` calls). Clear win on form-heavy pages.
- **Incremental snapshot diffs.** After interactions, MCP returns only `<changed>` elements (3-5 lines) instead of the full tree (80+ lines). Significant token savings for post-action verification.
- **`browser_evaluate` is versatile.** Direct JS execution for auth injection, state manipulation, and debugging.

#### Disadvantages
- **Explicit snapshots required after every action.** Must call `browser_snapshot` after each navigation and interaction. Adds 1-3 extra calls per evaluation compared to CLI/Vibium.
- **No built-in checkbox commands.** Must use `browser_click` to toggle checkboxes — not idempotent, can't express "ensure checked" semantics.
- **Snapshot refs still go stale.** Refs become invalid after navigation, form submissions, and SPA re-renders.
- **Highest baseline call count.** Even in ideal conditions, MCP needs ~50-100% more calls than CLI/Vibium.

### vibium

#### Advantages
- **Stable daemon sessions.** The vibium daemon maintained browser connections reliably across all evaluations. Zero session drops, zero socket conflicts — solving CLI's biggest problem.
- **`diff map` is highly token-efficient.** Returns only changed elements after interactions (e.g., `Count: 0 → Count: 1`, `OFF → ON`), rather than full page state. Clear advantage over both CLI and MCP for post-action verification.
- **`check`/`uncheck` are idempotent.** Same advantage as CLI — purpose-built checkbox commands that express intent ("ensure checked") rather than toggling state.
- **`@ref` stability was excellent.** Refs remained valid across consecutive interactions with no DOM re-renders, resulting in only 1 retry across all 3 evaluations.
- **Semantic `find` commands.** `find --text`, `find --label`, `find --testid` enable element lookup without mapping the entire page — useful on large pages where full `map` would be noisy.
- **Lowest actual call count.** 25 total actual calls across all pages — 47% less than MCP, 59% less than CLI.

#### Disadvantages
- **No auto-snapshots.** Like MCP, requires explicit `map` after every navigation and interaction. Adds +1 observation per step compared to CLI's free auto-snapshots.
- **No form batching.** `fill` is per-field (2 calls for username + password vs MCP's 1 `fill_form` call). Slight disadvantage on form-heavy pages.
- **`diff map` doesn't track attribute changes.** After checking checkboxes, `diff map` reported "No changes detected" because it tracks element structure, not attribute state (checked/unchecked). Required fallback to `vibium eval` or `vibium is-checked` for verification.
- **CSS selector guessing risk.** When `@ref` values don't clearly identify elements (e.g., "Select All" checkbox), agents may guess CSS selectors. If the guess is wrong, it costs a retry + eval round-trip to discover the correct selector.

---

## Systemic Issues (All Tools)

These issues affected multiple tools and should be addressed regardless of which one you choose.

### 1. Auth Token Injection is Fragile
**Problem**: The SPA validates JWT tokens asynchronously on route change. `localStorage.setItem('token', ...)` runs, but the auth guard fires before the token is read, redirecting to `/login`.

**Impact**: 2-5 extra calls per protected page (CLI and MCP). Vibium was less affected (0 extra calls) due to stable daemon maintaining state between commands.

**Recommendation**: Use an atomic auth pattern:
```javascript
// In run-code (CLI), browser_evaluate (MCP), or vibium eval:
await fetch('/api/v1/auth/login', { method: 'POST', headers: {'Content-Type': 'application/json'}, body: JSON.stringify({username:'testuser',password:'password123'}) })
  .then(r => r.json())
  .then(d => localStorage.setItem('token', d.token));
window.location.href = '/target-page';  // navigate AFTER token is set
```

### 2. React Async Hydration Breaks Refs
**Problem**: On initial load, React renders a "Loading..." state via Suspense. Snapshots/maps taken during this phase contain no interactive elements. Refs extracted from the loading state are immediately stale.

**Impact**: 1-3 extra calls per page (snapshot during loading + re-snapshot after hydration). CLI was most affected. Vibium's `wait-for-text` and `wait-for-load` can mitigate this.

**Recommendation**: Always wait for the app to settle before extracting refs:
- CLI: `playwright-cli run-code "await page.waitForSelector('[data-testid]')"`
- MCP: `browser_wait_for({ text: "<page-specific content>" })` or `browser_wait_for({ textGone: "Loading..." })`
- Vibium: `vibium wait-for-text "<page-specific content>"` or `vibium wait-for-load`

### 3. Phantom Navigation on Protected Routes
**Problem**: On the buttons page, some tools observed unexpected navigation from `/elements/buttons` to `/elements/checkboxes` after lazy-loaded content appeared. Likely a React Suspense race condition with nested lazy routes.

**Impact**: 2-4 extra calls per affected page. Vibium was not affected (0 phantom navigations observed).

**Recommendation**: Investigate the frontend routing code for race conditions in nested `React.lazy()` + `Suspense` boundaries.

---

## Decision Matrix

Use this to pick the right tool for your situation:

| Scenario | Recommended Tool | Why |
|----------|-----------------|-----|
| CI/CD pipeline (must be reliable) | **vibium** | Lowest actual calls + zero session drops = most predictable cost |
| Form-heavy pages (login, registration) | **playwright-mcp** | `fill_form` batching saves 1-2 calls per form vs vibium/CLI |
| Checkbox/toggle-heavy pages | **vibium** or **playwright-cli** | Both have idempotent `check`/`uncheck`; vibium is more stable |
| Complex multi-step flows | **playwright-cli** | `run-code` batches entire flows atomically (if sessions are stable) |
| Token budget is critical | **vibium** | Best effective-to-actual ratio (24 effective / 25 actual = 96% efficiency) |
| Large pages (many elements) | **vibium** | `map --selector` scopes observation; `find --text` targets individual elements |
| First time using / exploring | **vibium** | Balanced efficiency, stable daemon, comprehensive CLI help |
| Need maximum test coverage | **playwright-mcp** | Consistently generated the most tests (25 vs 18/17) |

---

## Raw Numbers

### Full Call Breakdown

| Metric | CLI Login | MCP Login | Vib Login | CLI Buttons | MCP Buttons | Vib Buttons | CLI Checkboxes | MCP Checkboxes | Vib Checkboxes |
|--------|-----------|-----------|-----------|-------------|-------------|-------------|----------------|----------------|----------------|
| Phase A (auth) | 0 | 0 | 0 | 2 | 2 | 2 | 5 | 2 | 2 |
| Navigation | 1 | 1 | 1 | 1 | 5 | 1 | 2 | 7 | 1 |
| Observation | 1 | 4 | 2 | 2 | 4 | 2 | 1 | 3 | 3 |
| Interaction | 1 | 4 | 3 | 3 | 5 | 3 | 3 | 6 | 5 |
| File I/O | 1 | 2 | 1 | 1 | 1 | 1 | 1 | 1 | 1 |
| Retries | 15 | 0 | 0 | 4 | 0 | 0 | 19 | 0 | 1 |
| **Effective** | **4** | **12** | **7** | **7** | **15** | **7** | **12** | **20** | **10** |
| **Actual** | **19** | **12** | **7** | **11** | **15** | **7** | **31** | **20** | **11** |

### Totals Across All 3 Pages

| | playwright-cli | playwright-mcp | vibium |
|---|---|---|---|
| Effective calls | 23 | 47 | **24** |
| Retries | 38 | 0 | 1 |
| **Actual calls** | 61 | 47 | **25** |
| Efficiency ratio | 38% | 100% | **96%** |
| Tests generated | 17 | **25** | 18 |
| Lines of code | 257 | **308** | 228 |

**Efficiency ratio** = effective / actual calls. Higher is better (100% = no wasted calls).

---

## Conclusion

Vibium delivers the best overall result in this benchmark.

1. **Nearly matches CLI's theoretical efficiency** (24 vs 23 effective calls) despite not having auto-snapshots, thanks to `diff map` and idempotent `check`/`uncheck`.
2. **Beats MCP on effective calls by 2x** (24 vs 47) because MCP's mandatory explicit snapshots and lack of idempotent checkbox commands inflate its baseline.
3. **Lowest actual cost** (25 total calls, 96% efficiency ratio). Only 1 retry across all 3 evaluations.
4. **`diff map` is a genuine advantage** — incremental element diffing provides post-action verification at lower token cost than full re-snapshots (CLI) or full accessibility tree dumps (MCP).
5. **Stable daemon** — vibium's shared-daemon model trades concurrent throughput for per-evaluation reliability. CLI's daemon, by contrast, suffers socket conflicts under concurrent load (38 retries). MCP proved concurrency isn't inherently unstable (0 retries), so CLI's instability is an architectural issue, not a concurrency tax.

### Where other tools still win
- **playwright-cli** has a lower theoretical floor on auto-snapshot-heavy pages (login: 4 vs 7) — auto-snapshots are genuinely free when sessions are stable.
- **playwright-mcp** generates more comprehensive tests (25 vs 18) and has `fill_form` batching for forms (1 call vs 2 for username+password).

### Trade-off: throughput vs reliability
Vibium's sequential execution means **3x longer wall-clock time** for the full benchmark (evaluations run one after another). If evaluation throughput matters more than per-evaluation cost, MCP's concurrent model with 0 retries may be preferable despite higher call counts.

---

## Next Steps

1. **Fix CLI daemon stability** — Investigate EADDRINUSE socket conflicts between Bash calls. This is CLI's biggest liability — if resolved, its 23 effective calls would become actual, making it the most efficient tool on paper.
2. **Implement atomic auth pattern** — Replace 2-step localStorage injection with single `eval`/`run-code`/`browser_evaluate` call that fetches JWT + sets token + navigates in one shot.
3. **Add app-ready wait to protocol** — Mandate waiting for Suspense/hydration to complete before extracting refs (`wait-for-text`/`wait-for-load`/`waitForSelector`).
4. **Investigate `diff map` for attribute changes** — Vibium's `diff map` missed checkbox state changes (checked/unchecked). Determine if this is a vibium limitation or a usage issue.
5. **Investigate phantom navigation** — Debug the React routing race condition on `/elements/buttons`.
