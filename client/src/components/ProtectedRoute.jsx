import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { Sparkles } from "lucide-react";

// Route only accessible when NOT logged in (e.g. /login, /register)
export function PublicRoute({ children }) {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: "center", padding: "6rem 0" }}>
        <Sparkles size={36} className="text-primary-glow brand-sparkle" />
        <p style={{ marginTop: "1rem", color: "var(--muted-fg)", fontWeight: 600 }}>Loading ElevateIQ...</p>
      </div>
    );
  }
  if (user) {
    return <Navigate to="/dashboard" replace />;
  }
  return children;
}

// Protected Route that requires authentication
export function PrivateRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: "center", padding: "6rem 0" }}>
        <Sparkles size={36} className="text-primary-glow brand-sparkle" />
        <p style={{ marginTop: "1rem", color: "var(--muted-fg)", fontWeight: 600 }}>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

// Onboarded Route for growth & career tools
export function OnboardedRoute({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="page-container" style={{ textAlign: "center", padding: "6rem 0" }}>
        <Sparkles size={36} className="text-primary-glow brand-sparkle" />
        <p style={{ marginTop: "1rem", color: "var(--muted-fg)", fontWeight: 600 }}>Loading...</p>
      </div>
    );
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (!user.college || !user.education) {
    return <Navigate to="/onboarding" replace />;
  }

  return children;
}
