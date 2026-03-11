import { render, screen } from "@testing-library/react";
import { Skeleton } from "@/components/ui/Skeleton";

describe("Skeleton", () => {
  it("renders with default classes", () => {
    render(<Skeleton data-testid="skeleton" />);
    const el = screen.getByTestId("skeleton");
    expect(el).toBeInTheDocument();
    expect(el.className).toContain("animate-pulse");
    expect(el.className).toContain("bg-muted");
    expect(el.className).toContain("rounded-md");
  });

  it("accepts custom className", () => {
    render(<Skeleton data-testid="skeleton" className="h-10 w-full" />);
    const el = screen.getByTestId("skeleton");
    expect(el.className).toContain("h-10");
    expect(el.className).toContain("w-full");
    expect(el.className).toContain("animate-pulse");
  });

  it("applies width and height via style", () => {
    render(<Skeleton data-testid="skeleton" width="100px" height="20px" />);
    const el = screen.getByTestId("skeleton");
    expect(el.style.width).toBe("100px");
    expect(el.style.height).toBe("20px");
  });

  it("renders as a div element", () => {
    render(<Skeleton data-testid="skeleton" />);
    const el = screen.getByTestId("skeleton");
    expect(el.tagName).toBe("DIV");
  });
});
