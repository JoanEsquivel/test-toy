import { lazy, Suspense } from "react";
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider } from "@/context/AuthContext";
import { ProtectedRoute } from "@/components/layout/ProtectedRoute";
import { AppLayout } from "@/components/layout/AppLayout";
import { ErrorBoundary } from "@/components/ErrorBoundary";

const LoginPage = lazy(() =>
  import("@/pages/LoginPage").then((m) => ({ default: m.LoginPage }))
);
const DashboardPage = lazy(() =>
  import("@/pages/DashboardPage").then((m) => ({ default: m.DashboardPage }))
);
const ElementsPage = lazy(() =>
  import("@/pages/ElementsPage").then((m) => ({ default: m.ElementsPage }))
);
const ButtonsPage = lazy(() =>
  import("@/pages/ButtonsPage").then((m) => ({ default: m.ButtonsPage }))
);
const CheckboxesPage = lazy(() =>
  import("@/pages/CheckboxesPage").then((m) => ({ default: m.CheckboxesPage }))
);
const TodoPage = lazy(() =>
  import("@/pages/TodoPage").then((m) => ({ default: m.TodoPage }))
);
const NotFoundPage = lazy(() =>
  import("@/pages/NotFoundPage").then((m) => ({ default: m.NotFoundPage }))
);

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <ErrorBoundary>
          <Suspense fallback={<div>Loading...</div>}>
            <Routes>
              <Route path="/login" element={<LoginPage />} />
              <Route element={<ProtectedRoute />}>
                <Route element={<AppLayout />}>
                  <Route path="/dashboard" element={<DashboardPage />} />
                  <Route path="/elements" element={<ElementsPage />}>
                    <Route path="buttons" element={<ButtonsPage />} />
                    <Route path="checkboxes" element={<CheckboxesPage />} />
                  </Route>
                  <Route path="/todos" element={<TodoPage />} />
                  <Route path="*" element={<NotFoundPage />} />
                </Route>
              </Route>
              <Route path="*" element={<Navigate to="/login" replace />} />
            </Routes>
          </Suspense>
        </ErrorBoundary>
      </AuthProvider>
    </BrowserRouter>
  );
}
