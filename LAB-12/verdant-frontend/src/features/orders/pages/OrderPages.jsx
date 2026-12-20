import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { useDemoData } from "../../../data/useDemoData.js";
import { services } from "../../../services/serviceRegistry.js";
import { formatCents } from "../../../utils/currency.js";

function StatusBadge({ status }) {
  return (
    <span className={`demo-status status-${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

export function OrderConfirmationPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const data = useDemoData();
  const order = data.orders.find(
    (entry) => entry.id === orderId && entry.userId === user.id,
  );
  if (!order)
    return (
      <section className="section-pad">
        <div className="container">
          <div className="empty-state text-center py-5">
            <h1 className="h3 text-teal">Demo order not found</h1>
            <p>This order cannot be confirmed for the current demo account.</p>
            <Link to="/account/orders">View your demo orders</Link>
          </div>
        </div>
      </section>
    );
  return (
    <section className="section-pad">
      <div className="container">
        <div className="account-welcome">
          <span className="eyebrow">Demo order saved</span>
          <h1 className="h2 mt-2">Your demonstration order is recorded.</h1>
          <p>No payment was processed.</p>
          <p className="mb-0">
            Reference <strong>{order.id}</strong> ·{" "}
            <StatusBadge status={order.status} />
          </p>
        </div>
        <div className="account-panel mt-4">
          <div className="d-flex justify-content-between">
            <strong>Total</strong>
            <strong>{formatCents(order.totalCents)}</strong>
          </div>
          <ul className="mt-3">
            {order.items.map((item) => (
              <li key={item.productId}>
                {item.productName} × {item.quantity} —{" "}
                {formatCents(item.lineTotalCents)}
              </li>
            ))}
          </ul>
          <Link
            className="btn btn-brand"
            to={`/account/orders/${encodeURIComponent(order.id)}`}
          >
            View demo order
          </Link>{" "}
          <Link className="btn btn-outline-brand" to="/shop">
            Continue shopping
          </Link>
        </div>
      </div>
    </section>
  );
}

export function OrderHistoryPage() {
  const { user } = useAuth();
  const data = useDemoData();
  const [filter, setFilter] = useState("All");
  const orders = data.orders.filter(
    (order) =>
      order.userId === user.id && (filter === "All" || order.status === filter),
  );
  const statuses = [
    "All",
    ...new Set(
      data.orders
        .filter((order) => order.userId === user.id)
        .map((order) => order.status),
    ),
  ];
  return (
    <div className="account-panel">
      <span className="eyebrow">Your activity</span>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <h2 className="h4 text-teal mt-2">Demo order history</h2>
        <label className="small">
          Status{" "}
          <select
            className="form-select form-select-sm"
            value={filter}
            onChange={(event) => setFilter(event.target.value)}
          >
            {statuses.map((status) => (
              <option key={status}>{status}</option>
            ))}
          </select>
        </label>
      </div>
      {orders.length ? (
        orders.map((order) => (
          <Link
            className="order-row"
            key={order.id}
            to={`/account/orders/${encodeURIComponent(order.id)}`}
          >
            <span>
              {order.id}
              <small>{new Date(order.createdAt).toLocaleString()}</small>
            </span>
            <StatusBadge status={order.status} />
            <strong>{formatCents(order.totalCents)}</strong>
          </Link>
        ))
      ) : (
        <p className="text-slate">
          No matching demo orders yet. Completed local demo orders appear here.
        </p>
      )}
    </div>
  );
}

export function OrderDetailsPage() {
  const { orderId } = useParams();
  const { user } = useAuth();
  const data = useDemoData();
  const { notify } = useNotifications();
  const [confirming, setConfirming] = useState(false);
  const order = data.orders.find(
    (entry) => entry.id === orderId && entry.userId === user.id,
  );
  if (!order)
    return (
      <div className="account-panel">
        <h2 className="h4 text-teal">Demo order unavailable</h2>
        <p>
          This order does not exist or is not associated with this demo account.
        </p>
        <Link to="/account/orders">Return to your orders</Link>
      </div>
    );
  function cancel() {
    try {
      services.orders.cancel(order.id, user.id);
      setConfirming(false);
      notify("Demo order cancelled and inventory restored.");
    } catch (error) {
      notify(error.message, "error");
    }
  }
  return (
    <div className="account-panel">
      <span className="eyebrow">Order detail</span>
      <div className="d-flex justify-content-between align-items-center flex-wrap gap-2">
        <h2 className="h4 text-teal mt-2">{order.id}</h2>
        <StatusBadge status={order.status} />
      </div>
      <p className="small text-slate">
        Created {new Date(order.createdAt).toLocaleString()} · local
        demonstration
      </p>
      <div className="order-progress">
        {["Pending", "Confirmed", "Processing", "Shipped", "Delivered"].map(
          (status) => (
            <span
              className={status === order.status ? "current" : ""}
              key={status}
            >
              {status}
            </span>
          ),
        )}
      </div>
      {order.status === "Cancelled" && (
        <p className="alert alert-secondary">
          This demonstration order was cancelled.
        </p>
      )}
      <h3 className="h6 text-teal mt-4">Historical items</h3>
      {order.items.map((item) => (
        <div className="order-row" key={item.productId}>
          <span>
            {item.productName}
            <small>
              {item.quantity} × {formatCents(item.unitPriceCents)}
            </small>
          </span>
          <strong>{formatCents(item.lineTotalCents)}</strong>
        </div>
      ))}
      <div className="summary-total text-teal">
        <span>Demo total</span>
        <strong>{formatCents(order.totalCents)}</strong>
      </div>
      {["Pending", "Confirmed"].includes(order.status) &&
        (confirming ? (
          <div className="alert alert-warning mt-3">
            <p>Cancel this demo order and restore its catalog stock?</p>
            <button className="btn btn-danger btn-sm me-2" onClick={cancel}>
              Confirm cancellation
            </button>
            <button
              className="btn btn-outline-brand btn-sm"
              onClick={() => setConfirming(false)}
            >
              Keep order
            </button>
          </div>
        ) : (
          <button
            className="btn btn-outline-brand mt-3"
            onClick={() => setConfirming(true)}
          >
            Cancel demo order
          </button>
        ))}
      <Link className="d-block mt-3" to="/account/orders">
        Back to demo orders
      </Link>
    </div>
  );
}
