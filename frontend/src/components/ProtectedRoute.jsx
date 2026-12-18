import { Navigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

function ProtectedRoute({ children, ownerOnly = false }) {
  const { user, loading } = useAuth();

  if (loading) {
    return <p style={{ padding: "2rem" }}>Checking access...</p>;
  }

  if (!user) {
    return <Navigate to="/login" replace />;
  }

  if (ownerOnly && user.role !== "owner") {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;