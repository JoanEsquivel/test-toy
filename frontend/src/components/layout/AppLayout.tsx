import { Suspense, useEffect, useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";
import { Sidebar } from "@/components/layout/Sidebar";
import { InactivityWarningModal } from "@/components/session/InactivityWarningModal";
import { useSessionWarning } from "@/hooks/useSessionWarning";

export function AppLayout() {
  const { user, logout } = useAuth();
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const location = useLocation();
  const { isWarningOpen, countdownSeconds, handleContinue, handleLogout } =
    useSessionWarning({ enabled: !!user });

  // Close mobile sidebar on route change
  useEffect(() => {
    setSidebarOpen(false);
  }, [location.pathname]);

  return (
    <div data-testid="app-layout" className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Skip to content link */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:fixed focus:left-4 focus:top-4 focus:z-50 focus:rounded-md focus:bg-primary focus:px-4 focus:py-2 focus:text-primary-foreground focus:outline-none"
      >
        Skip to main content
      </a>

      {/* Header */}
      <header
        data-testid="app-header"
        className="sticky top-0 z-40 flex h-16 items-center justify-between border-b border-border bg-card px-4 shadow-sm"
      >
        <div className="flex items-center gap-3">
          {/* Hamburger button - visible on mobile */}
          <button
            type="button"
            className="rounded-md p-2 text-foreground hover:bg-accent md:hidden"
            aria-label="Toggle navigation"
            onClick={() => setSidebarOpen((prev) => !prev)}
          >
            <svg
              className="h-6 w-6"
              fill="none"
              stroke="currentColor"
              viewBox="0 0 24 24"
              aria-hidden="true"
            >
              {sidebarOpen ? (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
              ) : (
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 6h16M4 12h16M4 18h16" />
              )}
            </svg>
          </button>

          <span className="text-lg font-semibold text-primary">Test-Toy</span>
        </div>

        <div className="flex items-center gap-4">
          {user && (
            <span className="text-sm text-muted-foreground">{user.displayName}</span>
          )}
          <button
            data-testid="app-logout-button"
            type="button"
            onClick={() => void logout()}
            className="rounded-md bg-secondary px-3 py-1.5 text-sm font-medium text-secondary-foreground hover:bg-accent"
          >
            Logout
          </button>
        </div>
      </header>

      <div className="flex flex-1">
        {/* Sidebar */}
        <div
          className={`${
            sidebarOpen ? "block" : "hidden"
          } fixed inset-y-16 left-0 z-30 w-64 border-r border-border bg-card p-4 md:static md:block md:inset-auto`}
        >
          <Sidebar />
        </div>

        {/* Overlay for mobile when sidebar is open */}
        {sidebarOpen && (
          <div
            className="fixed inset-0 z-20 bg-black/30 md:hidden"
            onClick={() => setSidebarOpen(false)}
            aria-hidden="true"
          />
        )}

        {/* Main content */}
        <main id="main-content" className="flex-1 p-6 animate-fade-in">
          <Suspense fallback={<div>Loading...</div>}>
            <Outlet />
          </Suspense>
        </main>
      </div>

      <InactivityWarningModal
        isOpen={isWarningOpen}
        onContinue={handleContinue}
        onLogout={handleLogout}
        countdownSeconds={countdownSeconds}
      />
    </div>
  );
}
