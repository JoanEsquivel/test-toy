import { useCallback, useEffect, useRef, useState } from "react";

const TRACKED_EVENTS = [
  "mousemove",
  "keydown",
  "mousedown",
  "touchstart",
  "scroll",
] as const;

interface UseInactivityMonitorOptions {
  warningMs?: number;
  logoutMs?: number;
  onWarning: () => void;
  onLogout: () => void;
  enabled?: boolean;
}

interface UseInactivityMonitorReturn {
  isWarning: boolean;
  resetTimers: () => void;
}

function getDefaultWarningMs(): number {
  const env = import.meta.env.VITE_INACTIVITY_WARNING_MS;
  return env ? Number(env) : 300_000;
}

function getDefaultLogoutMs(): number {
  const env = import.meta.env.VITE_INACTIVITY_LOGOUT_MS;
  return env ? Number(env) : 60_000;
}

export function useInactivityMonitor({
  warningMs,
  logoutMs,
  onWarning,
  onLogout,
  enabled = true,
}: UseInactivityMonitorOptions): UseInactivityMonitorReturn {
  const resolvedWarningMs = warningMs ?? getDefaultWarningMs();
  const resolvedLogoutMs = logoutMs ?? getDefaultLogoutMs();

  const [isWarning, setIsWarning] = useState(false);

  const warningTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const logoutTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const onWarningRef = useRef(onWarning);
  const onLogoutRef = useRef(onLogout);

  // Keep callback refs current to avoid stale closures
  useEffect(() => {
    onWarningRef.current = onWarning;
  }, [onWarning]);

  useEffect(() => {
    onLogoutRef.current = onLogout;
  }, [onLogout]);

  const clearAllTimers = useCallback(() => {
    if (warningTimerRef.current !== null) {
      clearTimeout(warningTimerRef.current);
      warningTimerRef.current = null;
    }
    if (logoutTimerRef.current !== null) {
      clearTimeout(logoutTimerRef.current);
      logoutTimerRef.current = null;
    }
  }, []);

  const startTimers = useCallback(() => {
    clearAllTimers();
    setIsWarning(false);

    warningTimerRef.current = setTimeout(() => {
      setIsWarning(true);
      onWarningRef.current();

      logoutTimerRef.current = setTimeout(() => {
        onLogoutRef.current();
      }, resolvedLogoutMs);
    }, resolvedWarningMs);
  }, [clearAllTimers, resolvedWarningMs, resolvedLogoutMs]);

  const resetTimers = useCallback(() => {
    if (!enabled) return;
    startTimers();
  }, [enabled, startTimers]);

  useEffect(() => {
    if (!enabled) {
      clearAllTimers();
      setIsWarning(false);
      return;
    }

    startTimers();

    const handleActivity = () => {
      startTimers();
    };

    for (const event of TRACKED_EVENTS) {
      document.addEventListener(event, handleActivity);
    }

    return () => {
      clearAllTimers();
      for (const event of TRACKED_EVENTS) {
        document.removeEventListener(event, handleActivity);
      }
    };
  }, [enabled, startTimers, clearAllTimers]);

  return { isWarning, resetTimers };
}
