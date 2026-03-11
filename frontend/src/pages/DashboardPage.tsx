import { Link } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export function DashboardPage() {
  const { user } = useAuth();

  return (
    <div data-testid="dashboard-page">
      <h1 data-testid="dashboard-heading" className="text-3xl font-bold text-foreground mb-2">
        Dashboard
      </h1>
      <p className="text-muted-foreground mb-8">
        Welcome back, {user?.displayName}!
      </p>

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
        <Link
          to="/elements/buttons"
          data-testid="dashboard-card-elements"
          className="block rounded-lg border border-border bg-card text-card-foreground p-6 shadow-sm hover:shadow-md hover:border-primary transition-all"
        >
          <h2 className="text-xl font-semibold mb-2">Elements</h2>
          <p className="text-muted-foreground">Explore UI element examples</p>
        </Link>

        <Link
          to="/todos"
          data-testid="dashboard-card-todos"
          className="block rounded-lg border border-border bg-card text-card-foreground p-6 shadow-sm hover:shadow-md hover:border-primary transition-all"
        >
          <h2 className="text-xl font-semibold mb-2">Todos</h2>
          <p className="text-muted-foreground">Manage your todo list</p>
        </Link>
      </div>
    </div>
  );
}
