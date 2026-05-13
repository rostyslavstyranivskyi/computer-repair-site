import { Navigate } from "react-router-dom";
import { useAuth } from "../../AuthContext";

export default function ProtectedRoute({ children, adminOnly = false }) {
  const { currentUser, userRole } = useAuth();
  if (!currentUser) return <Navigate to="/login" replace />;
  if (adminOnly && userRole !== "admin") return <Navigate to="/cabinet" replace />;
  return children;
}
