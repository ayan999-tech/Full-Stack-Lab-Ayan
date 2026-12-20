import { Link } from "react-router-dom";

export function BrandLogo({ light = false }) {
  return (
    <Link
      className={`navbar-brand ${light ? "text-white" : "brand-link"}`}
      to="/"
      aria-label="Verdant Market home"
    >
      <span className="brand-mark">V</span>Verdant Market
    </Link>
  );
}
