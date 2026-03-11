# Story #10: Implement Inactivity Monitor Hook

**Workstream**: Frontend (FE)
**Priority**: P1
**Dependencies**: Story #7 (FE-auth-context)

## Description

As a **frontend developer**, I want a useInactivityMonitor hook that tracks user activity and triggers warning/logout callbacks so that inactive sessions are automatically terminated.

## BDD Scenarios

```gherkin
Feature: Inactivity Monitor

  Scenario: Monitor tracks user activity events
    Given the inactivity monitor is active
    When the user moves the mouse, presses a key, or touches the screen
    Then the inactivity timer resets

  Scenario: Warning callback fires after inactivity period
    Given the inactivity monitor is active with warningMs=5000
    When no user activity occurs for 5000ms
    Then the onWarning callback is invoked

  Scenario: Logout callback fires after warning period
    Given the warning has been triggered
    And logoutMs=1000
    When no user activity occurs for an additional 1000ms
    Then the onLogout callback is invoked

  Scenario: User activity during warning resets all timers
    Given the warning modal is showing
    When the user moves the mouse or presses a key
    Then the warning is dismissed
    And the inactivity timer resets to the full warningMs period

  Scenario: Monitor cleans up on unmount
    Given the inactivity monitor is active
    When the component unmounts
    Then all event listeners are removed
    And all timers are cleared

  Scenario: Monitor uses environment variable defaults
    Given VITE_INACTIVITY_WARNING_MS is set to 300000
    And VITE_INACTIVITY_LOGOUT_MS is set to 60000
    When the hook is used without explicit timing parameters
    Then it uses the env var values
```

## Acceptance Criteria

- [ ] `src/hooks/useInactivityMonitor.ts`:
  - Parameters: `{ warningMs?, logoutMs?, onWarning, onLogout, enabled? }`
  - Tracks: mousemove, keydown, mousedown, touchstart, scroll
  - After `warningMs` of inactivity → calls `onWarning()`
  - After additional `logoutMs` → calls `onLogout()`
  - Activity during warning period → resets timers, calls dismiss
  - Returns: `{ isWarning: boolean, resetTimers: () => void }`
  - Defaults from `import.meta.env.VITE_INACTIVITY_WARNING_MS` and `VITE_INACTIVITY_LOGOUT_MS`
  - Cleanup: removes listeners and clears timers on unmount
- [ ] Unit tests in `src/__tests__/hooks/useInactivityMonitor.test.ts`:
  - Uses `vi.useFakeTimers()` for timer testing
  - Tests warning callback, logout callback, reset on activity, cleanup

## Definition of Done

- [ ] Hook correctly tracks inactivity and fires callbacks
- [ ] Timer reset works on user activity
- [ ] Proper cleanup on unmount (no memory leaks)
- [ ] All unit tests pass
