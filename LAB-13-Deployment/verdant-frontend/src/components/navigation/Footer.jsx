import { Link } from "react-router-dom";
import { BrandLogo } from "../branding/BrandLogo.jsx";

export function Footer() {
  return (
    <footer className="footer">
      <div className="container">
        <div className="row g-4 pb-4 border-bottom border-light border-opacity-25">
          <div className="col-lg-5">
            <BrandLogo light />
            <p>
              Thoughtfully chosen essentials for work, home, and everywhere life
              takes you.
            </p>
          </div>
          <div className="col-6 col-lg-2">
            <h2 className="h6">Explore</h2>
            <Link className="d-block small mb-2" to="/shop">
              Shop
            </Link>
            <Link className="d-block small mb-2" to="/new-arrivals">
              New arrivals
            </Link>
            <Link className="d-block small mb-2" to="/about">
              About
            </Link>
          </div>
          <div className="col-6 col-lg-2">
            <h2 className="h6">Account</h2>
            <Link className="d-block small mb-2" to="/login">
              Login
            </Link>
            <Link className="d-block small mb-2" to="/signup">
              Sign up
            </Link>
          </div>
          <div className="col-lg-3">
            <h2 className="h6">Stay in the loop</h2>
            <p className="small">
              New drops and considered edits, when membership is available.
            </p>
            <Link to="/signup" className="btn btn-mint btn-sm">
              Join Verdant Market ↗
            </Link>
          </div>
        </div>
        <div className="d-flex flex-column flex-md-row justify-content-between gap-2 pt-3">
          <small>© 2026 Verdant Market.</small>
          <small>Made with React · Bootstrap · CSS</small>
        </div>
      </div>
    </footer>
  );
}
