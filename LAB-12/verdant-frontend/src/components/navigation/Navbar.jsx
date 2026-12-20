import { useState } from "react";
import { NavLink, useNavigate } from "react-router-dom";
import { BrandLogo } from "../branding/BrandLogo.jsx";
import { useAuth } from "../../context/AuthContext.jsx";
import { useCart } from "../../context/CartContext.jsx";
import { useNotifications } from "../../context/NotificationContext.jsx";

const links = [
  ["Home", "/"],
  ["Shop", "/shop"],
  ["Categories", "/categories"],
  ["New arrivals", "/new-arrivals"],
  ["About", "/about"],
  ["Wishlist", "/wishlist"],
];

export function Navbar() {
  const [open, setOpen] = useState(false);
  const [query, setQuery] = useState("");
  const navigate = useNavigate();
  const { user, logout } = useAuth();
  const { notify } = useNotifications();
  const cart = useCart();
  function search(event) {
    event.preventDefault();
    navigate(
      `/shop${query.trim() ? `?q=${encodeURIComponent(query.trim())}` : ""}`,
    );
    setOpen(false);
  }
  return (
    <nav
      className="navbar navbar-expand-lg site-nav sticky-top"
      aria-label="Main navigation"
    >
      <div className="container py-2">
        <BrandLogo light />
        <button
          className="navbar-toggler border-0 text-white"
          type="button"
          aria-label={open ? "Close navigation menu" : "Open navigation menu"}
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((value) => !value)}
        >
          ☰
        </button>
        <div
          id="primary-navigation"
          className={`collapse navbar-collapse ${open ? "show" : ""}`}
        >
          <ul className="navbar-nav ms-lg-4 me-auto">
            {links.map(([label, to]) => (
              <li className="nav-item" key={to}>
                <NavLink
                  end={to === "/"}
                  className={({ isActive }) =>
                    `nav-link${isActive ? " active" : ""}`
                  }
                  to={to}
                  onClick={() => setOpen(false)}
                >
                  {label}
                </NavLink>
              </li>
            ))}
          </ul>
          <div className="d-flex align-items-center gap-2 nav-actions">
            <form className="nav-search-form" role="search" onSubmit={search}>
              <input
                className="nav-search"
                aria-label="Search products"
                type="search"
                placeholder="Search essentials..."
                value={query}
                onChange={(event) => setQuery(event.target.value)}
              />
              <button className="nav-search-submit" type="submit">
                Search
              </button>
            </form>
            {user ? (
              <>
                <NavLink
                  className="nav-link px-2"
                  to={user.role === "admin" ? "/admin" : "/account"}
                  onClick={() => setOpen(false)}
                >
                  {user.name.split(" ")[0]}
                </NavLink>
                <button
                  className="nav-link px-2"
                  type="button"
                  onClick={async () => {
                    const result = await logout();
                    setOpen(false);
                    navigate("/");
                    if (!result.revoked)
                      notify(
                        "Signed out on this device, but server revocation could not be confirmed. Sign in again to continue.",
                        "error",
                      );
                  }}
                >
                  Sign out
                </button>
              </>
            ) : (
              <NavLink
                className="nav-link px-2"
                to="/login"
                onClick={() => setOpen(false)}
              >
                Account
              </NavLink>
            )}
            <NavLink
              className="cart-pill"
              to={user ? "/cart" : "/login?returnTo=%2Fcart"}
              aria-label={`Bag, ${cart.totalQuantity} items`}
              onClick={() => setOpen(false)}
            >
              Bag <span aria-hidden="true">{cart.totalQuantity}</span>
            </NavLink>
          </div>
        </div>
      </div>
    </nav>
  );
}
