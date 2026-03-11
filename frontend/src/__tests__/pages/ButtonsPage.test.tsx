import { render, screen, act, fireEvent } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ButtonsPage } from "@/pages/ButtonsPage";

function renderPage() {
  return render(<ButtonsPage />);
}

describe("ButtonsPage", () => {
  afterEach(() => {
    vi.useRealTimers();
  });

  it("renders with heading and data-testid", () => {
    renderPage();
    expect(screen.getByTestId("buttons-page")).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Buttons" })).toBeInTheDocument();
  });

  it("renders all 9 buttons with correct data-testids", () => {
    renderPage();
    const ids = [
      "elements-button-primary",
      "elements-button-secondary",
      "elements-button-outline",
      "elements-button-destructive",
      "elements-button-loading",
      "elements-button-disabled",
      "elements-button-icon",
      "elements-button-counter",
      "elements-button-toggle",
    ];
    for (const id of ids) {
      expect(screen.getByTestId(id)).toBeInTheDocument();
    }
  });

  it("primary button click shows success message", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByTestId("elements-button-primary"));
    expect(screen.getByText("Primary clicked!")).toBeInTheDocument();
  });

  it("secondary button click shows success message", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByTestId("elements-button-secondary"));
    expect(screen.getByText("Secondary clicked!")).toBeInTheDocument();
  });

  it("outline button click shows success message", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByTestId("elements-button-outline"));
    expect(screen.getByText("Outline clicked!")).toBeInTheDocument();
  });

  it("destructive button click shows confirmation message", async () => {
    const user = userEvent.setup();
    renderPage();
    await user.click(screen.getByTestId("elements-button-destructive"));
    expect(screen.getByText("Are you sure?")).toBeInTheDocument();
  });

  it("loading button: click → disabled + spinner → Done!", async () => {
    vi.useFakeTimers();
    renderPage();

    const btn = screen.getByTestId("elements-button-loading");
    fireEvent.click(btn);

    expect(btn).toBeDisabled();
    expect(screen.getByTestId("loading-spinner")).toBeInTheDocument();

    await act(async () => {
      vi.advanceTimersByTime(2000);
    });

    expect(screen.getByText("Done!")).toBeInTheDocument();
    expect(btn).not.toBeDisabled();
  });

  it("disabled button is not clickable", () => {
    renderPage();
    const btn = screen.getByTestId("elements-button-disabled");
    expect(btn).toBeDisabled();
    expect(btn).toHaveAttribute("aria-disabled", "true");
  });

  it("icon button has icon and text label", () => {
    renderPage();
    const btn = screen.getByTestId("elements-button-icon");
    expect(btn).toHaveTextContent("Favorite");
    expect(screen.getByTestId("icon-heart")).toBeInTheDocument();
  });

  it("counter increments on clicks", async () => {
    const user = userEvent.setup();
    renderPage();
    const btn = screen.getByTestId("elements-button-counter");

    expect(btn).toHaveTextContent("Count: 0");
    await user.click(btn);
    expect(btn).toHaveTextContent("Count: 1");
    await user.click(btn);
    expect(btn).toHaveTextContent("Count: 2");
    expect(screen.getByText("Clicked 2 times")).toBeInTheDocument();
  });

  it("toggle button flips aria-pressed", async () => {
    const user = userEvent.setup();
    renderPage();
    const btn = screen.getByTestId("elements-button-toggle");

    expect(btn).toHaveAttribute("aria-pressed", "false");
    await user.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "true");
    await user.click(btn);
    expect(btn).toHaveAttribute("aria-pressed", "false");
  });

  it("has aria-live regions for feedback messages", () => {
    renderPage();
    const liveRegions = document.querySelectorAll('[aria-live="polite"]');
    expect(liveRegions.length).toBeGreaterThanOrEqual(7);
  });
});
