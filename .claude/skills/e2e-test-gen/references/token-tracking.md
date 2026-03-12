# Token Tracking & Metrics Report

## How to Count Tool Calls

Track every browser/bash tool call during evaluation. Do NOT count:
- `Read` calls for loading reference files (setup overhead, not mode-specific)
- `curl`/`jq` calls for obtaining JWT (same cost for both modes)

### Two-Phase Counting

All metrics are split into **Phase A (Auth)** and **Phase B (Page Evaluation)**. The primary comparison metric is **Phase B effective calls**.

### Counter Categories

| Category         | Phase | What to count                                                   |
|------------------|-------|-----------------------------------------------------------------|
| auth_navigation  | A     | browser_navigate / `playwright-cli open` during auth setup      |
| auth_interaction | A     | localstorage-set / browser_evaluate for JWT injection            |
| navigation       | B     | browser_navigate / `playwright-cli goto` to target page         |
| observation      | B     | **Explicit only**: browser_snapshot / `playwright-cli snapshot`. CLI auto-snapshots = +0 |
| interaction      | B     | browser_click, browser_fill_form, browser_type, browser_press_key / `playwright-cli click`, `fill`, `check`, `uncheck` |
| retries          | B     | Failed call + recovery snapshot + retry (stale ref recovery)    |
| file_io          | B     | Write (test file generation)                                    |

### CLI Auto-Snapshot Rule
CLI commands auto-return a snapshot. These count as **+0 observation**. Only count `observation` for explicit `playwright-cli snapshot` calls (error recovery, async waits).

### Retry Counting
When a ref fails (stale/not found):
1. Recovery snapshot → +1 retry
2. Retry action → +1 retry
Both go into the `retries` bucket, NOT into observation/interaction.

## Report Template

Copy this exactly at the end of every evaluation run:

```
---
## Evaluation Report

- **Mode**: <playwright-mcp | playwright-cli | vibium>
- **Target**: <full URL>
- **Timestamp**: <ISO 8601, e.g. 2026-03-11T14:30:00Z>

### Phase A: Auth Setup
| Category           | Count | Tool(s) Used                          |
|--------------------|-------|---------------------------------------|
| Auth Navigation    | X     | browser_navigate / playwright-cli open|
| Auth Interaction   | X     | browser_evaluate / localstorage-set   |
| **Auth Total**     | **X** |                                       |

### Phase B: Page Evaluation (Effective Benchmark)
| Category           | Count | Tool(s) Used                          |
|--------------------|-------|---------------------------------------|
| Navigation         | X     | browser_navigate / playwright-cli goto|
| Observation        | X     | (explicit only, not auto-snapshots)   |
| Interaction        | X     | click, fill, check, uncheck, etc.     |
| Retries            | X     | (stale ref recovery)                  |
| File I/O           | X     | Write                                 |
| **Effective Total**| **X** | (nav + obs + interaction + file_io)   |
| **With Retries**   | **X** | (effective + retries)                 |

### Output Artifact
- **File**: e2e-tests/<mode>/<page>.spec.ts
- **Tests generated**: X (number of `test()` blocks)
- **Lines of code**: X

### Tool Observations
<2-3 concise bullet points about this tool's behavior during evaluation>
---
```

## Comparing Results

After running the same page with multiple modes, compare:

| Metric                 | playwright-mcp | playwright-cli | vibium |
|------------------------|----------------|----------------|--------|
| Phase A (auth) calls   | X              | X              | X      |
| Phase B effective calls| X              | X              | X      |
| Phase B retries        | X              | X              | X      |
| Phase B observations   | X              | X              | X      |
| Lines of test code     | X              | X              | X      |

**Primary comparison metric: Phase B effective calls** (lower = more token-efficient).

Retries indicate ref-staleness issues, not tool efficiency — report but don't penalize.
Prefer text snapshots over screenshots — images consume significantly more tokens.
