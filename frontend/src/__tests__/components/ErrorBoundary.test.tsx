import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { ErrorBoundary } from "@/components/ErrorBoundary";

// A component that throws an error on demand
function ThrowingComponent({ shouldThrow }: { shouldThrow: boolean }) {
  if (shouldThrow) {
    throw new Error("Test error");
  }
  return <div>Child content</div>;
}

describe("ErrorBoundary", () => {
  // Suppress console.error for expected errors in tests
  const originalConsoleError = console.error;
  beforeEach(() => {
    console.error = vi.fn();
  });
  afterEach(() => {
    console.error = originalConsoleError;
  });

  it("renders children when no error", () => {
    render(
      <ErrorBoundary>
        <ThrowingComponent shouldThrow={false} />
      </ErrorBoundary>
    );

    expect(screen.getByText("Child content")).toBeInTheDocument();
    expect(screen.queryByTestId("error-boundary")).not.toBeInTheDocument();
  });

  it("shows error message when child throws", () => {
    render(
      <ErrorBoundary>
        <ThrowingComponent shouldThrow={true} />
      </ErrorBoundary>
    );

    expect(screen.getByTestId("error-boundary")).toBeInTheDocument();
    expect(screen.getByText("Something went wrong")).toBeInTheDocument();
    expect(screen.getByText("Test error")).toBeInTheDocument();
    expect(screen.queryByText("Child content")).not.toBeInTheDocument();
  });

  it("'Try again' button resets error state", async () => {
    const user = userEvent.setup();

    // We need a way to control whether the child throws.
    // We'll use a wrapper that reads from a mutable ref.
    let shouldThrow = true;

    function ControlledThrower() {
      if (shouldThrow) {
        throw new Error("Test error");
      }
      return <div>Child content</div>;
    }

    const { rerender } = render(
      <ErrorBoundary>
        <ControlledThrower />
      </ErrorBoundary>
    );

    // Error boundary should be showing
    expect(screen.getByTestId("error-boundary")).toBeInTheDocument();

    // Stop throwing before clicking retry
    shouldThrow = false;

    await user.click(screen.getByTestId("error-boundary-retry"));

    // After retry, children should render again
    // We need to rerender to pick up the new shouldThrow value
    // Actually, setState in ErrorBoundary triggers a re-render of children automatically
    expect(screen.getByText("Child content")).toBeInTheDocument();
    expect(screen.queryByTestId("error-boundary")).not.toBeInTheDocument();
  });
});
