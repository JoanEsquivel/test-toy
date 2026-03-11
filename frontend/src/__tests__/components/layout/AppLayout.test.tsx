import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect, vi, beforeEach } from "vitest";
import { useAuth } from "@/context/AuthContext";
import { AppLayout } from "@/components/layout/AppLayout";

const mockLogout = vi.fn();

vi.mock("@/context/AuthContext", () => ({
  useAuth: vi.fn(() => ({
    user: { id: "1", username: "testuser", displayName: "Test User" },
    isLoading: false,
    login: vi.fn(),
    logout: mockLogout,
  })),
}));

function renderLayout(outletContent?: string) {
  return render(
    <MemoryRouter initialEntries={["/"]}>
      <Routes>
        <Route path="/" element={<AppLayout />}>
          <Route
            index
            element={<div data-testid="child-route">{outletContent ?? "Child content"}</div>}
          />
        </Route>
      </Routes>
    </MemoryRouter>
  );
}

describe("AppLayout", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("renders with all sections (header, nav, main)", () => {
    renderLayout();

    expect(screen.getByTestId("app-layout")).toBeInTheDocument();
    expect(screen.getByTestId("app-header")).toBeInTheDocument();
    expect(screen.getByRole("navigation", { name: "Main navigation" })).toBeInTheDocument();
    expect(screen.getByRole("main")).toBeInTheDocument();
  });

  it("has a skip link that targets #main-content", () => {
    renderLayout();

    const skipLink = screen.getByText("Skip to main content");
    expect(skipLink).toBeInTheDocument();
    expect(skipLink).toHaveAttribute("href", "#main-content");

    const main = screen.getByRole("main");
    expect(main).toHaveAttribute("id", "main-content");
  });

  it("displays user displayName and logout button in header", () => {
    renderLayout();

    expect(screen.getByText("Test User")).toBeInTheDocument();
    expect(screen.getByTestId("app-logout-button")).toBeInTheDocument();
    expect(screen.getByTestId("app-logout-button")).toHaveTextContent("Logout");
  });

  it("calls logout when logout button is clicked", async () => {
    const user = userEvent.setup();
    renderLayout();

    await user.click(screen.getByTestId("app-logout-button"));

    expect(mockLogout).toHaveBeenCalledTimes(1);
  });

  it("renders child routes via Outlet", () => {
    renderLayout("Hello from child");

    expect(screen.getByTestId("child-route")).toBeInTheDocument();
    expect(screen.getByText("Hello from child")).toBeInTheDocument();
  });

  it("does not display user name when user is null", () => {
    vi.mocked(useAuth).mockReturnValue({
      user: null,
      isLoading: false,
      login: vi.fn(),
      logout: mockLogout,
    });

    renderLayout();

    expect(screen.queryByText("Test User")).not.toBeInTheDocument();
    expect(screen.getByTestId("app-logout-button")).toBeInTheDocument();
  });
});
