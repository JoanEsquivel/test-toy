import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { Input } from "@/components/ui/Input";

describe("Input", () => {
  it("renders a text input by default", () => {
    render(<Input data-testid="input" />);
    const input = screen.getByTestId("input");
    expect(input).toBeInTheDocument();
    expect(input.tagName).toBe("INPUT");
  });

  it("renders with a specific type", () => {
    render(<Input data-testid="input-pw" type="password" />);
    expect(screen.getByTestId("input-pw")).toHaveAttribute("type", "password");
  });

  it("accepts user input", async () => {
    const user = userEvent.setup();
    render(<Input data-testid="input-type" />);
    const input = screen.getByTestId("input-type");
    await user.type(input, "hello");
    expect(input).toHaveValue("hello");
  });

  it("renders in disabled state", () => {
    render(<Input data-testid="input-disabled" disabled />);
    expect(screen.getByTestId("input-disabled")).toBeDisabled();
  });

  it("merges custom className", () => {
    render(<Input data-testid="input-custom" className="my-class" />);
    expect(screen.getByTestId("input-custom").className).toContain("my-class");
  });

  it("supports ref prop", () => {
    const ref = createRef<HTMLInputElement>();
    render(<Input data-testid="input-ref" ref={ref} />);
    expect(ref.current).toBeInstanceOf(HTMLInputElement);
    expect(ref.current).toBe(screen.getByTestId("input-ref"));
  });

  it("shows error state via aria-invalid", () => {
    render(<Input data-testid="input-error" aria-invalid="true" />);
    const input = screen.getByTestId("input-error");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("renders with placeholder", () => {
    render(<Input data-testid="input-ph" placeholder="Enter text..." />);
    expect(screen.getByPlaceholderText("Enter text...")).toBeInTheDocument();
  });

  it("passes through HTML input attributes", () => {
    render(
      <Input data-testid="input-attrs" name="email" required />
    );
    const input = screen.getByTestId("input-attrs");
    expect(input).toHaveAttribute("name", "email");
    expect(input).toBeRequired();
  });
});
