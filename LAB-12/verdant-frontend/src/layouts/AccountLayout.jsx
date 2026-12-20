import { NavLink, Outlet, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext.jsx";

const accountLinks = [
  ["Overview", "/account"],
  ["Profile", "/account/profile"],
  ["Orders", "/account/orders"],
  ["Wishlist", "/wishlist"],
  ["Security", "/account/security"],
];

export function AccountLayout() {
  const { logout } = useAuth();
  const navigate = useNavigate();
  return (
    <section className="account-shell section-pad pt-4">
      <div className="container">
        <span className="eyebrow">Your account · Demo mode</span>
        <h1 className="h2 text-teal mt-2">A little more personal.</h1>
        <div className="row g-4 mt-1">
          <aside className="col-lg-3">
            <nav className="account-nav" aria-label="Account navigation">
              {accountLinks.map(([label, to]) => (
                <NavLink
                  key={to}
                  end={to === "/account"}
                  to={to}
                  className={({ isActive }) =>
                    `account-nav-link${isActive ? " active" : ""}`
                  }
                >
                  {label}
                </NavLink>
              ))}
              <button
                type="button"
                className="account-nav-link text-start"
                onClick={() => {
                  logout();
                  navigate("/", { replace: true });
                }}
              >
                Sign out
              </button>
            </nav>
          </aside>
          <div className="col-lg-9">
            <Outlet />
          </div>
        </div>
      </div>
    </section>
  );
}
