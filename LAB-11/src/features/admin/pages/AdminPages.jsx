import { useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { useDemoData } from "../../../data/useDemoData.js";
import { useNotifications } from "../../../context/NotificationContext.jsx";
import { services } from "../../../services/serviceRegistry.js";
import { formatPrice } from "../../products/productModel.js";
import { formatCents } from "../../../utils/currency.js";
import { IMAGE_FALLBACK } from "../../../config/assets.js";
import { safeImageUrl } from "../../../utils/safeImageUrl.js";

export function AdminDashboardPage() {
  const data = useDemoData();
  const metrics = [
    ["Catalog pieces", data.products.length],
    ["Categories", data.categories.length],
    ["Demo orders", data.orders.length],
    ["Demo accounts", data.users.length],
  ];
  return (
    <>
      <span className="eyebrow">Local academic storefront</span>
      <h1 className="h2 text-teal mt-2">Seller Studio</h1>
      <p className="text-slate">
        Catalog and order tools run only in this browser demonstration.
      </p>
      <div className="row g-3">
        {metrics.map(([label, value]) => (
          <div className="col-sm-6 col-xl-3" key={label}>
            <div className="admin-stat">
              <span>{label}</span>
              <strong>{value}</strong>
            </div>
          </div>
        ))}
      </div>
      <div className="admin-panel mt-4">
        <h2 className="h5">Recent demo orders</h2>
        {data.orders.slice(0, 5).map((order) => (
          <Link
            className="order-row"
            to={`/admin/orders/${encodeURIComponent(order.id)}`}
            key={order.id}
          >
            <span>
              {order.id}
              <small>{order.status}</small>
            </span>
            <strong>{formatCents(order.totalCents)}</strong>
          </Link>
        ))}
        {!data.orders.length && (
          <p className="mb-0 text-slate">No demo orders have been placed.</p>
        )}
      </div>
    </>
  );
}

function ProductForm({ product, onSave, pending, error }) {
  const data = useDemoData();
  const [form, setForm] = useState(() => ({
    name: product?.name || "",
    categoryId: product?.categoryId || data.categories[0]?.id || "",
    price: String(product?.price ?? ""),
    stock: String(product?.stock ?? 0),
    description: product?.description || "",
    imageUrl: product?.imageUrl || "",
    isFeatured: Boolean(product?.isFeatured),
  }));
  const set = (key) => (event) =>
    setForm((current) => ({
      ...current,
      [key]:
        event.target.type === "checkbox"
          ? event.target.checked
          : event.target.value,
    }));
  return (
    <div className="row g-4">
      <div className="col-lg-7">
        <form
          className="admin-panel"
          onSubmit={(event) => {
            event.preventDefault();
            onSave({
              ...form,
              price: Number(form.price),
              stock: Number(form.stock),
            });
          }}
        >
          <label className="form-label" htmlFor="product-name">
            Name
          </label>
          <input
            id="product-name"
            className="form-control mb-3"
            required
            minLength={2}
            value={form.name}
            onChange={set("name")}
          />
          <label className="form-label" htmlFor="product-category">
            Category
          </label>
          <select
            id="product-category"
            className="form-select mb-3"
            required
            value={form.categoryId}
            onChange={set("categoryId")}
          >
            {data.categories.map((category) => (
              <option key={category.id} value={category.id}>
                {category.name}
              </option>
            ))}
          </select>
          <div className="row">
            <div className="col-sm-6">
              <label className="form-label" htmlFor="product-price">
                Price
              </label>
              <input
                id="product-price"
                className="form-control mb-3"
                type="number"
                min="0.01"
                step="0.01"
                required
                value={form.price}
                onChange={set("price")}
              />
            </div>
            <div className="col-sm-6">
              <label className="form-label" htmlFor="product-stock">
                Stock
              </label>
              <input
                id="product-stock"
                className="form-control mb-3"
                type="number"
                min="0"
                step="1"
                required
                value={form.stock}
                onChange={set("stock")}
              />
            </div>
          </div>
          <label className="form-label" htmlFor="product-description">
            Description
          </label>
          <textarea
            id="product-description"
            className="form-control mb-3"
            rows="3"
            required
            value={form.description}
            onChange={set("description")}
          />
          <label className="form-label" htmlFor="product-image">
            Image URL
          </label>
          <input
            id="product-image"
            className="form-control mb-3"
            type="url"
            value={form.imageUrl}
            onChange={set("imageUrl")}
          />
          <label className="form-check mb-3">
            <input
              className="form-check-input"
              type="checkbox"
              checked={form.isFeatured}
              onChange={set("isFeatured")}
            />{" "}
            Featured in this demo catalog
          </label>
          <button className="btn btn-brand" disabled={pending}>
            Save demo product
          </button>
          {error && (
            <p className="alert alert-danger mt-3" role="alert">
              {error}
            </p>
          )}
        </form>
      </div>
      <div className="col-lg-5">
        <aside className="admin-panel">
          <span className="eyebrow">Live preview</span>
          <img
            className="admin-preview-image"
            src={safeImageUrl(form.imageUrl) || IMAGE_FALLBACK}
            alt="Product preview"
            onError={(event) => {
              event.currentTarget.onerror = null;
              event.currentTarget.src = IMAGE_FALLBACK;
            }}
          />
          <span className="product-meta">
            {data.categories.find((item) => item.id === form.categoryId)
              ?.name || "Category"}
          </span>
          <h2 className="h5 text-teal mt-2">{form.name || "Product name"}</h2>
          <p className="text-slate">
            {form.description || "Product description"}
          </p>
          <strong className="price">
            {Number(form.price) > 0 ? formatPrice(Number(form.price)) : "Price"}
          </strong>
        </aside>
      </div>
    </div>
  );
}

export function AdminProductsPage() {
  const data = useDemoData();
  const { notify } = useNotifications();
  const [query, setQuery] = useState("");
  const products = useMemo(
    () =>
      data.products.filter((item) =>
        `${item.name} ${item.category}`
          .toLowerCase()
          .includes(query.toLowerCase()),
      ),
    [data.products, query],
  );
  function remove(item) {
    if (!window.confirm(`Delete ${item.name} from this demo catalog?`)) return;
    try {
      services.products.remove(item.id);
      notify("Demo product removed.");
    } catch (error) {
      notify(error.message, "error");
    }
  }
  return (
    <>
      <div className="d-flex flex-wrap justify-content-between align-items-center gap-3">
        <div>
          <span className="eyebrow">Catalog management</span>
          <h1 className="h2 text-teal mt-2">Products</h1>
        </div>
        <Link className="btn btn-brand" to="/admin/products/new">
          Add product
        </Link>
      </div>
      <label className="visually-hidden" htmlFor="admin-product-search">
        Search products
      </label>
      <input
        id="admin-product-search"
        className="form-control my-3"
        placeholder="Search demo catalog"
        value={query}
        onChange={(event) => setQuery(event.target.value)}
      />
      <div className="table-responsive admin-panel p-0">
        <table className="table align-middle mb-0">
          <thead>
            <tr>
              <th>Product</th>
              <th>Category</th>
              <th>Price</th>
              <th>Stock</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {products.map((item) => (
              <tr key={item.id}>
                <td>{item.name}</td>
                <td>{item.category}</td>
                <td>{formatPrice(item.price)}</td>
                <td>{item.stock}</td>
                <td>
                  <Link
                    className="btn btn-sm btn-outline-brand me-2"
                    to={`/admin/products/${encodeURIComponent(item.id)}/edit`}
                  >
                    Edit
                  </Link>
                  <button
                    className="btn btn-sm btn-outline-danger"
                    onClick={() => remove(item)}
                  >
                    Delete
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      {!products.length && (
        <p className="text-slate mt-3">No matching demo products.</p>
      )}
    </>
  );
}

export function AdminProductFormPage() {
  const { productId } = useParams();
  const data = useDemoData();
  const { notify } = useNotifications();
  const navigate = useNavigate();
  const [error, setError] = useState("");
  const [pending, setPending] = useState(false);
  const editing = Boolean(productId);
  const product = data.products.find((item) => item.id === productId);
  if (editing && !product)
    return (
      <div className="admin-panel">
        <h1 className="h4">Product not found</h1>
        <Link to="/admin/products">Return to products</Link>
      </div>
    );
  async function save(fields) {
    setPending(true);
    setError("");
    try {
      editing
        ? services.products.update(productId, fields)
        : services.products.create(fields);
      notify(editing ? "Demo product updated." : "Demo product created.");
      navigate("/admin/products");
    } catch (cause) {
      setError(cause.message);
    } finally {
      setPending(false);
    }
  }
  return (
    <>
      <Link to="/admin/products">← Products</Link>
      <h1 className="h2 text-teal mt-3">
        {editing ? "Edit demo product" : "Add demo product"}
      </h1>
      <p className="text-slate">
        Changes are saved to this browser's demonstration catalog.
      </p>
      <ProductForm
        key={product?.id || "new"}
        product={product}
        onSave={save}
        pending={pending}
        error={error}
      />
    </>
  );
}

export function AdminCategoriesPage() {
  const data = useDemoData();
  const { notify } = useNotifications();
  const [name, setName] = useState("");
  const [error, setError] = useState("");
  function add(event) {
    event.preventDefault();
    try {
      services.categories.create(name);
      setName("");
      setError("");
      notify("Demo category created.");
    } catch (cause) {
      setError(cause.message);
    }
  }
  function rename(item) {
    const value = window.prompt("New category name", item.name);
    if (value === null) return;
    try {
      services.categories.rename(item.id, value);
      notify("Demo category renamed.");
    } catch (cause) {
      setError(cause.message);
    }
  }
  function remove(item) {
    if (!window.confirm(`Delete the ${item.name} category?`)) return;
    try {
      services.categories.remove(item.id);
      notify("Demo category deleted.");
    } catch (cause) {
      setError(cause.message);
    }
  }
  return (
    <>
      <span className="eyebrow">Catalog organization</span>
      <h1 className="h2 text-teal mt-2">Categories</h1>
      <form className="admin-panel d-flex gap-2 flex-wrap" onSubmit={add}>
        <label className="visually-hidden" htmlFor="new-category">
          Category name
        </label>
        <input
          id="new-category"
          className="form-control flex-grow-1"
          required
          value={name}
          onChange={(event) => setName(event.target.value)}
          placeholder="New category name"
        />
        <button className="btn btn-brand">Add category</button>
      </form>
      {error && (
        <p className="alert alert-danger mt-3" role="alert">
          {error}
        </p>
      )}
      <div className="admin-panel mt-3">
        {data.categories.map((item) => (
          <div className="order-row" key={item.id}>
            <span>
              {item.name}
              <small>
                {
                  data.products.filter(
                    (product) => product.categoryId === item.id,
                  ).length
                }{" "}
                products
              </small>
            </span>
            <button
              className="btn btn-sm btn-outline-brand"
              onClick={() => rename(item)}
            >
              Rename
            </button>
            <button
              className="btn btn-sm btn-outline-danger"
              onClick={() => remove(item)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </>
  );
}

export function AdminOrdersPage() {
  const data = useDemoData();
  const [status, setStatus] = useState("All");
  const orders = data.orders.filter(
    (order) => status === "All" || order.status === status,
  );
  return (
    <>
      <span className="eyebrow">Local order workflow</span>
      <h1 className="h2 text-teal mt-2">Demo orders</h1>
      <label className="form-label" htmlFor="order-status-filter">
        Filter status
      </label>
      <select
        id="order-status-filter"
        className="form-select mb-3"
        value={status}
        onChange={(event) => setStatus(event.target.value)}
      >
        <option>All</option>
        {[
          "Pending",
          "Confirmed",
          "Processing",
          "Shipped",
          "Delivered",
          "Cancelled",
        ].map((item) => (
          <option key={item}>{item}</option>
        ))}
      </select>
      <div className="admin-panel">
        {orders.map((order) => (
          <Link
            className="order-row"
            to={`/admin/orders/${encodeURIComponent(order.id)}`}
            key={order.id}
          >
            <span>
              {order.id}
              <small>
                {data.users.find((user) => user.id === order.userId)?.email ||
                  "Demo account"}{" "}
                · {order.status}
              </small>
            </span>
            <strong>{formatCents(order.totalCents)}</strong>
          </Link>
        ))}
        {!orders.length && (
          <p className="mb-0 text-slate">No demo orders match.</p>
        )}
      </div>
    </>
  );
}

export function AdminOrderDetailsPage() {
  const { orderId } = useParams();
  const data = useDemoData();
  const { notify } = useNotifications();
  const order = data.orders.find((item) => item.id === orderId);
  if (!order)
    return (
      <div className="admin-panel">
        <h1 className="h4">Demo order not found</h1>
        <Link to="/admin/orders">Return to orders</Link>
      </div>
    );
  const transitions = {
    Pending: ["Confirmed", "Cancelled"],
    Confirmed: ["Processing", "Cancelled"],
    Processing: ["Shipped"],
    Shipped: ["Delivered"],
  };
  function setStatus(next) {
    try {
      services.orders.setStatus(order.id, next);
      notify(`Demo order marked ${next.toLowerCase()}.`);
    } catch (error) {
      notify(error.message, "error");
    }
  }
  return (
    <div className="admin-panel">
      <Link to="/admin/orders">← Orders</Link>
      <span className="eyebrow d-block mt-3">Demo order detail</span>
      <h1 className="h3 text-teal mt-2">{order.id}</h1>
      <p>
        Status: <strong>{order.status}</strong> ·{" "}
        {data.users.find((user) => user.id === order.userId)?.email ||
          "Demo account"}
      </p>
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
      <div className="summary-total">
        <span>Total</span>
        <strong>{formatCents(order.totalCents)}</strong>
      </div>
      <div className="d-flex gap-2 mt-3">
        {(transitions[order.status] || []).map((next) => (
          <button
            key={next}
            className={
              next === "Cancelled" ? "btn btn-outline-danger" : "btn btn-brand"
            }
            onClick={() => setStatus(next)}
          >
            {next === "Cancelled" ? "Cancel demo order" : `Mark ${next}`}
          </button>
        ))}
      </div>
      <p className="small text-slate mt-3 mb-0">
        Cancellation restores demo catalog inventory once.
      </p>
    </div>
  );
}

export function AdminUsersPage() {
  const data = useDemoData();
  return (
    <>
      <span className="eyebrow">Demonstration identities</span>
      <h1 className="h2 text-teal mt-2">Users</h1>
      <p className="text-slate">
        Read-only view. Passwords and authentication verifiers are never
        displayed.
      </p>
      <div className="admin-panel">
        {data.users.map((user) => (
          <div className="order-row" key={user.id}>
            <span>
              {user.name}
              <small>{user.email}</small>
            </span>
            <strong>{user.role}</strong>
          </div>
        ))}
      </div>
    </>
  );
}
