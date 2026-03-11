import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Checkbox } from "@/components/ui/Checkbox";

describe("Checkbox", () => {
  it("toggles checked state on click", async () => {
    const user = userEvent.setup();

    render(<Checkbox label="Accept terms" />);

    const input = screen.getByTestId("checkbox-input");
    expect(input).not.toBeChecked();

    await user.click(input);
    expect(input).toBeChecked();

    await user.click(input);
    expect(input).not.toBeChecked();
  });

  it("renders indeterminate state with aria-checked mixed", () => {
    render(<Checkbox label="Select all" indeterminate />);

    const input = screen.getByTestId("checkbox-input");
    expect(input).toHaveAttribute("aria-checked", "mixed");
    expect((input as HTMLInputElement).indeterminate).toBe(true);
  });

  it("does not have aria-checked when not indeterminate", () => {
    render(<Checkbox label="Normal checkbox" />);

    const input = screen.getByTestId("checkbox-input");
    expect(input).not.toHaveAttribute("aria-checked");
  });

  it("prevents interaction when disabled", async () => {
    const user = userEvent.setup();

    render(<Checkbox label="Disabled option" disabled />);

    const input = screen.getByTestId("checkbox-input");
    expect(input).toBeDisabled();
    expect(input).not.toBeChecked();

    await user.click(input);
    expect(input).not.toBeChecked();
  });

  it("supports aria-describedby attribute", () => {
    render(
      <Checkbox label="Username" aria-describedby="username-hint" />
    );

    const input = screen.getByTestId("checkbox-input");
    expect(input).toHaveAttribute("aria-describedby", "username-hint");
  });

  it("supports aria-invalid attribute", () => {
    render(<Checkbox label="Required field" aria-invalid="true" />);

    const input = screen.getByTestId("checkbox-input");
    expect(input).toHaveAttribute("aria-invalid", "true");
  });

  it("toggles with Space key (native keyboard behavior)", async () => {
    const user = userEvent.setup();

    render(<Checkbox label="Keyboard toggle" />);

    const input = screen.getByTestId("checkbox-input");
    input.focus();

    await user.keyboard(" ");
    expect(input).toBeChecked();

    await user.keyboard(" ");
    expect(input).not.toBeChecked();
  });

  it("associates label with input via htmlFor", () => {
    render(<Checkbox label="My checkbox" />);

    const label = screen.getByTestId("checkbox-label");
    const input = screen.getByTestId("checkbox-input");

    expect(label).toHaveAttribute("for", input.id);
  });

  it("clicking the label toggles the checkbox", async () => {
    const user = userEvent.setup();

    render(<Checkbox label="Click my label" />);

    const label = screen.getByTestId("checkbox-label");
    const input = screen.getByTestId("checkbox-input");

    expect(input).not.toBeChecked();
    await user.click(label);
    expect(input).toBeChecked();
  });

  it("uses native input type checkbox", () => {
    render(<Checkbox label="Native checkbox" />);

    const input = screen.getByTestId("checkbox-input");
    expect(input.tagName).toBe("INPUT");
    expect(input).toHaveAttribute("type", "checkbox");
  });
});
