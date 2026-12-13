import { useState } from "react";
import { Link } from "react-router-dom";
import { useAuth } from "../../../context/AuthContext.jsx";
import { useCart } from "../../../context/CartContext.jsx";
import { useWishlist } from "../../../context/useWishlist.js";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { useDemoData } from "../../../data/useDemoData.js";
import { services } from "../../../services/serviceRegistry.js";
import { formatCents } from "../../../utils/currency.js";

export function AccountPage() {
  const { user } = useAuth();
  const cart = useCart();
  const wishlist = useWishlist();
  const data = useDemoData();
  const orders = data.orders.filter((order) => order.userId === user.id);
  const latest = orders.slice(0, 3);
  return (
    <div>
      <div className="account-welcome">
        <span className="eyebrow">Your Verdant corner</span>
        <h2 className="h3 mt-2">Welcome, {user.name.split(" ")[0]}.</h2>
        <p className="mb-0">This is your standalone demonstration account.</p>
      </div>
      <div className="row g-3 mt-2">
        {[
          ["Bag items", cart.totalQuantity, "/cart"],
          ["Saved pieces", wishlist.count, "/wishlist"],
          ["Demo orders", orders.length, "/account/orders"],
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
          <h3 className="h5 text-teal">Recent demo orders</h3>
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
          <p className="text-slate mb-0">
            Your demonstration orders will appear here.
          </p>
        )}
      </div>
      <DemoResetPanel />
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
        email: fields.email.trim(),
      });
      notify("Demo profile updated.");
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
        Changes update the local demonstration identity and account header.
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
          Demo email
        </label>
        <input
          className="form-control mb-3"
          id="profile-email"
          type="email"
          required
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
      setMessage("Use at least 8 characters for this demo password.");
      return;
    }
    setPending(true);
    try {
      await changePassword(fields.current, fields.next);
      setFields({ current: "", next: "", confirm: "" });
      notify("Demonstration password changed. This tab remains signed in.");
    } catch (error) {
      setMessage(error.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <div className="account-panel">
      <span className="eyebrow">Security</span>
      <h2 className="h4 text-teal mt-2">Demo password</h2>
      <p className="text-slate">
        This local-only verifier is for the academic demonstration, not
        production security.
      </p>
      <form onSubmit={submit}>
        {[
          ["current", "Current demo password"],
          ["next", "New demo password"],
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
          {pending ? "Updating…" : "Update demo password"}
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

export function DemoResetPanel() {
  const { logout } = useAuth();
  const wishlist = useWishlist();
  const { notify } = useNotifications();
  function reset() {
    if (
      !window.confirm(
        "Reset this browser's Verdant Market demo catalog, carts, orders, and saved pieces?",
      )
    )
      return;
    services.demo.reset();
    wishlist.clear();
    logout();
    notify("Demo data reset to the original catalog.");
  }
  return (
    <div className="account-panel mt-4">
      <h3 className="h6 text-teal">Demonstration data</h3>
      <p className="small text-slate">
        Catalog, carts, and demo orders are stored locally in this browser.
      </p>
      <button
        className="btn btn-outline-brand btn-sm"
        type="button"
        onClick={reset}
      >
        Reset demo data
      </button>
    </div>
  );
}
