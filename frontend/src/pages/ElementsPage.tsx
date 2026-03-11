import { Outlet } from "react-router-dom";

export function ElementsPage() {
  return (
    <div data-testid="elements-page">
      <h1 className="text-3xl font-bold text-foreground mb-6">Elements</h1>
      <Outlet />
    </div>
  );
}
