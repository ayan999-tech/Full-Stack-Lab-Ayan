import { useState } from "react";
import { Link, useParams } from "react-router-dom";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { useDemoData } from "../../../data/useDemoData.jsx";
import { services } from "../../../services/serviceRegistry.js";
import { formatCents } from "../../../utils/currency.js";
import {
  ErrorState,
  LoadingState,
} from "../../../components/feedback/DataState.jsx";
import { useOrder } from "../useOrder.js";

function StatusBadge({ status }) {
  return (
    <span className={`demo-status status-${status.toLowerCase()}`}>
      {status}
    </span>
  );
}

export function OrderConfirmationPage() {
  const { orderId } = useParams();
  const query = useOrder(orderId);
  if (query.status === "loading")
    return <LoadingState label="Loading your order" />;
  if (query.error)
    return <ErrorState error={query.error} retry={query.retry} />;
  const order = query.order;
  if (!order)
    return (
      <section className="section-pad">
        <div className="container">
          <div className="empty-state text-center py-5">
            <h1 className="h3 text-teal">Order not found</h1>
            <p>This order is unavailable for the current account.</p>
            <Link to="/account/orders">View your orders</Link>
          </div>
        </div>
      </section>
    );
  return (
    <section className="section-pad">
      <div className="container">
        <div className="account-welcome">
          <span className="eyebrow">Order placed</span>
          <h1 className="h2 mt-2">Your order is recorded.</h1>
          <p>Order placement is complete. No payment was collected.</p>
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
            View order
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
  const data = useDemoData();
  const [filter, setFilter] = useState("All");
  if (data.status === "loading")
    return <LoadingState label="Loading your orders" />;
  if (data.error) return <ErrorState error={data.error} retry={data.refresh} />;
  const orders = data.orders.filter(
    (order) => filter === "All" || order.status === filter,
  );
  const statuses = [
    "All",
    ...new Set(data.orders.map((order) => order.status)),
  ];
  return (
    <div className="account-panel">
      <span className="eyebrow">Your activity</span>
      <div className="d-flex flex-wrap align-items-center justify-content-between gap-3">
        <h2 className="h4 text-teal mt-2">Order history</h2>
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
        <p className="text-slate">No matching orders yet.</p>
      )}
    </div>
  );
}

export function OrderDetailsPage() {
  const { orderId } = useParams();
  const query = useOrder(orderId);
  const data = useDemoData();
  const { notify } = useNotifications();
  const [confirming, setConfirming] = useState(false);
  const [pending, setPending] = useState(false);
  if (query.status === "loading")
    return <LoadingState label="Loading order details" />;
  if (query.error)
    return <ErrorState error={query.error} retry={query.retry} />;
  const order = query.order;
  if (!order)
    return (
      <div className="account-panel">
        <h2 className="h4 text-teal">Order unavailable</h2>
        <p>This order does not exist or is not associated with this account.</p>
        <Link to="/account/orders">Return to your orders</Link>
      </div>
    );
  async function cancel() {
    setPending(true);
    try {
      await services.orders.cancel(order.id);
      await data.refresh();
      query.retry();
      setConfirming(false);
      notify("Order cancelled. Inventory was updated by the store.");
    } catch (error) {
      notify(error.message, "error");
    } finally {
      setPending(false);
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
        Created {new Date(order.createdAt).toLocaleString()}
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
        <p className="alert alert-secondary">This order was cancelled.</p>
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
        <span>Total</span>
        <strong>{formatCents(order.totalCents)}</strong>
      </div>
      {["Pending", "Confirmed"].includes(order.status) &&
        (confirming ? (
          <div className="alert alert-warning mt-3">
            <p>Cancel this order?</p>
            <button
              className="btn btn-danger btn-sm me-2"
              disabled={pending}
              onClick={cancel}
            >
              {pending ? "Cancelling…" : "Confirm cancellation"}
            </button>
            <button
              className="btn btn-outline-brand btn-sm"
              disabled={pending}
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
            Cancel order
          </button>
        ))}
      <Link className="d-block mt-3" to="/account/orders">
        Back to orders
      </Link>
    </div>
  );
}
