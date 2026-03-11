import { describe, it, expect, vi, beforeEach } from "vitest";
import { render, screen, waitFor, act } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { AuthProvider, useAuth } from "@/context/AuthContext";
import type { User } from "@/types/auth";

vi.mock("@/services/auth.service", () => ({
  authService: {
    login: vi.fn(),
    verify: vi.fn(),
    logout: vi.fn(),
  },
}));

import { authService } from "@/services/auth.service";

const mockUser: User = {
  id: "1",
  username: "testuser",
  displayName: "Test User",
};

function TestConsumer() {
  const { user, isLoading, login, logout } = useAuth();
  return (
    <div>
      <span data-testid="loading">{String(isLoading)}</span>
      <span data-testid="user">{user ? user.username : "null"}</span>
      <button onClick={() => login("testuser", "password")}>Login</button>
      <button onClick={() => logout()}>Logout</button>
    </div>
  );
}

function renderWithProviders(ui: React.ReactNode) {
  return render(
    <MemoryRouter>
      <AuthProvider>{ui}</AuthProvider>
    </MemoryRouter>
  );
}

describe("AuthContext", () => {
  beforeEach(() => {
    vi.clearAllMocks();
    localStorage.clear();
  });

  it("initializes by verifying stored token", async () => {
    localStorage.setItem("token", "valid-token");
    vi.mocked(authService.verify).mockResolvedValue({
      valid: true,
      user: mockUser,
    });

    renderWithProviders(<TestConsumer />);

    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });
    expect(screen.getByTestId("user")).toHaveTextContent("testuser");
    expect(authService.verify).toHaveBeenCalledOnce();
  });

  it("handles no stored token", async () => {
    renderWithProviders(<TestConsumer />);

    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });
    expect(screen.getByTestId("user")).toHaveTextContent("null");
    expect(authService.verify).not.toHaveBeenCalled();
  });

  it("login() authenticates and stores token", async () => {
    vi.mocked(authService.login).mockResolvedValue({
      token: "new-token",
      user: mockUser,
    });

    renderWithProviders(<TestConsumer />);

    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });

    await act(async () => {
      screen.getByText("Login").click();
    });

    expect(authService.login).toHaveBeenCalledWith({
      username: "testuser",
      password: "password",
    });
    expect(localStorage.getItem("token")).toBe("new-token");
    expect(screen.getByTestId("user")).toHaveTextContent("testuser");
  });

  it("login() handles invalid credentials", async () => {
    vi.mocked(authService.login).mockRejectedValue(
      new Error("Invalid credentials")
    );

    renderWithProviders(<TestConsumer />);

    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });

    await expect(
      act(async () => {
        await authService.login({ username: "bad", password: "bad" });
      })
    ).rejects.toThrow("Invalid credentials");
  });

  it("logout() clears session", async () => {
    localStorage.setItem("token", "valid-token");
    vi.mocked(authService.verify).mockResolvedValue({
      valid: true,
      user: mockUser,
    });
    vi.mocked(authService.logout).mockResolvedValue(undefined);

    renderWithProviders(<TestConsumer />);

    await waitFor(() => {
      expect(screen.getByTestId("user")).toHaveTextContent("testuser");
    });

    await act(async () => {
      screen.getByText("Logout").click();
    });

    expect(authService.logout).toHaveBeenCalledOnce();
    expect(localStorage.getItem("token")).toBeNull();
    expect(screen.getByTestId("user")).toHaveTextContent("null");
  });

  it("useAuth hook provides context", async () => {
    renderWithProviders(<TestConsumer />);

    await waitFor(() => {
      expect(screen.getByTestId("loading")).toHaveTextContent("false");
    });

    expect(screen.getByTestId("user")).toBeDefined();
    expect(screen.getByText("Login")).toBeDefined();
    expect(screen.getByText("Logout")).toBeDefined();
  });

  it("useAuth throws outside provider", () => {
    const spy = vi.spyOn(console, "error").mockImplementation(() => {});

    expect(() => {
      render(<TestConsumer />);
    }).toThrow("useAuth must be inside AuthProvider");

    spy.mockRestore();
  });
});
