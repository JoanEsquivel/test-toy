# Mode: vibium

Use `vibium` CLI commands (via `Bash(vibium:*)`) for all browser interactions.
Full command reference is provided by the **vibe-check** skill — follow it.

## Auth Shortcut (Phase A)

```
1. vibium go http://localhost:5173                                 # 1 auth_navigation
2. # Obtain JWT via curl (Bash — not counted as browser call):
   TOKEN=$(curl -s -X POST http://localhost:8000/api/v1/auth/login \
     -H 'Content-Type: application/json' \
     -d '{"username":"testuser","password":"password123"}' | jq -r '.token')
3. vibium eval "localStorage.setItem('token', '$TOKEN')"           # 1 auth_interaction
4. vibium go http://localhost:5173/<target>                         # Phase B starts (1 navigation)
```

Skip Phase A entirely when the target IS the login page.

## Counting Rules

| Aspect | Rule |
|--------|------|
| `vibium go` | Does NOT auto-return a snapshot. Must call `vibium map` after → **+1 observation** |
| `vibium map` | Returns @refs. Use these for click/fill/check. Count as **+1 observation** |
| `vibium diff map` | Incremental changes. Count as **+1 observation** |
| `vibium click/fill/check/uncheck` | Count as **+1 interaction** each |
| `vibium eval` | Count as **+1 interaction** |
| `vibium start/stop` | Session lifecycle — **not counted** |
| `vibium find` | Count as **+1 observation** |
| `curl/jq` | Auth setup — **not counted** as browser call |

## Key Advantages

- `check`/`uncheck` are idempotent (like playwright-cli)
- `diff map` gives incremental changes (like MCP's changed snapshots)
- `find --text/--label/--testid` for semantic element lookup without mapping entire page
- Command chaining with `&&` for atomic sequences
- Daemon keeps browser alive between commands (potentially more stable than playwright-cli)

## Key Limitations

- `fill` is per-field (no batching like MCP's `fill_form`)
- No auto-snapshots (explicit `map` required after every navigation/interaction, like MCP)
