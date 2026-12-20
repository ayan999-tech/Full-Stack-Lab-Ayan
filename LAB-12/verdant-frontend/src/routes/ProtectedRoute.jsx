import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { LoadingState } from "../components/feedback/DataState.jsx";

export function ProtectedRoute() {
  const { status, isAuthenticated } = useAuth();
  const location = useLocation();
  if (status === "initializing")
    return <LoadingState label="Restoring this tab's demo session" />;
  if (!isAuthenticated)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  return <Outlet />;
}
