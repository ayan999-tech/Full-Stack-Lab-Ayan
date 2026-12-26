import { Outlet } from "react-router-dom";

export function AuthLayout() {
  return (
    <main className="auth-page" id="main-content" tabIndex={-1}>
      <Outlet />
    </main>
  );
}
