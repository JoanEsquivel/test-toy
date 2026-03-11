import { type ReactNode, useState, useEffect } from "react";
import { ChevronRight } from "lucide-react";

interface NavMenuProps {
  label: string;
  testId: string;
  children: ReactNode;
  defaultExpanded?: boolean;
  isActive?: boolean;
}

export function NavMenu({
  label,
  testId,
  children,
  defaultExpanded = false,
  isActive = false,
}: NavMenuProps) {
  const [expanded, setExpanded] = useState(defaultExpanded || isActive);

  useEffect(() => {
    if (isActive || defaultExpanded) {
      setExpanded(true);
    }
  }, [isActive, defaultExpanded]);

  return (
    <div>
      <button
        type="button"
        data-testid={testId}
        aria-expanded={expanded}
        onClick={() => setExpanded((prev) => !prev)}
        className="flex w-full items-center justify-between rounded-md px-3 py-2 text-sm font-medium text-foreground hover:bg-accent"
      >
        <span>{label}</span>
        <ChevronRight
          className={`h-4 w-4 transition-transform duration-200 ${
            expanded ? "rotate-90" : ""
          }`}
          aria-hidden="true"
        />
      </button>
      {expanded && (
        <div className="ml-4 mt-1 space-y-1">{children}</div>
      )}
    </div>
  );
}
