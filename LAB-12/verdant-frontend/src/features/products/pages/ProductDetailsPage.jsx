import { useState } from "react";
import { Link, useParams, useNavigate } from "react-router-dom";
import { useProduct } from "../hooks/useProduct.js";
import { useProducts } from "../hooks/useCatalog.js";
import { useWishlist } from "../../../context/useWishlist.js";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useCart } from "../../../context/CartContext.jsx";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { formatPrice } from "../productModel.js";
import { IMAGE_FALLBACK } from "../../../config/assets.js";
import { safeImageUrl } from "../../../utils/safeImageUrl.js";
import { ProductGrid } from "../components/ProductCard.jsx";
import { Breadcrumbs } from "../../../components/common/Breadcrumbs.jsx";
import {
  EmptyState,
  ErrorState,
  LoadingState,
} from "../../../components/feedback/DataState.jsx";

export default function ProductDetailsPage() {
  const { productId } = useParams();
  return <ProductDetails key={productId} productId={productId} />;
}

function ProductDetails({ productId }) {
  const product = useProduct(productId);
  const catalog = useProducts();
  const wishlist = useWishlist();
  const { user } = useAuth();
  const cart = useCart();
  const { notify } = useNotifications();
  const navigate = useNavigate();
  const [quantity, setQuantity] = useState(1);
  const [feedback, setFeedback] = useState("");
  if (product.status === "loading")
    return <LoadingState label="Loading product" />;
  if (product.error)
    return product.error.status === 404 ? (
      <section className="container section-pad">
        <EmptyState title="This piece could not be found">
          <Link to="/shop">Return to the shop</Link>
        </EmptyState>
      </section>
    ) : (
      <ErrorState error={product.error} retry={product.retry} />
    );
  const item = product.data;
  const related = catalog.data
    .filter(
      (other) =>
        other.id !== item.id &&
        other.category.toLowerCase() === item.category.toLowerCase(),
    )
    .slice(0, 4);
  const max = Math.max(1, item.stock);
  return (
    <>
      <Breadcrumbs
        items={[
          { label: "Home", to: "/" },
          { label: "Shop", to: "/shop" },
          {
            label: item.category,
            to: `/categories/${encodeURIComponent(item.category)}`,
          },
          { label: item.name },
        ]}
      />
      <section className="section-pad pt-4">
        <div className="container">
          <div className="row g-5 align-items-center">
            <div className="col-lg-6">
              <img
                className="product-detail-image"
                src={safeImageUrl(item.imageUrl) || IMAGE_FALLBACK}
                alt={item.name}
                onError={(event) => {
                  event.currentTarget.onerror = null;
                  event.currentTarget.src = IMAGE_FALLBACK;
                }}
              />
            </div>
            <div className="col-lg-6">
              <div className="form-panel">
                <span className="product-meta">{item.category}</span>
                <h1 className="h2 text-teal mt-3">{item.name}</h1>
                <p className="text-slate">
                  {item.description ||
                    "A thoughtfully chosen everyday essential."}
                </p>
                <strong className="price fs-4">
                  {formatPrice(item.price)}
                </strong>
                <p className="mt-3" aria-live="polite">
                  {item.stock > 0
                    ? `${item.stock} available`
                    : "Currently out of stock"}
                </p>
                <span className="form-label d-block" id="quantity-label">
                  Quantity
                </span>
                <div
                  className="qty-box mb-4"
                  role="group"
                  aria-labelledby="quantity-label"
                >
                  <button
                    type="button"
                    aria-label="Decrease quantity"
                    disabled={quantity <= 1}
                    onClick={() =>
                      setQuantity((value) => Math.max(1, value - 1))
                    }
                  >
                    −
                  </button>
                  <span aria-live="polite">{quantity}</span>
                  <button
                    type="button"
                    aria-label="Increase quantity"
                    disabled={quantity >= max || item.stock < 1}
                    onClick={() =>
                      setQuantity((value) => Math.min(max, value + 1))
                    }
                  >
                    +
                  </button>
                </div>
                <div className="d-grid gap-2">
                  <button
                    className="btn btn-brand"
                    disabled={item.stock < 1}
                    onClick={() => {
                      if (!user) {
                        navigate(
                          `/login?returnTo=${encodeURIComponent(`/products/${item.id}`)}`,
                        );
                        return;
                      }
                      try {
                        cart.addItem(item.id, quantity);
                        setFeedback(
                          "Added to your local demonstration bag. No real purchase was made.",
                        );
                      } catch (error) {
                        setFeedback(error.message);
                        notify(error.message, "error");
                      }
                    }}
                  >
                    Add to bag
                  </button>
                  <button
                    className="btn btn-outline-brand"
                    aria-pressed={wishlist.isSaved(item.id)}
                    onClick={() => wishlist.toggle(item.id)}
                  >
                    {wishlist.isSaved(item.id)
                      ? "♥ Remove from wishlist"
                      : "♡ Save for later"}
                  </button>
                </div>
                {feedback && (
                  <p className="alert alert-info mt-3 mb-0" role="status">
                    {feedback}
                  </p>
                )}
              </div>
            </div>
          </div>
          {related.length > 0 && (
            <div className="container mt-5">
              <h2 className="h3 text-teal mb-4">More from {item.category}</h2>
              <ProductGrid products={related} />
            </div>
          )}
        </div>
      </section>
    </>
  );
}
