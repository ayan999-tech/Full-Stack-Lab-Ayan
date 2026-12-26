import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { formatPrice } from "../productModel.js";
import { IMAGE_FALLBACK } from "../../../config/assets.js";
import { useWishlist } from "../../../context/useWishlist.js";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useCart } from "../../../context/CartContext.jsx";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { safeImageUrl } from "../../../utils/safeImageUrl.js";

export function ProductCard({ product }) {
  const unavailable = !Number.isFinite(product.price);
  const wishlist = useWishlist();
  const { user } = useAuth();
  const cart = useCart();
  const { notify } = useNotifications();
  const navigate = useNavigate();
  const [pending, setPending] = useState(false);
  const saved = wishlist.isSaved(product.id);
  async function addToBag() {
    if (!user) {
      navigate(
        `/login?returnTo=${encodeURIComponent(`/products/${product.id}`)}`,
      );
      return;
    }
    if (pending) return;
    setPending(true);
    try {
      await cart.addItem(product.id, 1);
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setPending(false);
    }
  }
  return (
    <article className="product-card h-100">
      <div className="product-photo">
        {product.isFeatured && <span className="new-badge">Featured</span>}
        <button
          className="wish"
          type="button"
          title={saved ? "Remove from saved items" : "Save for later"}
          aria-label={`${saved ? "Remove" : "Save"} ${product.name} ${saved ? "from" : "to"} wishlist`}
          aria-pressed={saved}
          onClick={() => wishlist.toggle(product.id)}
        >
          ♡
        </button>
        <Link
          to={`/products/${encodeURIComponent(product.id)}`}
          aria-label={`View ${product.name}`}
        >
          <img
            src={safeImageUrl(product.imageUrl) || IMAGE_FALLBACK}
            alt={product.name}
            loading="lazy"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = IMAGE_FALLBACK;
            }}
          />
        </Link>
      </div>
      <div className="product-body">
        <div className="product-meta">{product.category}</div>
        <h3>
          <Link to={`/products/${encodeURIComponent(product.id)}`}>
            {product.name}
          </Link>
        </h3>
        <p>{product.description || "Thoughtfully chosen for everyday use."}</p>
        <div className="d-flex align-items-center justify-content-between">
          <strong className="price">
            {unavailable ? "Price unavailable" : formatPrice(product.price)}
          </strong>
          <div className="d-flex align-items-center gap-2">
            <span className="small text-slate">
              {product.stock > 0 ? "In stock" : "Out of stock"}
            </span>
            <button
              className="mini-btn"
              type="button"
              disabled={unavailable || product.stock < 1}
              aria-label={`Add ${product.name} to bag`}
              disabled={
                pending || cart.pending || unavailable || product.stock < 1
              }
              onClick={addToBag}
            >
              +
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}

export function ProductGrid({ products }) {
  return (
    <div className="row g-4">
      {products.map((product) => (
        <div className="col-6 col-lg-4 col-xl-3" key={product.id}>
          <ProductCard product={product} />
        </div>
      ))}
    </div>
  );
}
