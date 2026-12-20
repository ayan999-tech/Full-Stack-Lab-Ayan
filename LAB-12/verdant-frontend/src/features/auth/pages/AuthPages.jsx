import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { BrandLogo } from "../../../components/branding/BrandLogo.jsx";
import { IMAGE_FALLBACK } from "../../../config/assets.js";
import { useAuth } from "../../../context/AuthContext.jsx";

function AuthVisual({ signup = false }) {
  return (
    <div
      className={`col-lg-6 auth-visual ${signup ? "order-1 order-lg-2" : ""}`}
    >
      <BrandLogo light />
      <div className="mt-5 pt-lg-5">
        <span className="eyebrow" style={{ color: "var(--mint)" }}>
          {signup ? "Become a member" : "Welcome back"}
        </span>
        <h1 className="mt-3 mb-3">
          {signup ? (
            <>
              Choose better.
              <br />
              <span style={{ color: "var(--mint)" }}>Keep longer.</span>
            </>
          ) : (
            <>
              Good things
              <br />
              <span style={{ color: "var(--mint)" }}>wait inside.</span>
            </>
          )}
        </h1>
        <p className="text-white-50 lead">
          {signup
            ? "From first browse to final delivery, Verdant Market keeps the experience calm, clear, and considered."
            : "Save favorites, follow new drops, and keep your thoughtfully chosen essentials in one place."}
        </p>
        <img
          src={
            signup
              ? "https://images.unsplash.com/photo-1494438639946-1ebd1d20bf85?auto=format&fit=crop&w=900&q=86"
              : "https://images.unsplash.com/photo-1497366754035-f200968a6e72?auto=format&fit=crop&w=900&q=86"
          }
          alt={signup ? "Curated desk accessories" : "Warm styled workspace"}
          loading="eager"
          onError={(event) => {
            event.currentTarget.onerror = null;
            event.currentTarget.src = IMAGE_FALLBACK;
          }}
        />
      </div>
    </div>
  );
}

function PasswordField({
  id,
  label,
  value,
  onChange,
  autoComplete,
  required = true,
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="mb-3">
      <label className="form-label" htmlFor={id}>
        {label}
      </label>
      <div className="password-input">
        <input
          className="form-control"
          id={id}
          type={visible ? "text" : "password"}
          value={value}
          onChange={onChange}
          autoComplete={autoComplete}
          required={required}
          minLength={8}
        />
        <button
          type="button"
          className="password-toggle"
          aria-label={
            visible
              ? `Hide ${label.toLowerCase()}`
              : `Show ${label.toLowerCase()}`
          }
          onClick={() => setVisible((shown) => !shown)}
        >
          {visible ? "Hide" : "Show"}
        </button>
      </div>
    </div>
  );
}

function safeReturnTo(location, role) {
  const candidate =
    location.state?.from ||
    new URLSearchParams(location.search).get("returnTo");
  if (
    typeof candidate !== "string" ||
    !candidate.startsWith("/") ||
    candidate.startsWith("//")
  )
    return role === "admin" ? "/admin" : "/account";
  if (candidate.startsWith("/admin") && role !== "admin") return "/account";
  return candidate;
}

