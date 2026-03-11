import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { CheckboxesPage } from "@/pages/CheckboxesPage";

function renderPage() {
  return render(<CheckboxesPage />);
}

function getCheckboxIn(testId: string) {
  const container = screen.getByTestId(testId);
  return within(container).getByTestId("checkbox-input");
}

describe("CheckboxesPage", () => {
  it("renders with heading and data-testid", () => {
    renderPage();

    expect(screen.getByTestId("checkboxes-page")).toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(
      "Checkboxes"
    );
  });

  it("renders all 7 sections with correct data-testids", () => {
    renderPage();

    expect(screen.getByTestId("elements-checkbox-default")).toBeInTheDocument();
    expect(
      screen.getByTestId("elements-checkbox-prechecked")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("elements-checkbox-disabled")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("elements-checkbox-disabled-checked")
    ).toBeInTheDocument();
    expect(
      screen.getByTestId("elements-checkbox-select-all")
    ).toBeInTheDocument();
    expect(screen.getByTestId("elements-checkbox-item-1")).toBeInTheDocument();
    expect(screen.getByTestId("elements-checkbox-item-2")).toBeInTheDocument();
    expect(screen.getByTestId("elements-checkbox-item-3")).toBeInTheDocument();
    expect(screen.getByTestId("elements-checkbox-terms")).toBeInTheDocument();
    expect(
      screen.getByTestId("elements-checkbox-described")
    ).toBeInTheDocument();
  });

  it("default checkbox starts unchecked and toggles on click", async () => {
    const user = userEvent.setup();
    renderPage();

    const checkbox = getCheckboxIn("elements-checkbox-default");
    expect(checkbox).not.toBeChecked();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("prechecked checkbox starts checked", () => {
    renderPage();

    const checkbox = getCheckboxIn("elements-checkbox-prechecked");
    expect(checkbox).toBeChecked();
  });

  it("disabled checkbox is not interactive", async () => {
    const user = userEvent.setup();
    renderPage();

    const checkbox = getCheckboxIn("elements-checkbox-disabled");
    expect(checkbox).not.toBeChecked();
    expect(checkbox).toBeDisabled();

    await user.click(checkbox);
    expect(checkbox).not.toBeChecked();
  });

  it("disabled-checked checkbox is checked and not interactive", async () => {
    const user = userEvent.setup();
    renderPage();

    const checkbox = getCheckboxIn("elements-checkbox-disabled-checked");
    expect(checkbox).toBeChecked();
    expect(checkbox).toBeDisabled();

    await user.click(checkbox);
    expect(checkbox).toBeChecked();
  });

  describe("Select All group", () => {
    it("checking select-all checks all items", async () => {
      const user = userEvent.setup();
      renderPage();

      const selectAll = getCheckboxIn("elements-checkbox-select-all");
      const item1 = getCheckboxIn("elements-checkbox-item-1");
      const item2 = getCheckboxIn("elements-checkbox-item-2");
      const item3 = getCheckboxIn("elements-checkbox-item-3");

      expect(selectAll).not.toBeChecked();
      expect(item1).not.toBeChecked();

      await user.click(selectAll);

      expect(item1).toBeChecked();
      expect(item2).toBeChecked();
      expect(item3).toBeChecked();
    });

    it("unchecking select-all unchecks all items", async () => {
      const user = userEvent.setup();
      renderPage();

      const selectAll = getCheckboxIn("elements-checkbox-select-all");
      const item1 = getCheckboxIn("elements-checkbox-item-1");
      const item2 = getCheckboxIn("elements-checkbox-item-2");
      const item3 = getCheckboxIn("elements-checkbox-item-3");

      // Check all first
      await user.click(selectAll);
      expect(item1).toBeChecked();

      // Uncheck all
      await user.click(selectAll);
      expect(item1).not.toBeChecked();
      expect(item2).not.toBeChecked();
      expect(item3).not.toBeChecked();
    });

    it("partial selection shows indeterminate (aria-checked=mixed)", async () => {
      const user = userEvent.setup();
      renderPage();

      const selectAll = getCheckboxIn("elements-checkbox-select-all");
      const item1 = getCheckboxIn("elements-checkbox-item-1");

      // Check only one item
      await user.click(item1);

      expect(selectAll).toHaveAttribute("aria-checked", "mixed");
    });

    it("all items checked manually sets select-all to checked", async () => {
      const user = userEvent.setup();
      renderPage();

      const selectAll = getCheckboxIn("elements-checkbox-select-all");
      const item1 = getCheckboxIn("elements-checkbox-item-1");
      const item2 = getCheckboxIn("elements-checkbox-item-2");
      const item3 = getCheckboxIn("elements-checkbox-item-3");

      await user.click(item1);
      await user.click(item2);
      await user.click(item3);

      expect(selectAll).toBeChecked();
      expect(selectAll).not.toHaveAttribute("aria-checked", "mixed");
    });
  });

  describe("Terms checkbox", () => {
    it("prevents form submission when terms are unchecked", async () => {
      const user = userEvent.setup();
      renderPage();

      const submitButton = within(
        screen.getByTestId("elements-checkbox-terms")
      ).getByRole("button", { name: /submit/i });

      await user.click(submitButton);

      expect(screen.getByText(/you must accept the terms/i)).toBeInTheDocument();
    });

    it("allows form submission when terms are checked", async () => {
      const user = userEvent.setup();
      renderPage();

      const checkbox = getCheckboxIn("elements-checkbox-terms");
      const submitButton = within(
        screen.getByTestId("elements-checkbox-terms")
      ).getByRole("button", { name: /submit/i });

      await user.click(checkbox);
      await user.click(submitButton);

      expect(
        screen.queryByText(/you must accept the terms/i)
      ).not.toBeInTheDocument();
    });
  });

  it("described checkbox has aria-describedby pointing to visible description", () => {
    renderPage();

    const checkbox = getCheckboxIn("elements-checkbox-described");
    expect(checkbox).toHaveAttribute("aria-describedby", "described-checkbox-help");

    const description = document.getElementById("described-checkbox-help");
    expect(description).toBeInTheDocument();
    expect(description).toHaveTextContent(
      "You will receive weekly updates about our product."
    );
  });
});
