import { describe, it, expect, vi } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { InactivityWarningModal } from "@/components/session/InactivityWarningModal";

describe("InactivityWarningModal", () => {
  const defaultProps = {
    isOpen: true,
    onContinue: vi.fn(),
    onLogout: vi.fn(),
    countdownSeconds: 30,
  };

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("renders with correct data-testids when open", () => {
    render(<InactivityWarningModal {...defaultProps} />);

    expect(screen.getByTestId("session-warning-modal")).toBeInTheDocument();
    expect(screen.getByTestId("session-continue-button")).toBeInTheDocument();
    expect(screen.getByTestId("session-logout-button")).toBeInTheDocument();
  });

  it("does not render when closed", () => {
    render(<InactivityWarningModal {...defaultProps} isOpen={false} />);

    expect(screen.queryByTestId("session-warning-modal")).not.toBeInTheDocument();
  });

  it("calls onContinue when Continue Session button is clicked", async () => {
    const onContinue = vi.fn();
    const user = userEvent.setup();

    render(<InactivityWarningModal {...defaultProps} onContinue={onContinue} />);

    await user.click(screen.getByTestId("session-continue-button"));

    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it("calls onLogout when Log Out button is clicked", async () => {
    const onLogout = vi.fn();
    const user = userEvent.setup();

    render(<InactivityWarningModal {...defaultProps} onLogout={onLogout} />);

    await user.click(screen.getByTestId("session-logout-button"));

    expect(onLogout).toHaveBeenCalledTimes(1);
  });

  it("displays the countdown seconds", () => {
    render(<InactivityWarningModal {...defaultProps} countdownSeconds={45} />);

    expect(
      screen.getByText("Your session will expire in 45 seconds due to inactivity.")
    ).toBeInTheDocument();
  });

  it("calls onContinue when Escape key is pressed", async () => {
    const onContinue = vi.fn();
    const user = userEvent.setup();

    render(<InactivityWarningModal {...defaultProps} onContinue={onContinue} />);

    await user.keyboard("{Escape}");

    expect(onContinue).toHaveBeenCalledTimes(1);
  });

  it('has role="alertdialog" and aria-modal="true"', () => {
    render(<InactivityWarningModal {...defaultProps} />);

    const dialog = screen.getByRole("alertdialog");
    expect(dialog).toBeInTheDocument();
    expect(dialog).toHaveAttribute("aria-modal", "true");
  });

  it("traps focus: Tab cycles between Continue and Logout buttons", async () => {
    const user = userEvent.setup();

    render(<InactivityWarningModal {...defaultProps} />);

    const continueButton = screen.getByTestId("session-continue-button");
    const logoutButton = screen.getByTestId("session-logout-button");

    // The first focusable element should receive focus on open
    expect(document.activeElement).toBe(continueButton);

    // Tab from Continue -> Logout
    await user.tab();
    expect(document.activeElement).toBe(logoutButton);

    // Tab from Logout -> wraps to Continue
    await user.tab();
    expect(document.activeElement).toBe(continueButton);

    // Shift+Tab from Continue -> wraps to Logout
    await user.tab({ shift: true });
    expect(document.activeElement).toBe(logoutButton);
  });
});
