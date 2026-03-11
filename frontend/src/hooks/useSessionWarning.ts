import { useState, useCallback, useRef, useEffect } from "react";
import { useInactivityMonitor } from "@/hooks/useInactivityMonitor";
import { useAuth } from "@/context/AuthContext";

interface UseSessionWarningReturn {
  isWarningOpen: boolean;
  countdownSeconds: number;
  handleContinue: () => void;
  handleLogout: () => void;
}

export function useSessionWarning(
  options?: { warningMs?: number; logoutMs?: number; enabled?: boolean }
): UseSessionWarningReturn {
  const { logout } = useAuth();
  const [isWarningOpen, setIsWarningOpen] = useState(false);
  const [countdownSeconds, setCountdownSeconds] = useState(0);
  const countdownRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const logoutMs = options?.logoutMs ?? 60_000;

  const clearCountdown = useCallback(() => {
    if (countdownRef.current !== null) {
      clearInterval(countdownRef.current);
      countdownRef.current = null;
    }
  }, []);

  const onWarning = useCallback(() => {
    const seconds = Math.ceil(logoutMs / 1000);
    setCountdownSeconds(seconds);
    setIsWarningOpen(true);

    clearCountdown();
    let remaining = seconds;
    countdownRef.current = setInterval(() => {
      remaining -= 1;
      setCountdownSeconds(remaining);
      if (remaining <= 0) {
        clearCountdown();
      }
    }, 1000);
  }, [logoutMs, clearCountdown]);

  const onLogout = useCallback(() => {
    clearCountdown();
    setIsWarningOpen(false);
    logout();
  }, [clearCountdown, logout]);

  const { resetTimers } = useInactivityMonitor({
    warningMs: options?.warningMs,
    logoutMs: options?.logoutMs,
    onWarning,
    onLogout,
    enabled: options?.enabled,
  });

  const handleContinue = useCallback(() => {
    clearCountdown();
    setIsWarningOpen(false);
    resetTimers();
  }, [clearCountdown, resetTimers]);

  const handleLogout = useCallback(() => {
    onLogout();
  }, [onLogout]);

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      clearCountdown();
    };
  }, [clearCountdown]);

  return { isWarningOpen, countdownSeconds, handleContinue, handleLogout };
}
