import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";
import { LoadingState } from "../components/feedback/DataState.jsx";

export function AdminRoute() {
  const { status, user } = useAuth();
  const location = useLocation();
  if (status === "initializing")
    return <LoadingState label="Checking administrator access" />;
  if (!user)
    return (
      <Navigate
        to="/login"
        replace
        state={{ from: `${location.pathname}${location.search}` }}
      />
    );
  if (user.role !== "admin") return <Navigate to="/403" replace />;
  return <Outlet />;
}
