import { render, screen } from "@testing-library/react";
import { createRef } from "react";
import { Label } from "@/components/ui/Label";

describe("Label", () => {
  it("renders a label element", () => {
    render(<Label data-testid="label">Username</Label>);
    const label = screen.getByTestId("label");
    expect(label).toBeInTheDocument();
    expect(label.tagName).toBe("LABEL");
    expect(label).toHaveTextContent("Username");
  });

  it("associates with an input via htmlFor", () => {
    render(
      <>
        <Label data-testid="label" htmlFor="name-input">
          Name
        </Label>
        <input id="name-input" />
      </>
    );
    const label = screen.getByTestId("label");
    expect(label).toHaveAttribute("for", "name-input");
    // Clicking label should focus the associated input
    expect(screen.getByLabelText("Name")).toBeInTheDocument();
  });

  it("merges custom className", () => {
    render(
      <Label data-testid="label-custom" className="my-label-class">
        Custom
      </Label>
    );
    expect(screen.getByTestId("label-custom").className).toContain(
      "my-label-class"
    );
  });

  it("supports ref prop", () => {
    const ref = createRef<HTMLLabelElement>();
    render(
      <Label data-testid="label-ref" ref={ref}>
        Ref
      </Label>
    );
    expect(ref.current).toBeInstanceOf(HTMLLabelElement);
    expect(ref.current).toBe(screen.getByTestId("label-ref"));
  });

  it("passes through HTML label attributes", () => {
    render(
      <Label data-testid="label-attrs" id="my-label">
        Attrs
      </Label>
    );
    expect(screen.getByTestId("label-attrs")).toHaveAttribute("id", "my-label");
  });
});
