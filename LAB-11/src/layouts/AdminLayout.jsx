import { NavLink, Outlet, Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const adminLinks = [
  ["Overview", "/admin"],
  ["Products", "/admin/products"],
  ["Categories", "/admin/categories"],
  ["Orders", "/admin/orders"],
  ["Users", "/admin/users"],
];

export function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  function signOut() {
    logout();
    navigate("/", { replace: true });
  }
  return (
    <div className="admin-shell">
      <aside className="admin-sidebar">
        <Link className="admin-brand" to="/">
          <span className="brand-mark">V</span>
          <span>Seller Studio</span>
        </Link>
        <nav aria-label="Seller Studio navigation">
          {adminLinks.map(([label, to]) => (
            <NavLink
              key={to}
              end={to === "/admin"}
              to={to}
              className={({ isActive }) =>
                `admin-nav-link${isActive ? " active" : ""}`
              }
            >
              {label}
            </NavLink>
          ))}
        </nav>
        <Link className="admin-nav-link" to="/shop">
          Return to storefront
        </Link>
        <button className="admin-nav-link" type="button" onClick={signOut}>
          Sign out
        </button>
        <small className="admin-identity">
          Demo administrator
          <br />
          {user?.name}
        </small>
      </aside>
      <main className="admin-main" id="main-content" tabIndex={-1}>
        <div className="container-fluid py-4 py-lg-5">
          <Outlet />
        </div>
      </main>
    </div>
  );
}
