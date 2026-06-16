import { useState } from "react";
import { Navigate } from "react-router-dom";
import { authService } from "../services/authService";

export default function ProtectedRoute({ children, roles = [] }) {
  const [checked] = useState(() => authService.isAuthenticated());

  if (!checked) {
    return <Navigate to="/login" replace />;
  }

  if (roles.length > 0 && !roles.some((role) => authService.hasRole(role))) {
    return <Navigate to={authService.getDefaultRoute()} replace />;
  }

  if (
    roles.includes("medico") &&
    authService.getActiveRole() === "medico" &&
    !authService.getMedicoId()
  ) {
    return <Navigate to="/login" replace />;
  }

  return children;
}
