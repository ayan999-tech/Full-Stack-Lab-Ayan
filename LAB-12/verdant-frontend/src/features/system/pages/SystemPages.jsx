import { Link } from "react-router-dom";

export function NotFoundPage() {
  return (
    <section className="container section-pad text-center">
      <span className="eyebrow">A small detour</span>
      <h1 className="h2 text-teal mt-3">We couldn’t find that page.</h1>
      <p className="text-slate">
        The address may have changed, or the page may not exist.
      </p>
      <div className="d-flex justify-content-center gap-3">
        <Link className="btn btn-brand" to="/">
          Go home
        </Link>
        <Link className="btn btn-outline-brand" to="/shop">
          Browse the shop
        </Link>
      </div>
    </section>
  );
}
export function AccessDeniedPage() {
  return (
    <section className="container section-pad text-center">
      <span className="eyebrow">Access restricted</span>
      <h1 className="h2 text-teal mt-3">This area isn’t available.</h1>
      <p className="text-slate">
        You don’t have access to this page. You can return to the public
        storefront.
      </p>
      <div className="d-flex justify-content-center gap-3">
        <Link className="btn btn-brand" to="/login">
          Sign in
        </Link>
        <Link className="btn btn-outline-brand" to="/">
          Go home
        </Link>
      </div>
    </section>
  );
}
