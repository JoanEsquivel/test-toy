import { render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { DashboardPage } from "@/pages/DashboardPage";

vi.mock("@/context/AuthContext", () => ({
  useAuth: vi.fn(() => ({
    user: { id: "1", username: "testuser", displayName: "Test User" },
    isLoading: false,
    login: vi.fn(),
    logout: vi.fn(),
  })),
}));

function renderDashboard() {
  return render(
    <MemoryRouter>
      <DashboardPage />
    </MemoryRouter>
  );
}

describe("DashboardPage", () => {
  it("renders with heading and data-testid", () => {
    renderDashboard();

    expect(screen.getByTestId("dashboard-page")).toBeInTheDocument();
    expect(screen.getByTestId("dashboard-heading")).toBeInTheDocument();
    expect(screen.getByTestId("dashboard-heading")).toHaveTextContent("Dashboard");
  });

  it("shows welcome message with user displayName", () => {
    renderDashboard();

    expect(screen.getByText("Welcome back, Test User!")).toBeInTheDocument();
  });

  it("renders quick-link cards with correct data-testids and links", () => {
    renderDashboard();

    const elementsCard = screen.getByTestId("dashboard-card-elements");
    expect(elementsCard).toBeInTheDocument();
    expect(elementsCard).toHaveAttribute("href", "/elements/buttons");

    const todosCard = screen.getByTestId("dashboard-card-todos");
    expect(todosCard).toBeInTheDocument();
    expect(todosCard).toHaveAttribute("href", "/todos");
  });
});
