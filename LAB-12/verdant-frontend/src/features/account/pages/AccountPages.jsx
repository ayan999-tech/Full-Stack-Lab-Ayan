import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useCart } from "../../../context/CartContext.jsx";
import { useWishlist } from "../../../context/useWishlist.js";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { useDemoData } from "../../../data/useDemoData.jsx";
import { formatCents } from "../../../utils/currency.js";
import {
  ErrorState,
  LoadingState,
} from "../../../components/feedback/DataState.jsx";

export function AccountPage() {
  const { user } = useAuth();
  const cart = useCart();
  const wishlist = useWishlist();
  const data = useDemoData();
  if (data.status === "loading")
    return <LoadingState label="Loading your account" />;
  if (data.error) return <ErrorState error={data.error} retry={data.refresh} />;
  const orders = data.orders.filter((order) => order.userId === user.id);
  const latest = orders.slice(0, 3);
  return (
    <div>
      <div className="account-welcome">
        <span className="eyebrow">Your Verdant corner</span>
        <h2 className="h3 mt-2">Welcome, {user.name.split(" ")[0]}.</h2>
        <p className="mb-0">
          This is your account connected to Verdant Market.
        </p>
      </div>
      <div className="row g-3 mt-2">
        {[
          ["Bag items", cart.totalQuantity, "/cart"],
          ["Saved pieces", wishlist.count, "/wishlist"],
          ["Orders", orders.length, "/account/orders"],
        ].map(([label, count, to]) => (
          <div className="col-md-4" key={label}>
            <Link className="account-stat" to={to}>
              <span>{label}</span>
              <strong>{count}</strong>
            </Link>
          </div>
        ))}
      </div>
      <div className="account-panel mt-4">
        <div className="d-flex justify-content-between align-items-center">
          <h3 className="h5 text-teal">Recent orders</h3>
          <Link to="/account/orders">View all</Link>
        </div>
        {latest.length ? (
          latest.map((order) => (
            <Link
              className="order-row"
              to={`/account/orders/${order.id}`}
              key={order.id}
            >
              <span>
                {order.id}
                <small>{new Date(order.createdAt).toLocaleDateString()}</small>
              </span>
              <span>{order.status}</span>
              <strong>{formatCents(order.totalCents)}</strong>
            </Link>
          ))
        ) : (
          <p className="text-slate mb-0">Your orders will appear here.</p>
        )}
      </div>
    </div>
  );
}

export function ProfilePage() {
  const { user, updateProfile } = useAuth();
  const { notify } = useNotifications();
  const [fields, setFields] = useState({ name: user.name, email: user.email });
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setPending(true);
    setMessage("");
    try {
      await updateProfile({
        name: fields.name.trim(),
      });
      notify("Profile updated.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="account-panel">
      <span className="eyebrow">Profile</span>
      <h2 className="h4 text-teal mt-2">Your details</h2>
      <p className="text-slate">
        Changes are saved to your Verdant Market account.
      </p>
      <form onSubmit={submit}>
        <label className="form-label" htmlFor="profile-name">
          Name
        </label>
        <input
          className="form-control mb-3"
          id="profile-name"
          minLength={2}
          required
          value={fields.name}
          onChange={(event) =>
            setFields({ ...fields, name: event.target.value })
          }
        />
        <label className="form-label" htmlFor="profile-email">
          Email address
        </label>
        <input
          className="form-control mb-3"
          id="profile-email"
          type="email"
          readOnly
          value={fields.email}
          onChange={(event) =>
            setFields({ ...fields, email: event.target.value })
          }
        />
        <button className="btn btn-brand" disabled={pending}>
          {pending ? "Saving…" : "Save profile"}
        </button>
      </form>
      {message && (
        <p className="alert alert-danger mt-3" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}

export function SecurityPage() {
  const { changePassword } = useAuth();
  const { notify } = useNotifications();
  const [fields, setFields] = useState({ current: "", next: "", confirm: "" });
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  async function submit(event) {
    event.preventDefault();
    setMessage("");
    if (fields.next !== fields.confirm) {
      setMessage("New passwords must match.");
      return;
    }
    if (fields.next.length < 8) {
      setMessage("Use at least 8 characters for the new password.");
      return;
    }
    setPending(true);
    try {
      await changePassword(fields.current, fields.next);
      setFields({ current: "", next: "", confirm: "" });
      notify("Password changed. Sign in again with your new password.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="account-panel">
      <span className="eyebrow">Security</span>
      <h2 className="h4 text-teal mt-2">Password</h2>
      <p className="text-slate">
        Changing your password signs out existing sessions, including this tab.
      </p>
      <form onSubmit={submit}>
        {[
          ["current", "Current password"],
          ["next", "New password"],
          ["confirm", "Confirm new password"],
        ].map(([key, label]) => (
          <div key={key}>
            <label className="form-label" htmlFor={`security-${key}`}>
              {label}
            </label>
            <input
              className="form-control mb-3"
              id={`security-${key}`}
              type="password"
              autoComplete="off"
              minLength={key === "current" ? undefined : 8}
              required
              value={fields[key]}
              onChange={(event) =>
                setFields({ ...fields, [key]: event.target.value })
              }
            />
          </div>
        ))}
        <button className="btn btn-brand" disabled={pending}>
          {pending ? "Updating…" : "Update password"}
        </button>
      </form>
      {message && (
        <p className="alert alert-danger mt-3" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
