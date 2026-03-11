import { useState, useCallback } from "react";
import { Button } from "@/components/ui/Button";
import { Heart, Loader2 } from "lucide-react";

export function ButtonsPage() {
  const [primaryMsg, setPrimaryMsg] = useState("");
  const [secondaryMsg, setSecondaryMsg] = useState("");
  const [outlineMsg, setOutlineMsg] = useState("");
  const [destructiveMsg, setDestructiveMsg] = useState("");
  const [loadingState, setLoadingState] = useState<"idle" | "loading" | "done">("idle");
  const [counter, setCounter] = useState(0);
  const [toggled, setToggled] = useState(false);

  const handleLoading = useCallback(() => {
    if (loadingState === "loading") return;
    setLoadingState("loading");
    setTimeout(() => {
      setLoadingState("done");
    }, 2000);
  }, [loadingState]);

  return (
    <div data-testid="buttons-page" className="space-y-6">
      <h1 className="text-2xl font-bold text-foreground">Buttons</h1>

      <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {/* Primary */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-muted-foreground">Primary</h2>
          <Button
            data-testid="elements-button-primary"
            variant="default"
            onClick={() => setPrimaryMsg("Primary clicked!")}
          >
            Primary
          </Button>
          <div aria-live="polite" className="mt-2 text-sm text-foreground">
            {primaryMsg}
          </div>
        </div>

        {/* Secondary */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-muted-foreground">Secondary</h2>
          <Button
            data-testid="elements-button-secondary"
            variant="secondary"
            onClick={() => setSecondaryMsg("Secondary clicked!")}
          >
            Secondary
          </Button>
          <div aria-live="polite" className="mt-2 text-sm text-foreground">
            {secondaryMsg}
          </div>
        </div>

        {/* Outline */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-muted-foreground">Outline</h2>
          <Button
            data-testid="elements-button-outline"
            variant="outline"
            onClick={() => setOutlineMsg("Outline clicked!")}
          >
            Outline
          </Button>
          <div aria-live="polite" className="mt-2 text-sm text-foreground">
            {outlineMsg}
          </div>
        </div>

        {/* Destructive */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-muted-foreground">Destructive</h2>
          <Button
            data-testid="elements-button-destructive"
            variant="destructive"
            onClick={() => setDestructiveMsg("Are you sure?")}
          >
            Destructive
          </Button>
          <div aria-live="polite" className="mt-2 text-sm text-foreground">
            {destructiveMsg}
          </div>
        </div>

        {/* Loading */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-muted-foreground">Loading</h2>
          <Button
            data-testid="elements-button-loading"
            variant="default"
            disabled={loadingState === "loading"}
            onClick={handleLoading}
          >
            {loadingState === "loading" && (
              <Loader2 data-testid="loading-spinner" className="h-4 w-4 animate-spin" />
            )}
            {loadingState === "loading" ? "Loading…" : "Load"}
          </Button>
          <div aria-live="polite" className="mt-2 text-sm text-foreground">
            {loadingState === "done" ? "Done!" : ""}
          </div>
        </div>

        {/* Disabled */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-muted-foreground">Disabled</h2>
          <Button
            data-testid="elements-button-disabled"
            variant="default"
            disabled
            aria-disabled="true"
          >
            Disabled
          </Button>
        </div>

        {/* Icon */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-muted-foreground">Icon</h2>
          <Button data-testid="elements-button-icon" variant="default">
            <Heart data-testid="icon-heart" className="h-4 w-4" />
            Favorite
          </Button>
        </div>

        {/* Counter */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-muted-foreground">Counter</h2>
          <Button
            data-testid="elements-button-counter"
            variant="default"
            onClick={() => setCounter((c) => c + 1)}
          >
            Count: {counter}
          </Button>
          <div aria-live="polite" className="mt-2 text-sm text-foreground">
            {counter > 0 ? `Clicked ${counter} time${counter !== 1 ? "s" : ""}` : ""}
          </div>
        </div>

        {/* Toggle */}
        <div className="rounded-lg border border-border bg-card p-6 shadow-sm">
          <h2 className="mb-4 text-sm font-semibold text-muted-foreground">Toggle</h2>
          <Button
            data-testid="elements-button-toggle"
            variant={toggled ? "default" : "outline"}
            aria-pressed={toggled}
            onClick={() => setToggled((t) => !t)}
          >
            {toggled ? "ON" : "OFF"}
          </Button>
          <div aria-live="polite" className="mt-2 text-sm text-foreground">
            {toggled ? "Toggled on" : ""}
          </div>
        </div>
      </div>
    </div>
  );
}
