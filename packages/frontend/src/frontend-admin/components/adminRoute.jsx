import ProtectedRoute from "../../components/ProtectedRoute";

export default function AdminRoute({ children }) {
  return <ProtectedRoute roles={["superadmin"]}>{children}</ProtectedRoute>;
}
