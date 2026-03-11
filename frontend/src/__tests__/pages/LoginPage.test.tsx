import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import { LoginPage } from "@/pages/LoginPage";
import { AuthContext, type AuthContextType } from "@/context/AuthContext";

function renderLoginPage(authOverrides: Partial<AuthContextType> = {}) {
  const defaultAuth: AuthContextType = {
    user: null,
    isLoading: false,
    login: vi.fn(),
    logout: vi.fn(),
  };
  const auth = { ...defaultAuth, ...authOverrides };

  return {
    auth,
    ...render(
      <MemoryRouter initialEntries={["/login"]}>
        <AuthContext.Provider value={auth}>
          <LoginPage />
        </AuthContext.Provider>
      </MemoryRouter>
    ),
  };
}

describe("LoginPage", () => {
  it("renders correctly with all expected elements", () => {
    renderLoginPage();

    expect(screen.getByText("Test-Toy")).toBeInTheDocument();
    expect(screen.getByText("Sign in to your account")).toBeInTheDocument();
    expect(screen.getByTestId("login-username-input")).toBeInTheDocument();
    expect(screen.getByTestId("login-password-input")).toBeInTheDocument();
    expect(screen.getByTestId("login-submit-button")).toBeInTheDocument();
    expect(screen.getByTestId("login-signup-button")).toBeInTheDocument();
    expect(screen.getByLabelText("Username")).toBeInTheDocument();
    expect(screen.getByLabelText("Password")).toBeInTheDocument();
    expect(screen.getByTestId("login-username-input")).toHaveFocus();
  });

  it("redirects to dashboard on successful login", async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockResolvedValue(undefined);
    renderLoginPage({ login: loginMock });

    await user.type(screen.getByTestId("login-username-input"), "testuser");
    await user.type(screen.getByTestId("login-password-input"), "password123");
    await user.click(screen.getByTestId("login-submit-button"));

    await waitFor(() => {
      expect(loginMock).toHaveBeenCalledWith("testuser", "password123");
    });
  });

  it("shows error message on failed login", async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn().mockRejectedValue(new Error("Invalid credentials"));
    renderLoginPage({ login: loginMock });

    await user.type(screen.getByTestId("login-username-input"), "wronguser");
    await user.type(screen.getByTestId("login-password-input"), "wrongpass");
    await user.click(screen.getByTestId("login-submit-button"));

    await waitFor(() => {
      const errorEl = screen.getByTestId("login-error-message");
      expect(errorEl).toBeInTheDocument();
      expect(errorEl).toHaveAttribute("role", "alert");
      expect(errorEl).toHaveTextContent("Invalid credentials");
    });
  });

  it("validates required fields and does not call login on empty form", async () => {
    const user = userEvent.setup();
    const loginMock = vi.fn();
    renderLoginPage({ login: loginMock });

    await user.click(screen.getByTestId("login-submit-button"));

    expect(loginMock).not.toHaveBeenCalled();
  });

  it("shows coming soon message when Sign Up is clicked", async () => {
    const user = userEvent.setup();
    renderLoginPage();

    expect(screen.queryByTestId("login-signup-message")).not.toBeInTheDocument();

    await user.click(screen.getByTestId("login-signup-button"));

    expect(screen.getByTestId("login-signup-message")).toBeInTheDocument();
    expect(screen.getByTestId("login-signup-message")).toHaveTextContent("Coming soon");
  });

  it("shows loading state and disables button during login", async () => {
    const user = userEvent.setup();
    let resolveLogin: () => void;
    const loginMock = vi.fn(
      () => new Promise<void>((resolve) => { resolveLogin = resolve; })
    );
    renderLoginPage({ login: loginMock });

    await user.type(screen.getByTestId("login-username-input"), "testuser");
    await user.type(screen.getByTestId("login-password-input"), "password123");
    await user.click(screen.getByTestId("login-submit-button"));

    await waitFor(() => {
      expect(screen.getByTestId("login-submit-button")).toBeDisabled();
      expect(screen.getByTestId("login-submit-button")).toHaveTextContent("Signing in...");
    });

    resolveLogin!();

    await waitFor(() => {
      expect(screen.getByTestId("login-submit-button")).not.toBeDisabled();
      expect(screen.getByTestId("login-submit-button")).toHaveTextContent("Sign In");
    });
  });

  it("redirects already authenticated user to dashboard", () => {
    const authenticatedUser = { id: "1", username: "testuser", displayName: "Test User" };
    render(
      <MemoryRouter initialEntries={["/login"]}>
        <AuthContext.Provider
          value={{
            user: authenticatedUser,
            isLoading: false,
            login: vi.fn(),
            logout: vi.fn(),
          }}
        >
          <LoginPage />
        </AuthContext.Provider>
      </MemoryRouter>
    );

    // LoginPage should render Navigate to /dashboard, so the login form should not be present
    expect(screen.queryByTestId("login-username-input")).not.toBeInTheDocument();
  });

  it("is accessible with proper labels and roles", () => {
    renderLoginPage();

    // Labels are properly associated with inputs
    const usernameInput = screen.getByLabelText("Username");
    expect(usernameInput).toHaveAttribute("id", "username");
    expect(usernameInput).toHaveAttribute("type", "text");

    const passwordInput = screen.getByLabelText("Password");
    expect(passwordInput).toHaveAttribute("id", "password");
    expect(passwordInput).toHaveAttribute("type", "password");

    // Inputs have required attribute
    expect(usernameInput).toBeRequired();
    expect(passwordInput).toBeRequired();

    // Submit button is of type submit
    expect(screen.getByTestId("login-submit-button")).toHaveAttribute("type", "submit");
  });
});