export function LoginPage() {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [fields, setFields] = useState({ email: "", password: "" });
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const update = (key) => (event) =>
    setFields((current) => ({ ...current, [key]: event.target.value }));
  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    setPending(true);
    setMessage("");
    try {
      const user = await login(fields.email, fields.password);
      navigate(safeReturnTo(location, user.role), { replace: true });
    } catch (error) {
      setMessage(error.message || "We couldn't sign in to that demo account.");
    } finally {
      setPending(false);
      setFields((current) => ({ ...current, password: "" }));
    }
  }
  return (
    <div className="container-fluid p-0">
      <div className="row g-0 min-vh-100">
        <AuthVisual />
        <div className="col-lg-6 auth-content">
          <div className="auth-form">
            <Link className="brand-link" to="/">
              ← Back to Verdant Market
            </Link>
            <h2 className="text-teal mt-5 mb-2">Welcome back.</h2>
            <p className="text-slate mb-4">
              Sign in to continue your considered shopping routine.
            </p>
            <div
              className="alert border-0 rounded-4 py-3"
              style={{ background: "var(--sage)", color: "var(--teal)" }}
            >
              <strong className="d-block">Local demonstration sign-in</strong>
              <span className="small">
                Use synthetic demo credentials only. Do not enter a real
                password.
              </span>
              <div className="small mt-2">
                Customer: <code>customer@example.test</code> /{" "}
                <code>verdant-customer</code>
                <br />
                Administrator: <code>admin@example.test</code> /{" "}
                <code>verdant-admin</code>
              </div>
            </div>
            <form onSubmit={submit}>
              <div className="mb-3">
                <label className="form-label" htmlFor="login-email">
                  Email address
                </label>
                <input
                  className="form-control"
                  id="login-email"
                  type="email"
                  placeholder="you@example.com"
                  autoComplete="email"
                  value={fields.email}
                  onChange={update("email")}
                  required
                />
              </div>
              <PasswordField
                id="login-password"
                label="Demo password"
                value={fields.password}
                onChange={update("password")}
                autoComplete="current-password"
              />
              <p className="small text-slate mb-3">
                This tab's demonstration session ends when you sign out or close
                the tab. Password reset email is not part of this demo.
              </p>
              <button
                className="btn btn-brand w-100"
                type="submit"
                disabled={pending}
              >
                {pending ? "Signing in…" : "Log in →"}
              </button>
            </form>
            {message && (
              <p className="alert alert-danger mt-3" role="alert">
                {message}
              </p>
            )}
            <div className="text-center my-4">
              <span className="small text-slate">or continue as a guest</span>
            </div>
            <Link className="btn btn-outline-brand w-100" to="/">
              Browse without signing in
            </Link>
            <p className="text-center text-slate small mt-4 mb-0">
              New here?{" "}
              <Link className="text-teal fw-bold" to="/signup">
                Create an account
              </Link>
            </p>
            <div className="row g-2 mt-4">
              {["Curated drops", "Saved pieces", "Demo checkout"].map(
                (item) => (
                  <div className="col-4" key={item}>
                    <div className="benefit-line">
                      <i aria-hidden="true">✓</i>
                      <span>{item}</span>
                    </div>
                  </div>
                ),
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export function SignupPage() {
  const { register } = useAuth();
  const navigate = useNavigate();
  const [fields, setFields] = useState({
    name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [terms, setTerms] = useState(false);
  const [message, setMessage] = useState("");
  const [pending, setPending] = useState(false);
  const update = (key) => (event) =>
    setFields((current) => ({ ...current, [key]: event.target.value }));
  async function submit(event) {
    event.preventDefault();
    if (pending) return;
    if (fields.password !== fields.confirm) {
      setMessage("Passwords must match.");
      return;
    }
    if (!terms) {
      setMessage("Please review and accept the terms to continue.");
      return;
    }
    setPending(true);
    setMessage("");
    try {
      await register({
        name: fields.name,
        email: fields.email,
        password: fields.password,
      });
      navigate("/account", { replace: true });
    } catch (error) {
      setMessage(error.message || "We couldn't create this demo account.");
    } finally {
      setPending(false);
      setFields((current) => ({ ...current, password: "", confirm: "" }));
    }
  }
  return (
    <div className="container-fluid p-0">
      <div className="row g-0 min-vh-100">
        <div className="col-lg-6 auth-content order-2 order-lg-1">
          <div className="auth-form">
            <Link className="brand-link" to="/">
              ← Back to Verdant Market
            </Link>
            <h2 className="text-teal mt-5 mb-2">Start your better routine.</h2>
            <p className="text-slate mb-4">
              Create a local demonstration account to save a bag and place demo
              orders.
            </p>
            <form onSubmit={submit}>
              <div className="mb-3">
                <label className="form-label" htmlFor="signup-name">
                  Full name
                </label>
                <input
                  className="form-control"
                  id="signup-name"
                  autoComplete="name"
                  value={fields.name}
                  onChange={update("name")}
                  required
                  minLength={2}
                />
              </div>
              <div className="mb-3">
                <label className="form-label" htmlFor="signup-email">
                  Email address
                </label>
                <input
                  className="form-control"
                  id="signup-email"
                  type="email"
                  placeholder="you@example.test"
                  autoComplete="email"
                  value={fields.email}
                  onChange={update("email")}
                  required
                />
              </div>
              <div className="row g-3">
                <div className="col-md-6">
                  <PasswordField
                    id="signup-password"
                    label="Demo password"
                    value={fields.password}
                    onChange={update("password")}
                    autoComplete="new-password"
                  />
                </div>
                <div className="col-md-6">
                  <PasswordField
                    id="signup-confirm"
                    label="Confirm demo password"
                    value={fields.confirm}
                    onChange={update("confirm")}
                    autoComplete="new-password"
                  />
                </div>
              </div>
              <div className="form-check my-4">
                <input
                  className="form-check-input"
                  id="terms"
                  type="checkbox"
                  checked={terms}
                  onChange={(event) => setTerms(event.target.checked)}
                />
                <label
                  className="form-check-label small text-slate"
                  htmlFor="terms"
                >
                  I understand this is a local academic demonstration.
                </label>
              </div>
              <button
                className="btn btn-brand w-100"
                type="submit"
                disabled={pending}
              >
                {pending ? "Creating demo account…" : "Create demo account →"}
              </button>
            </form>
            {message && (
              <p className="alert alert-danger mt-3" role="alert">
                {message}
              </p>
            )}
            <p className="text-center text-slate small mt-4 mb-0">
              Already have a demo account?{" "}
              <Link className="text-teal fw-bold" to="/login">
                Log in
              </Link>
            </p>
            <div
              className="alert mt-4 mb-0 border-0 rounded-4"
              style={{ background: "var(--sage)", color: "var(--teal)" }}
            >
              <strong className="d-block mb-1">A calmer way to shop.</strong>
              <span className="small">
                Demo account details stay within this browser application.
              </span>
            </div>
          </div>
        </div>
        <AuthVisual signup />
      </div>
    </div>
  );
}
