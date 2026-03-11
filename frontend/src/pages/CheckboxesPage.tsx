import { useState, useCallback } from "react";
import { Checkbox } from "@/components/ui/Checkbox";

export function CheckboxesPage() {
  // Default checkbox
  const [defaultChecked, setDefaultChecked] = useState(false);

  // Prechecked checkbox
  const [prechecked, setPrechecked] = useState(true);

  // Select All group
  const [items, setItems] = useState([false, false, false]);

  const allChecked = items.every(Boolean);
  const noneChecked = items.every((v) => !v);
  const indeterminate = !allChecked && !noneChecked;

  const handleSelectAll = useCallback(() => {
    if (allChecked) {
      setItems([false, false, false]);
    } else {
      setItems([true, true, true]);
    }
  }, [allChecked]);

  const handleItemChange = useCallback((index: number) => {
    setItems((prev) => {
      const next = [...prev];
      next[index] = !next[index];
      return next;
    });
  }, []);

  // Terms checkbox + form
  const [termsChecked, setTermsChecked] = useState(false);
  const [termsError, setTermsError] = useState(false);

  const handleFormSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!termsChecked) {
      setTermsError(true);
      return;
    }
    setTermsError(false);
  };

  // Described checkbox
  const [describedChecked, setDescribedChecked] = useState(false);

  return (
    <div data-testid="checkboxes-page">
      <h1 className="text-3xl font-bold text-foreground mb-6">Checkboxes</h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Default */}
        <div
          data-testid="elements-checkbox-default"
          className="rounded-lg border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold mb-3">Default Checkbox</h2>
          <Checkbox
            id="default-checkbox"
            label="Toggle me"
            checked={defaultChecked}
            onChange={() => setDefaultChecked((v) => !v)}
          />
        </div>

        {/* Prechecked */}
        <div
          data-testid="elements-checkbox-prechecked"
          className="rounded-lg border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold mb-3">Prechecked Checkbox</h2>
          <Checkbox
            id="prechecked-checkbox"
            label="Already checked"
            checked={prechecked}
            onChange={() => setPrechecked((v) => !v)}
          />
        </div>

        {/* Disabled */}
        <div
          data-testid="elements-checkbox-disabled"
          className="rounded-lg border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold mb-3">Disabled Checkbox</h2>
          <Checkbox
            id="disabled-checkbox"
            label="Cannot interact"
            checked={false}
            disabled
            onChange={() => {}}
          />
        </div>

        {/* Disabled + Checked */}
        <div
          data-testid="elements-checkbox-disabled-checked"
          className="rounded-lg border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold mb-3">
            Disabled Checked Checkbox
          </h2>
          <Checkbox
            id="disabled-checked-checkbox"
            label="Checked but disabled"
            checked={true}
            disabled
            onChange={() => {}}
          />
        </div>

        {/* Select All */}
        <div
          data-testid="elements-checkbox-select-all-group"
          className="rounded-lg border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold mb-3">Select All Group</h2>
          <div data-testid="elements-checkbox-select-all" className="mb-2">
            <Checkbox
              id="select-all-checkbox"
              label="Select All"
              checked={allChecked}
              indeterminate={indeterminate}
              onChange={handleSelectAll}
            />
          </div>
          <div className="ml-6 space-y-1">
            {items.map((checked, i) => (
              <div
                key={i}
                data-testid={`elements-checkbox-item-${i + 1}`}
              >
                <Checkbox
                  id={`item-checkbox-${i + 1}`}
                  label={`Item ${i + 1}`}
                  checked={checked}
                  onChange={() => handleItemChange(i)}
                />
              </div>
            ))}
          </div>
        </div>

        {/* Terms */}
        <div
          data-testid="elements-checkbox-terms"
          className="rounded-lg border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold mb-3">Terms Checkbox</h2>
          <form onSubmit={handleFormSubmit} data-testid="terms-form">
            <Checkbox
              id="terms-checkbox"
              label="I agree to the terms and conditions"
              checked={termsChecked}
              onChange={() => {
                setTermsChecked((v) => !v);
                setTermsError(false);
              }}
              aria-invalid={termsError || undefined}
              aria-describedby={termsError ? "terms-error" : undefined}
            />
            {termsError && (
              <p id="terms-error" className="text-sm text-red-500 mt-1">
                You must accept the terms to continue.
              </p>
            )}
            <button
              type="submit"
              className="mt-3 rounded-md bg-primary px-4 py-2 text-sm text-primary-foreground hover:bg-primary/90"
            >
              Submit
            </button>
          </form>
        </div>

        {/* Described */}
        <div
          data-testid="elements-checkbox-described"
          className="rounded-lg border border-border bg-card p-6 shadow-sm"
        >
          <h2 className="text-lg font-semibold mb-3">Described Checkbox</h2>
          <Checkbox
            id="described-checkbox"
            label="Subscribe to newsletter"
            checked={describedChecked}
            onChange={() => setDescribedChecked((v) => !v)}
            aria-describedby="described-checkbox-help"
          />
          <p
            id="described-checkbox-help"
            className="text-sm text-muted-foreground mt-1 ml-6"
          >
            You will receive weekly updates about our product.
          </p>
        </div>
      </div>
    </div>
  );
}
