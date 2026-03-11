import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { createRef } from "react";
import { Button } from "@/components/ui/Button";

describe("Button", () => {
  it("renders with default variant and size", () => {
    render(<Button data-testid="btn">Click me</Button>);
    const button = screen.getByTestId("btn");
    expect(button).toBeInTheDocument();
    expect(button).toHaveTextContent("Click me");
  });

  describe("variants", () => {
    const variants = [
      "default",
      "destructive",
      "outline",
      "secondary",
      "ghost",
      "link",
    ] as const;

    it.each(variants)("renders %s variant", (variant) => {
      render(
        <Button data-testid={`btn-${variant}`} variant={variant}>
          {variant}
        </Button>
      );
      expect(screen.getByTestId(`btn-${variant}`)).toBeInTheDocument();
    });
  });

  describe("sizes", () => {
    const sizes = ["default", "sm", "lg", "icon"] as const;

    it.each(sizes)("renders %s size", (size) => {
      render(
        <Button data-testid={`btn-${size}`} size={size}>
          {size}
        </Button>
      );
      expect(screen.getByTestId(`btn-${size}`)).toBeInTheDocument();
    });
  });

  it("renders in disabled state", () => {
    render(
      <Button data-testid="btn-disabled" disabled>
        Disabled
      </Button>
    );
    const button = screen.getByTestId("btn-disabled");
    expect(button).toBeDisabled();
  });

  it("does not fire onClick when disabled", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button data-testid="btn-disabled" disabled onClick={onClick}>
        Disabled
      </Button>
    );
    await user.click(screen.getByTestId("btn-disabled"));
    expect(onClick).not.toHaveBeenCalled();
  });

  it("merges custom className", () => {
    render(
      <Button data-testid="btn-custom" className="my-custom-class">
        Custom
      </Button>
    );
    const button = screen.getByTestId("btn-custom");
    expect(button.className).toContain("my-custom-class");
  });

  it("supports ref prop", () => {
    const ref = createRef<HTMLButtonElement>();
    render(
      <Button data-testid="btn-ref" ref={ref}>
        Ref
      </Button>
    );
    expect(ref.current).toBeInstanceOf(HTMLButtonElement);
    expect(ref.current).toBe(screen.getByTestId("btn-ref"));
  });

  it("fires onClick handler when clicked", async () => {
    const user = userEvent.setup();
    const onClick = vi.fn();
    render(
      <Button data-testid="btn-click" onClick={onClick}>
        Click
      </Button>
    );
    await user.click(screen.getByTestId("btn-click"));
    expect(onClick).toHaveBeenCalledTimes(1);
  });

  it("renders as a native button element", () => {
    render(<Button data-testid="btn-native">Native</Button>);
    const button = screen.getByTestId("btn-native");
    expect(button.tagName).toBe("BUTTON");
  });

  it("passes through HTML button attributes", () => {
    render(
      <Button data-testid="btn-attrs" type="submit" name="submit-btn">
        Submit
      </Button>
    );
    const button = screen.getByTestId("btn-attrs");
    expect(button).toHaveAttribute("type", "submit");
    expect(button).toHaveAttribute("name", "submit-btn");
  });
});
