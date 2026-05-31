import { Navigate } from "react-router-dom";

export default function AdminRoute({ children }) {
  if (sessionStorage.getItem("adminSession") !== "true") {
    return <Navigate to="/login" replace />;
  }

  return children;
}
