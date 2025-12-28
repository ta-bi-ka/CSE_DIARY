import { ReactNode } from "react";
import { Navigate } from "react-router-dom";

interface ProtectedRouteProps {
  isAuthenticated: boolean;
  hydrating?: boolean;
  children: ReactNode;
}

// Simple route guard that waits for hydration, then redirects if unauthenticated
export const ProtectedRoute = ({ isAuthenticated, hydrating, children }: ProtectedRouteProps) => {
  if (hydrating) {
    return (
      <div className="min-h-screen flex flex-col items-center justify-center bg-background text-foreground gap-3">
        <div className="h-10 w-10 border-4 border-muted-foreground/30 border-t-primary rounded-full animate-spin" aria-label="Loading" />
        <span className="text-sm">Restoring your session...</span>
      </div>
    );
  }

  if (!isAuthenticated) {
    return <Navigate to="/" replace />;
  }

  return <>{children}</>;
};
