import { useState, useRef, useEffect } from "react";
import { Navigate } from "react-router-dom";
import { useAuth } from "@/context/AuthContext";

export function LoginPage() {
  const { user, login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [signupMessage, setSignupMessage] = useState(false);
  const usernameRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    usernameRef.current?.focus();
  }, []);

  if (user) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setIsSubmitting(true);
    try {
      await login(username, password);
    } catch (err: unknown) {
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError("Login failed");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleSignUp = () => {
    setSignupMessage(true);
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-background">
      <div className="bg-card rounded-lg shadow-lg p-8 w-full max-w-md">
        <div className="text-center mb-6">
          <h1 className="text-3xl font-bold text-foreground">Test-Toy</h1>
          <p className="text-muted-foreground mt-1">Sign in to your account</p>
        </div>

        {error && (
          <div
            data-testid="login-error-message"
            role="alert"
            className="text-destructive bg-destructive/10 p-3 rounded-md mb-4"
          >
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label htmlFor="username" className="block text-sm font-medium text-foreground mb-1">
              Username
            </label>
            <input
              ref={usernameRef}
              id="username"
              type="text"
              required
              data-testid="login-username-input"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className="w-full border border-border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground"
            />
          </div>

          <div>
            <label htmlFor="password" className="block text-sm font-medium text-foreground mb-1">
              Password
            </label>
            <input
              id="password"
              type="password"
              required
              data-testid="login-password-input"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="w-full border border-border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-ring bg-background text-foreground"
            />
          </div>

          <button
            type="submit"
            data-testid="login-submit-button"
            disabled={isSubmitting}
            className="w-full bg-primary text-white rounded-md py-2 hover:opacity-90 disabled:opacity-50 focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            {isSubmitting ? "Signing in..." : "Sign In"}
          </button>
        </form>

        <div className="mt-4">
          <button
            type="button"
            data-testid="login-signup-button"
            onClick={handleSignUp}
            className="w-full border border-border rounded-md py-2 text-foreground hover:bg-accent focus:outline-none focus:ring-2 focus:ring-ring focus:ring-offset-2"
          >
            Sign Up
          </button>
          {signupMessage && (
            <p data-testid="login-signup-message" className="text-sm text-muted-foreground text-center mt-2">
              Coming soon
            </p>
          )}
        </div>
      </div>
    </div>
  );
}
