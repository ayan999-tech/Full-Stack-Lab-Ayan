import { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useCart } from "../../../context/CartContext.jsx";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { services } from "../../../services/serviceRegistry.js";
import { useDemoData } from "../../../data/useDemoData.jsx";
import { formatCents } from "../../../utils/currency.js";
import {
  ErrorState,
  LoadingState,
} from "../../../components/feedback/DataState.jsx";

export default function CheckoutPage() {
  const { user } = useAuth();
  const cart = useCart();
  const data = useDemoData();
  const { notify } = useNotifications();
  const navigate = useNavigate();
  const lock = useRef(false);
  const [pending, setPending] = useState(false);
  const [message, setMessage] = useState("");
  async function placeOrder() {
    if (lock.current || cart.isEmpty) return;
    lock.current = true;
    setPending(true);
    setMessage("");
    try {
      const order = await services.orders.place();
      await cart.refresh();
      data.refresh();
      notify("Order placed. No payment was collected.");
      navigate(`/orders/${encodeURIComponent(order.id)}/confirmation`, {
        replace: true,
      });
    } catch (error) {
      setMessage(
        error.isNetworkError
          ? "We could not confirm the order response. Check your order history and bag before trying again."
          : error.message,
      );
    } finally {
      lock.current = false;
      setPending(false);
    }
  }
  if (cart.loading) return <LoadingState label="Loading your current bag" />;
  if (cart.error) return <ErrorState error={cart.error} retry={cart.refresh} />;
  if (cart.isEmpty)
    return (
      <section className="section-pad">
        <div className="container">
          <div className="empty-state text-center py-5">
            <h1 className="h3 text-teal">Your bag is empty.</h1>
            <p>Add an available piece before reviewing an order.</p>
            <Link className="btn btn-brand" to="/shop">
              Browse the collection
            </Link>
          </div>
        </div>
      </section>
    );
  return (
    <section className="section-pad pt-4">
      <div className="container">
        <span className="eyebrow">A simple final step</span>
        <h1 className="h2 text-teal mt-2">Checkout</h1>
        <p className="text-slate">
          Review your current bag before placing your order.
        </p>
        <div className="alert alert-info">
          Demonstration checkout — no real payment is processed. This app does
          not collect card or delivery details.
        </div>
        <div className="row g-4 mt-1">
          <div className="col-lg-7">
            <div className="form-panel">
              <h2 className="h5 text-teal">Customer</h2>
              <p className="mb-1">{user.name}</p>
              <p className="text-slate">{user.email}</p>
              <h2 className="h5 text-teal mt-4">Items for review</h2>
              {cart.items.map((item) => (
                <div className="order-row" key={item.id}>
                  <span>
                    {item.name}
                    <small>
                      Quantity {item.quantity} ·{" "}
                      {formatCents(item.unitPriceCents)} each
                    </small>
                  </span>
                  <strong>{formatCents(item.lineTotalCents)}</strong>
                </div>
              ))}
              <p className="small text-slate mt-3">
                Prices and available stock are checked by Verdant Market the
                store.
              </p>
            </div>
          </div>
          <aside className="col-lg-5">
            <div className="summary-card">
              <h2 className="h5">Order total</h2>
              <div className="summary-line">
                <span>Items</span>
                <span>{cart.totalQuantity}</span>
              </div>
              <div className="summary-total">
                <span>Total</span>
                <strong>{formatCents(cart.subtotalCents)}</strong>
              </div>
              <button
                className="btn btn-mint w-100 mt-3"
                type="button"
                disabled={pending || cart.pending}
                onClick={placeOrder}
              >
                {pending ? "Placing order…" : "Place order"}
              </button>
              <Link className="btn btn-outline-light w-100 mt-2" to="/cart">
                Return to bag
              </Link>
            </div>
          </aside>
        </div>
        {message && (
          <p className="alert alert-danger mt-4" role="alert">
            {message}
          </p>
        )}
      </div>
    </section>
  );
}
