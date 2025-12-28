import { useEffect, useState } from "react";
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Home from "./pages/Home";
import CSEChat from "./pages/CSEChat";
import Communities from "./pages/Communities";
import CommunityDetail from "./pages/CommunityDetail";
import Profile from "./pages/Profile";
import NotFound from "./pages/NotFound";
import { useAuth } from "@/hooks/useAuth";
import { ProtectedRoute } from "@/components/ProtectedRoute";

const queryClient = new QueryClient();

const App = () => {
  const { token, getCurrentUser } = useAuth();
  const [hydrating, setHydrating] = useState(true);

  // On app mount or token change, hydrate user via refresh + /me
  useEffect(() => {
    let active = true;

    if (!token) {
      setHydrating(false);
      return () => { active = false; };
    }

    getCurrentUser()
      .catch((err) => console.error("Failed to hydrate user", err))
      .finally(() => {
        if (active) setHydrating(false);
      });

    return () => { active = false; };
  }, [getCurrentUser, token]);

  if (hydrating) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-background text-foreground">
        <span className="text-sm">Restoring your session...</span>
      </div>
    );
  }

  return (
    <QueryClientProvider client={queryClient}>
      <TooltipProvider>
        <Toaster />
        <Sonner />
        <BrowserRouter>
          <Routes>
            <Route path="/" element={<Login />} />
            {/* Public Register route */}
            <Route path="/register" element={<Register />} />
            <Route
              path="/home"
              element={
                <ProtectedRoute isAuthenticated={!!token} hydrating={hydrating}>
                  <Home />
                </ProtectedRoute>
              }
            />
            <Route
              path="/chat"
              element={
                <ProtectedRoute isAuthenticated={!!token} hydrating={hydrating}>
                  <CSEChat />
                </ProtectedRoute>
              }
            />
            <Route
              path="/communities"
              element={
                <ProtectedRoute isAuthenticated={!!token} hydrating={hydrating}>
                  <Communities />
                </ProtectedRoute>
              }
            />
            <Route
              path="/communities/:id"
              element={
                <ProtectedRoute isAuthenticated={!!token} hydrating={hydrating}>
                  <CommunityDetail />
                </ProtectedRoute>
              }
            />
            <Route
              path="/profile"
              element={
                <ProtectedRoute isAuthenticated={!!token} hydrating={hydrating}>
                  <Profile />
                </ProtectedRoute>
              }
            />
            {/* ADD ALL CUSTOM ROUTES ABOVE THE CATCH-ALL "*" ROUTE */}
            <Route path="*" element={<NotFound />} />
          </Routes>
        </BrowserRouter>
      </TooltipProvider>
    </QueryClientProvider>
  );
};

export default App;
