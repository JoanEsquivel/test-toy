import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <div
      data-testid="not-found-page"
      className="flex min-h-screen flex-col items-center justify-center bg-background text-center"
    >
      <h1 className="text-4xl font-bold text-foreground mb-4">Page Not Found</h1>
      <p className="text-muted-foreground mb-8">
        The page you're looking for doesn't exist.
      </p>
      <Link
        to="/dashboard"
        className="rounded-md bg-primary px-6 py-2 text-white hover:opacity-90 transition-opacity"
      >
        Back to Dashboard
      </Link>
    </div>
  );
}
