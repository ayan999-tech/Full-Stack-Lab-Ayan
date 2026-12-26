import { Link } from "react-router-dom";
import { useWishlist } from "../../../context/useWishlist.js";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../../../components/feedback/DataState.jsx";
import { ProductGrid } from "../../products/components/ProductCard.jsx";
import { useProducts } from "../../products/hooks/useCatalog.js";

export default function WishlistPage() {
  const wishlist = useWishlist();
  const catalog = useProducts();

  if (catalog.status === "loading")
    return <LoadingState label="Loading saved pieces" />;
  if (catalog.status === "error")
    return <ErrorState error={catalog.error} retry={catalog.retry} />;

  const products = catalog.data.filter((product) =>
    wishlist.isSaved(product.id),
  );
  const foundIds = new Set(catalog.data.map((product) => String(product.id)));
  const unavailableIds = wishlist.productIds.filter((id) => !foundIds.has(id));

  return (
    <section className="section-pad pt-4">
      <div className="container">
        <span className="eyebrow">Kept close</span>
        <h1 className="h2 text-teal mt-2">Your wishlist</h1>
        <p className="text-slate">
          Saved in this browser only. Demo accounts using this browser share the
          same saved list; it is not synced to another device.
        </p>
        {!products.length && !unavailableIds.length ? (
          <EmptyState title="Your saved list is empty">
            <Link to="/shop">Explore the collection</Link>
          </EmptyState>
        ) : (
          <>
            {products.length > 0 && <ProductGrid products={products} />}
            {unavailableIds.length > 0 && (
              <div className="alert alert-light border mt-4" role="status">
                <h2 className="h5 text-teal">
                  Some saved pieces are no longer in the catalog
                </h2>
                <ul className="mb-0">
                  {unavailableIds.map((id) => (
                    <li
                      key={id}
                      className="d-flex align-items-center justify-content-between gap-3 py-1"
                    >
                      <span>Unavailable product ({id})</span>
                      <button
                        className="btn btn-sm btn-outline-brand"
                        type="button"
                        onClick={() => wishlist.remove(id)}
                      >
                        Remove
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </>
        )}
      </div>
    </section>
  );
}
