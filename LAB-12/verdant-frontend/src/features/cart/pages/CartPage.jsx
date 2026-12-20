import { Link } from "react-router-dom";
import { useCart } from "../../../context/CartContext.jsx";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { formatPrice } from "../../products/productModel.js";
import { formatCents } from "../../../utils/currency.js";
import { IMAGE_FALLBACK } from "../../../config/assets.js";
import {
  ErrorState,
  LoadingState,
} from "../../../components/feedback/DataState.jsx";

export default function CartPage() {
  const cart = useCart();
  const { notify } = useNotifications();
  if (cart.loading) return <LoadingState label="Loading your bag" />;
  if (cart.error) return <ErrorState error={cart.error} retry={cart.refresh} />;
  async function mutate(operation) {
    try {
      await operation();
    } catch (error) {
      notify(error.message, "error");
    }
  }
  if (cart.isEmpty)
    return (
      <section className="section-pad">
        <div className="container">
          <div className="empty-state text-center py-5">
            <span className="eyebrow">Your shopping bag</span>
            <h1 className="h3 text-teal mt-2">
              Your bag is taking a breather.
            </h1>
            <p className="text-slate">
              Choose a few considered pieces and they’ll be waiting here.
            </p>
            <Link className="btn btn-brand" to="/shop">
              Continue shopping
            </Link>
          </div>
        </div>
      </section>
    );
  const invalid = cart.items.some(
    (item) => item.missing || item.quantity > item.stock,
  );
  return (
    <section className="section-pad pt-4">
      <div className="container">
        <span className="eyebrow">A thoughtful edit</span>
        <h1 className="h2 text-teal mt-2">Your shopping bag</h1>
        <p className="text-slate">
          {cart.totalQuantity} {cart.totalQuantity === 1 ? "piece" : "pieces"}
        </p>
        <div className="row g-4 mt-1">
          <div className="col-lg-8">
            {cart.items.map((item) => (
              <article className="cart-item mb-3" key={item.id}>
                <img
                  src={item.imageUrl || IMAGE_FALLBACK}
                  alt={item.name}
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = IMAGE_FALLBACK;
                  }}
                />
                <div className="cart-item-copy">
                  <span className="product-meta">
                    {item.category || "Unavailable"}
                  </span>
                  <h2 className="h5 text-teal mt-1">{item.name}</h2>
                  <p className="small text-slate mb-2">
                    {item.missing
                      ? "This item is no longer in the catalog."
                      : `${formatPrice(item.price)} each · ${item.stock} available`}
                  </p>
                  {!item.missing && (
                    <div
                      className="qty-box"
                      role="group"
                      aria-label={`Quantity for ${item.name}`}
                    >
                      <button
                        type="button"
                        aria-label={`Decrease ${item.name} quantity`}
                        disabled={cart.pending || item.quantity <= 1}
                        onClick={() =>
                          mutate(() =>
                            cart.updateQuantity(item.id, item.quantity - 1),
                          )
                        }
                      >
                        −
                      </button>
                      <span>{item.quantity}</span>
                      <button
                        type="button"
                        aria-label={`Increase ${item.name} quantity`}
                        disabled={cart.pending || item.quantity >= item.stock}
                        onClick={() =>
                          mutate(() =>
                            cart.updateQuantity(item.id, item.quantity + 1),
                          )
                        }
                      >
                        +
                      </button>
                    </div>
                  )}
                </div>
                <div className="cart-item-side">
                  <strong className="price">
                    {formatCents(item.lineTotalCents)}
                  </strong>
                  <button
                    type="button"
                    className="btn btn-link text-danger p-0 mt-3"
                    disabled={cart.pending}
                    onClick={() => mutate(() => cart.removeItem(item.id))}
                  >
                    Remove
                  </button>
                </div>
              </article>
            ))}
          </div>
          <aside className="col-lg-4">
            <div className="summary-card">
              <h2 className="h5">Order summary</h2>
              <div className="summary-line">
                <span>Subtotal</span>
                <span>{formatCents(cart.subtotalCents)}</span>
              </div>
              <p className="small text-white-50">
                This academic order flow does not collect payment or delivery
                details.
              </p>
              <div className="summary-total">
                <span>Total</span>
                <strong>{formatCents(cart.subtotalCents)}</strong>
              </div>
              <Link
                className={`btn btn-mint w-100 mt-3${invalid ? " disabled" : ""}`}
                aria-disabled={invalid}
                to={invalid ? "#cart" : "/checkout"}
                onClick={(event) => {
                  if (invalid) {
                    event.preventDefault();
                    notify(
                      "Resolve unavailable or over-stock items before checkout.",
                      "error",
                    );
                  }
                }}
              >
                Review checkout
              </Link>
              <button
                className="btn btn-outline-light w-100 mt-2"
                type="button"
                disabled={cart.pending}
                onClick={() => {
                  if (window.confirm("Clear all items from your bag?"))
                    mutate(() => cart.clearCart());
                }}
              >
                Clear bag
              </button>
            </div>
          </aside>
        </div>
      </div>
    </section>
  );
}
