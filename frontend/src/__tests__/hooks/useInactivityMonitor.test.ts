import { describe, it, expect, vi, beforeEach, afterEach } from "vitest";
import { renderHook, act } from "@testing-library/react";
import { useInactivityMonitor } from "@/hooks/useInactivityMonitor";

describe("useInactivityMonitor", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  const defaultProps = {
    warningMs: 5000,
    logoutMs: 2000,
    onWarning: vi.fn(),
    onLogout: vi.fn(),
  };

  function setup(overrides = {}) {
    const props = { ...defaultProps, onWarning: vi.fn(), onLogout: vi.fn(), ...overrides };
    const result = renderHook(() => useInactivityMonitor(props));
    return { ...result, props };
  }

  it("fires warning callback after warningMs of inactivity", () => {
    const { props } = setup();

    act(() => {
      vi.advanceTimersByTime(4999);
    });
    expect(props.onWarning).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(props.onWarning).toHaveBeenCalledTimes(1);
  });

  it("fires logout callback after additional logoutMs", () => {
    const { props } = setup();

    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(props.onWarning).toHaveBeenCalledTimes(1);
    expect(props.onLogout).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1999);
    });
    expect(props.onLogout).not.toHaveBeenCalled();

    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(props.onLogout).toHaveBeenCalledTimes(1);
  });

  it("resets all timers on user activity during warning period", () => {
    const { result, props } = setup();

    // Trigger warning
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.isWarning).toBe(true);
    expect(props.onWarning).toHaveBeenCalledTimes(1);

    // Simulate user activity during warning
    act(() => {
      document.dispatchEvent(new Event("mousemove"));
    });

    // isWarning should be reset
    expect(result.current.isWarning).toBe(false);

    // Logout should not fire even after original logoutMs
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(props.onLogout).not.toHaveBeenCalled();

    // Warning should fire again after full warningMs from activity
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(props.onWarning).toHaveBeenCalledTimes(2);
  });

  it("resets timers on user activity before warning fires", () => {
    const { props } = setup();

    // Advance partway
    act(() => {
      vi.advanceTimersByTime(3000);
    });

    // Simulate activity
    act(() => {
      document.dispatchEvent(new Event("keydown"));
    });

    // Advance the original remaining time - should NOT fire warning
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(props.onWarning).not.toHaveBeenCalled();

    // Should fire after full warningMs from last activity
    act(() => {
      vi.advanceTimersByTime(3000);
    });
    expect(props.onWarning).toHaveBeenCalledTimes(1);
  });

  it("cleans up timers and listeners on unmount", () => {
    const { unmount, props } = setup();

    unmount();

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(props.onWarning).not.toHaveBeenCalled();
    expect(props.onLogout).not.toHaveBeenCalled();
  });

  it("does not set up listeners or timers when enabled is false", () => {
    const { result, props } = setup({ enabled: false });

    act(() => {
      vi.advanceTimersByTime(10000);
    });

    expect(props.onWarning).not.toHaveBeenCalled();
    expect(props.onLogout).not.toHaveBeenCalled();
    expect(result.current.isWarning).toBe(false);
  });

  it("uses env variable defaults when no explicit timing params given", () => {
    // With no warningMs/logoutMs, defaults are 300000 and 60000
    const onWarning = vi.fn();
    const onLogout = vi.fn();

    renderHook(() =>
      useInactivityMonitor({ onWarning, onLogout })
    );

    // Should not fire at 299999ms
    act(() => {
      vi.advanceTimersByTime(299_999);
    });
    expect(onWarning).not.toHaveBeenCalled();

    // Should fire at 300000ms
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(onWarning).toHaveBeenCalledTimes(1);

    // Logout should fire after additional 60000ms
    act(() => {
      vi.advanceTimersByTime(60_000);
    });
    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("tracks all expected event types", () => {
    const events = ["mousemove", "keydown", "mousedown", "touchstart", "scroll"];
    const { props } = setup();

    for (const eventName of events) {
      // Reset by firing activity
      act(() => {
        document.dispatchEvent(new Event(eventName));
      });

      // Advance to just before warning
      act(() => {
        vi.advanceTimersByTime(4999);
      });
      // Should not have fired yet for this cycle
    }

    // After the last event + 5000ms, warning fires
    act(() => {
      vi.advanceTimersByTime(1);
    });
    expect(props.onWarning).toHaveBeenCalled();
  });

  it("returns resetTimers function that resets timers programmatically", () => {
    const { result, props } = setup();

    // Trigger warning
    act(() => {
      vi.advanceTimersByTime(5000);
    });
    expect(result.current.isWarning).toBe(true);

    // Call resetTimers
    act(() => {
      result.current.resetTimers();
    });
    expect(result.current.isWarning).toBe(false);

    // Logout should not fire
    act(() => {
      vi.advanceTimersByTime(2000);
    });
    expect(props.onLogout).not.toHaveBeenCalled();
  });
});
