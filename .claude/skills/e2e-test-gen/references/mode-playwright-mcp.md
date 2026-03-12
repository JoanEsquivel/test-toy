# Mode: playwright-mcp

Use the `mcp__playwright__*` tools for all browser interactions.

## Auth Shortcut (Phase A)

```
1. browser_navigate({ url: "http://localhost:5173" })          # 1 auth_navigation
2. # Obtain JWT via curl (Bash — not counted as browser call):
   TOKEN=$(curl -s -X POST http://localhost:8000/api/v1/auth/login \
     -H 'Content-Type: application/json' \
     -d '{"username":"testuser","password":"password123"}' | jq -r '.token')
3. browser_evaluate({ expression: "localStorage.setItem('token', '$TOKEN')" })  # 1 auth_interaction
4. browser_navigate({ url: "http://localhost:5173/<target>" })  # Phase B starts (1 navigation)
```

Skip Phase A entirely when the target IS the login page.

## Tool Mapping (protocol step → tool)

| Step            | Tool                                | Notes                              |
|-----------------|-------------------------------------|------------------------------------|
| Navigate        | `mcp__playwright__browser_navigate` | `{ url: "<url>" }`                 |
| Observe         | `mcp__playwright__browser_snapshot` | Returns accessibility tree (text)  |
| Click           | `mcp__playwright__browser_click`    | Use `ref` from snapshot            |
| Fill form       | `mcp__playwright__browser_fill_form`| Pass array of `{ ref, value }`     |
| Type text       | `mcp__playwright__browser_type`     | For inputs not in fill_form        |
| Evaluate JS     | `mcp__playwright__browser_evaluate` | For localStorage injection, etc.   |
| Post-action obs | `mcp__playwright__browser_snapshot` | Only after state-changing action   |
| Close           | `mcp__playwright__browser_close`    | Always close at end                |

## Key Rules
- **Always use `browser_snapshot` over `browser_take_screenshot`** — snapshots return text (accessibility tree), screenshots return images. Text is far cheaper in tokens.
- Use `browser_screenshot` only if you need to visually verify something that the accessibility tree cannot express.
- Extract element `ref` IDs from the snapshot to use in click/fill calls.
- **After `browser_navigate`**: always call `browser_snapshot` once → **+1 observation**.
- **After `browser_click` / `browser_fill_form`**: call `browser_snapshot` once if you need to verify state → **+1 observation**.

## Form Batching (CRITICAL)

- **ALWAYS** use `browser_fill_form([{ ref, value }, ...])` for multiple fields in a single call.
- **Never** use separate `browser_type` calls per field when `fill_form` can batch them.
- This is a key efficiency advantage of MCP mode — use it.

## Example Flow (with auth shortcut)

```
# Phase A: Auth
1. browser_navigate({ url: "http://localhost:5173" })          # 1 auth_navigation
2. # curl to get JWT (Bash, not counted)
3. browser_evaluate({ expression: "localStorage.setItem('token', '<JWT>')" })  # 1 auth_interaction

# Phase B: Page evaluation (e.g., buttons page)
4. browser_navigate({ url: "http://localhost:5173/elements/buttons" })  # 1 navigation
5. browser_snapshot()                                           # 1 observation → extract refs
6. browser_click({ ref: "e5" })                                 # 1 interaction (primary button)
7. browser_snapshot()                                           # 1 observation (verify)
8. # Write test file                                            # 1 file_io
9. browser_close()
```

Phase A: 2 calls (1 nav + 1 interaction) | Phase B: 5 calls (1 nav + 2 obs + 1 interaction + 1 file_io)

## Snapshot Output
The snapshot returns an accessibility tree like:
```
- textbox "Username" [ref=e5]
- textbox "Password" [ref=e6]
- button "Sign In" [ref=e8]
```
Use these `ref` values directly in click/fill calls.
