# Evaluation Protocol

This protocol is **fixed** — the same steps run regardless of mode. This ensures fair comparison.

## Pre-flight
- Record ISO timestamp
- Initialize counters for **both phases** (see Token Tracking)
- Load mode-specific reference file (1 Read call — not counted in browser tool metrics)

---

## Phase A: Auth Setup (counted separately)

Auth overhead is tracked in its own buckets so it does not distort page-evaluation metrics.

**Both modes use the same programmatic shortcut:**

1. Navigate to the app root (`open` / `browser_navigate`) → **+1 auth_navigation**
2. Obtain JWT via `curl` (Bash) — **not counted** as a browser call:
   ```bash
   curl -s -X POST http://localhost:8000/api/v1/auth/login \
     -H 'Content-Type: application/json' \
     -d '{"username":"testuser","password":"password123"}' | jq -r '.token'
   ```
3. Inject JWT into localStorage using the mode's best tool → **+1 auth_interaction**
   - CLI: `playwright-cli localstorage-set token <JWT>`
   - MCP: `browser_evaluate({ expression: "localStorage.setItem('token', '<JWT>')" })`
   - Vibium: `vibium eval "localStorage.setItem('token', '<JWT>')"`
4. Navigate to the target page URL → this is **Phase B Step 1** (counted there)

**Exception — Login page evaluation:** When the target IS the login page, skip Phase A entirely (no auth needed).

---

## Phase B: Page Evaluation (the real benchmark)

### B1: Navigate (1 browser call)
Go to the target URL. Count **+1 navigation**.

- **CLI**: `playwright-cli open <url>` or `playwright-cli goto <url>` — auto-returns a snapshot. Read it. Do NOT call `snapshot` separately.
- **MCP**: `browser_navigate({ url })` — then call `browser_snapshot()` once → **+1 observation**.
- **Vibium**: `vibium go <url>` — then call `vibium map` once → **+1 observation**.

### B2: Observe (0–1 browser calls)
Extract in one pass from the snapshot:
- Page title + current URL
- All interactive elements (inputs, buttons, links, checkboxes)
- Page state (logged in? empty state? data visible?)

- **CLI**: Read the auto-snapshot from B1 → **+0 observation** (already included in command output).
- **MCP**: Use the snapshot from B1 → **+0 additional** (already counted in B1).
- **Vibium**: Use the map from B1 → **+0 additional** (already counted in B1).

### B3: Interact (max 3 browser calls)
Choose **one** representative interaction based on what you observed. Use the best tool for the job:

| Page type         | Interaction                              | Max calls |
|-------------------|------------------------------------------|-----------|
| Login / form      | Fill credentials + click submit          | 2–3       |
| List / dashboard  | Click one item                           | 1         |
| Checkboxes        | `check`/`uncheck` (CLI) or `click` (MCP) | 1–2       |
| Multi-page nav    | Click a nav link                         | 1         |
| Static/info page  | No interaction needed                    | 0         |

After any state-changing interaction, verify the result:
- **CLI**: Read the auto-returned snapshot → **+0 observation**.
- **MCP**: Call `browser_snapshot()` once → **+1 observation**.
- **Vibium**: Call `vibium map` or `vibium diff map` once → **+1 observation**.

### B4: Generate Test (1 Write call)
Using all info gathered, write a complete test file following `shared-test-spec.md`.
Do not make additional browser calls. Count **+1 file_io**.

### B5: Close & Report
- Close the browser session
- Output the **2-phase metrics report** from `token-tracking.md`

---

## Ref Staleness Rules

Refs (e.g., `e5`, `e12`) are valid until the DOM changes significantly.

- **After navigation or form submit**: read a fresh snapshot before interacting with new elements.
- **If a ref fails** (element not found / stale):
  1. Take a fresh snapshot → **+1 observation** (counted in `retries`)
  2. Retry the action with the new ref → **+1 interaction** (counted in `retries`)
  3. Both calls go into the `retries` bucket, not the main counters

---

## What NOT to do
- Do NOT call `playwright-cli snapshot` after commands that auto-return one
- Do NOT use `click` for checkboxes in CLI mode — use `check`/`uncheck`
- Do NOT do UI login when a programmatic auth shortcut is available
- Do NOT take multiple snapshots of the same unchanged page
- Do NOT screenshot if a snapshot is available
- Do NOT make a browser call to "confirm" something you already know
- Do NOT write the test file incrementally (one shot only)
- Do NOT open extra tabs unless the test specifically requires it
