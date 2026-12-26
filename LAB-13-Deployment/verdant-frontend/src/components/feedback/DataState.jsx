export function LoadingState({ label = "Loading products" }) {
  return (
    <div className="container py-5" role="status">
      <span
        className="spinner-border spinner-border-sm me-2"
        aria-hidden="true"
      />
      {label}…
    </div>
  );
}
export function ErrorState({ error, retry }) {
  return (
    <div className="container py-5">
      <div className="alert alert-warning" role="alert">
        <strong>We couldn’t load this collection.</strong>
        <p className="mb-2">
          {error?.message ||
            "The store could not be reached. Please try again."}
        </p>
        {retry && (
          <button className="btn btn-outline-brand" onClick={retry}>
            Try again
          </button>
        )}
      </div>
    </div>
  );
}
export function EmptyState({
  title = "Nothing to show yet",
  children = "Check back as the catalog grows.",
}) {
  return (
    <div className="empty-state text-center py-5">
      <h2 className="h4 text-teal">{title}</h2>
      <p className="text-slate mb-0">{children}</p>
    </div>
  );
}
