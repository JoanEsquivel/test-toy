import { useEffect, useRef, useId, type InputHTMLAttributes } from "react";
import { cn } from "@/lib/utils";

export interface CheckboxProps
  extends Omit<InputHTMLAttributes<HTMLInputElement>, "type"> {
  label: string;
  indeterminate?: boolean;
  ref?: React.Ref<HTMLInputElement>;
}

export function Checkbox({
  label,
  indeterminate = false,
  disabled = false,
  className,
  id,
  ref,
  "aria-describedby": ariaDescribedBy,
  "aria-invalid": ariaInvalid,
  ...props
}: CheckboxProps) {
  const internalRef = useRef<HTMLInputElement>(null);
  const generatedId = useId();
  const inputId = id ?? generatedId;

  // Merge external ref with internal ref
  useEffect(() => {
    if (ref) {
      if (typeof ref === "function") {
        ref(internalRef.current);
      } else {
        (ref as React.MutableRefObject<HTMLInputElement | null>).current =
          internalRef.current;
      }
    }
  }, [ref]);

  // Set indeterminate property imperatively
  useEffect(() => {
    if (internalRef.current) {
      internalRef.current.indeterminate = indeterminate;
    }
  }, [indeterminate]);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <input
        {...props}
        ref={internalRef}
        type="checkbox"
        id={inputId}
        disabled={disabled}
        aria-checked={indeterminate ? "mixed" : undefined}
        aria-describedby={ariaDescribedBy}
        aria-invalid={ariaInvalid}
        data-testid="checkbox-input"
        className={cn(
          "h-4 w-4 rounded-sm border border-border accent-primary",
          "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-ring",
          disabled && "cursor-not-allowed opacity-50"
        )}
      />
      <label
        htmlFor={inputId}
        data-testid="checkbox-label"
        className={cn(
          "text-sm leading-none text-foreground",
          disabled && "cursor-not-allowed opacity-50"
        )}
      >
        {label}
      </label>
    </div>
  );
}
