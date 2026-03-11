import { Modal } from "@/components/ui/Modal";

interface InactivityWarningModalProps {
  isOpen: boolean;
  onContinue: () => void;
  onLogout: () => void;
  countdownSeconds: number;
}

export function InactivityWarningModal({
  isOpen,
  onContinue,
  onLogout,
  countdownSeconds,
}: InactivityWarningModalProps) {
  return (
    <Modal
      isOpen={isOpen}
      onClose={onContinue}
      role="alertdialog"
      ariaLabel="Session expiring warning"
    >
      <div
        data-testid="session-warning-modal"
        style={{
          backgroundColor: "var(--color-card, white)",
          color: "var(--color-foreground, black)",
          borderRadius: "0.5rem",
          padding: "2rem",
          maxWidth: "28rem",
          width: "100%",
          border: "1px solid var(--color-border, #e5e7eb)",
        }}
      >
        <h2 style={{ fontSize: "1.25rem", fontWeight: 600, marginBottom: "0.5rem" }}>
          Session Expiring
        </h2>
        <p style={{ marginBottom: "1.5rem" }}>
          Your session will expire in {countdownSeconds} seconds due to inactivity.
        </p>
        <div style={{ display: "flex", gap: "0.75rem", justifyContent: "flex-end" }}>
          <button
            data-testid="session-continue-button"
            onClick={onContinue}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "0.375rem",
              backgroundColor: "var(--color-primary, #3b82f6)",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontWeight: 500,
            }}
          >
            Continue Session
          </button>
          <button
            data-testid="session-logout-button"
            onClick={onLogout}
            style={{
              padding: "0.5rem 1rem",
              borderRadius: "0.375rem",
              backgroundColor: "var(--color-destructive, #ef4444)",
              color: "white",
              border: "none",
              cursor: "pointer",
              fontWeight: 500,
            }}
          >
            Log Out
          </button>
        </div>
      </div>
    </Modal>
  );
}
