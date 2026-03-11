import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { describe, it, expect } from "vitest";
import { Sidebar } from "@/components/layout/Sidebar";

function renderSidebar(initialRoute = "/") {
  return render(
    <MemoryRouter initialEntries={[initialRoute]}>
      <Routes>
        <Route path="*" element={<Sidebar />} />
      </Routes>
    </MemoryRouter>
  );
}

describe("Sidebar", () => {
  it("renders all nav items with correct data-testids", () => {
    renderSidebar();

    expect(screen.getByTestId("nav-menu-dashboard")).toBeInTheDocument();
    expect(screen.getByTestId("nav-menu-elements")).toBeInTheDocument();
    expect(screen.getByTestId("nav-menu-todos")).toBeInTheDocument();
  });

  it("Elements submenu expands and collapses on click with aria-expanded", async () => {
    const user = userEvent.setup();
    renderSidebar();

    const elementsButton = screen.getByTestId("nav-menu-elements");

    // Initially collapsed
    expect(elementsButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("nav-submenu-buttons")).not.toBeInTheDocument();
    expect(screen.queryByTestId("nav-submenu-checkboxes")).not.toBeInTheDocument();

    // Click to expand
    await user.click(elementsButton);
    expect(elementsButton).toHaveAttribute("aria-expanded", "true");
    expect(screen.getByTestId("nav-submenu-buttons")).toBeInTheDocument();
    expect(screen.getByTestId("nav-submenu-checkboxes")).toBeInTheDocument();

    // Click to collapse
    await user.click(elementsButton);
    expect(elementsButton).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByTestId("nav-submenu-buttons")).not.toBeInTheDocument();
  });

  it("active page gets aria-current='page' when on /dashboard", () => {
    renderSidebar("/dashboard");

    const dashboardLink = screen.getByTestId("nav-menu-dashboard");
    expect(dashboardLink).toHaveAttribute("aria-current", "page");

    // Todos should not be active
    const todosLink = screen.getByTestId("nav-menu-todos");
    expect(todosLink).not.toHaveAttribute("aria-current", "page");
  });

  it("Elements auto-expands when on /elements/buttons route", () => {
    renderSidebar("/elements/buttons");

    const elementsButton = screen.getByTestId("nav-menu-elements");
    expect(elementsButton).toHaveAttribute("aria-expanded", "true");

    const buttonsLink = screen.getByTestId("nav-submenu-buttons");
    expect(buttonsLink).toBeInTheDocument();
    expect(buttonsLink).toHaveAttribute("aria-current", "page");
  });

  it("toggles Elements menu with Enter and Space keys", async () => {
    const user = userEvent.setup();
    renderSidebar();

    const elementsButton = screen.getByTestId("nav-menu-elements");

    // Focus the button
    elementsButton.focus();

    // Press Enter to expand
    await user.keyboard("{Enter}");
    expect(elementsButton).toHaveAttribute("aria-expanded", "true");

    // Press Enter to collapse
    await user.keyboard("{Enter}");
    expect(elementsButton).toHaveAttribute("aria-expanded", "false");

    // Press Space to expand
    await user.keyboard(" ");
    expect(elementsButton).toHaveAttribute("aria-expanded", "true");

    // Press Space to collapse
    await user.keyboard(" ");
    expect(elementsButton).toHaveAttribute("aria-expanded", "false");
  });

  it("navigation is in semantic <nav> with aria-label", () => {
    renderSidebar();

    const nav = screen.getByRole("navigation", { name: "Main navigation" });
    expect(nav).toBeInTheDocument();

    // Verify nav items are inside the nav element
    const dashboardLink = within(nav).getByTestId("nav-menu-dashboard");
    expect(dashboardLink).toBeInTheDocument();
  });
});
