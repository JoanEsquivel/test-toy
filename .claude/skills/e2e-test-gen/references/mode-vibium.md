# Mode: vibium

> **Status: Not yet implemented.** This is a placeholder for future Vibium support.

## When Available, Vibium Should:
1. Accept a target URL and evaluation mode identifier `vibium`
2. Follow the same **evaluation protocol** as other modes
3. Produce a test file in `e2e-tests/vibium/<page>.spec.ts` following `shared-test-spec.md`
4. Report the same metrics report format from `token-tracking.md`

## Expected Interface (to implement when Vibium is added)

| Protocol Step   | Expected Vibium action               |
|-----------------|--------------------------------------|
| Navigate        | Go to target URL                     |
| Observe         | Capture page structure (text/tree preferred) |
| Interact        | Click / fill using element references |
| Post-action obs | Observe page after state change      |
| Close           | Clean up session                     |

## Integration Checklist (for when Vibium is available)
- [ ] Add Vibium tool to `allowed-tools` in `e2e-tool-evaluator.md`
- [ ] Document Vibium commands in this file (navigate, snapshot, click, fill, close equivalents)
- [ ] Add permissions to `.claude/settings.local.json` if Vibium uses bash commands
- [ ] Verify Vibium snapshot format (text vs image — prefer text for token efficiency)
- [ ] Test with `http://localhost:5173/login` as baseline

## Current Behavior
When the user selects `vibium` mode, the agent should respond:
> "Vibium mode is not yet configured. Please see `.claude/skills/e2e-test-gen/references/mode-vibium.md` to add Vibium support."
