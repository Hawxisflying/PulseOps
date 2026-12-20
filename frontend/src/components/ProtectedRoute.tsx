import { Navigate, Outlet } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function ProtectedRoute() {
  const { token, user } = useAuth();

  return token && user
    ? <Outlet />
    : <Navigate to="/login" replace />;
}