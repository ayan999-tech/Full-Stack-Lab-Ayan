import { createDemoSeed } from "./seed/demoSeed.js";
import { DEMO_STORAGE_KEY, readJson, writeJson, removeKey } from "./storage.js";
import { safeImageUrl } from "../utils/safeImageUrl.js";

export class DemoDomainError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "DemoDomainError";
    this.code = code;
  }
}

function validateProductFields(product) {
  const price = Number(product.price);
  const stock = Number(product.stock);
  if (typeof product.name !== "string" || product.name.trim().length < 2)
    throw new DemoDomainError(
      "INVALID_PRODUCT_NAME",
      "Product names need at least two characters.",
    );
  if (
    !Number.isFinite(price) ||
    price <= 0 ||
    Math.abs(price * 100 - Math.round(price * 100)) > 1e-7
  )
    throw new DemoDomainError(
      "INVALID_PRODUCT_PRICE",
      "Enter a positive price with no more than two decimal places.",
    );
  if (!Number.isInteger(stock) || stock < 0)
    throw new DemoDomainError(
      "INVALID_PRODUCT_STOCK",
      "Stock must be a whole number of zero or more.",
    );
  if (product.imageUrl && !safeImageUrl(product.imageUrl))
    throw new DemoDomainError(
      "INVALID_PRODUCT_IMAGE",
      "Product images must use a safe HTTP or HTTPS URL.",
    );
}

export function isValidDemoSnapshot(value) {
  if (
    value?.version !== 1 ||
    !Array.isArray(value.products) ||
    !Array.isArray(value.categories) ||
    !Array.isArray(value.users) ||
    !value.carts ||
    typeof value.carts !== "object" ||
    Array.isArray(value.carts) ||
    !Array.isArray(value.orders)
  )
    return false;
  const categoriesValid = value.categories.every(
    (item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      item.name.trim(),
  );
  const productsValid = value.products.every(
    (item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.category === "string" &&
      typeof item.categoryId === "string" &&
      typeof item.description === "string" &&
      typeof item.imageUrl === "string" &&
      Number.isFinite(item.price) &&
      item.price >= 0 &&
      Number.isInteger(item.stock) &&
      item.stock >= 0 &&
      typeof item.isFeatured === "boolean",
  );
  const usersValid = value.users.every(
    (item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.name === "string" &&
      typeof item.email === "string" &&
      ["customer", "admin"].includes(item.role),
  );
  const cartsValid = Object.entries(value.carts).every(
    ([userId, items]) =>
      typeof userId === "string" &&
      Array.isArray(items) &&
      items.every(
        (item) =>
          item &&
          typeof item.productId === "string" &&
          Number.isInteger(item.quantity) &&
          item.quantity > 0,
      ),
  );
  const ordersValid = value.orders.every(
    (item) =>
      item &&
      typeof item.id === "string" &&
      typeof item.userId === "string" &&
      [
        "Pending",
        "Confirmed",
        "Processing",
        "Shipped",
        "Delivered",
        "Cancelled",
      ].includes(item.status) &&
      Array.isArray(item.items) &&
      Number.isInteger(item.totalCents) &&
      item.totalCents >= 0 &&
      item.items.every(
        (line) =>
          line &&
          typeof line.productId === "string" &&
          typeof line.productName === "string" &&
          Number.isInteger(line.unitPriceCents) &&
          Number.isInteger(line.quantity) &&
          line.quantity > 0 &&
          line.lineTotalCents === line.unitPriceCents * line.quantity,
      ),
  );
  return (
    categoriesValid && productsValid && usersValid && cartsValid && ordersValid
  );
}

let state = (() => {
  const stored = readJson(DEMO_STORAGE_KEY);
  return isValidDemoSnapshot(stored) ? stored : createDemoSeed();
})();
let listeners = new Set();

function publish(next) {
  state = next;
  writeJson(DEMO_STORAGE_KEY, state);
  listeners.forEach((listener) => listener());
  return state;
}

export const subscribeDemoData = (listener) => {
  listeners.add(listener);
  return () => listeners.delete(listener);
};
export const getDemoSnapshot = () => state;
export const getDemoServerSnapshot = () => state;
export const getDemoPersistenceAvailable = () => {
  try {
    window.localStorage.setItem(`${DEMO_STORAGE_KEY}-probe`, "1");
    window.localStorage.removeItem(`${DEMO_STORAGE_KEY}-probe`);
    return true;
  } catch {
    return false;
  }
};

export const demoRepository = {
  reset() {
    removeKey(DEMO_STORAGE_KEY);
    return publish(createDemoSeed());
  },
  getProducts() {
    return state.products.map((item) => ({ ...item }));
  },
  getProduct(id) {
    const item = state.products.find(
      (entry) => String(entry.id) === String(id),
    );
    return item ? { ...item } : null;
  },
  getCategories() {
    return state.categories.map((item) => ({ ...item }));
  },
  getCategory(idOrName) {
    const item = state.categories.find(
      (entry) =>
        String(entry.id) === String(idOrName) ||
        entry.name.toLowerCase() === String(idOrName).toLowerCase(),
    );
    return item ? { ...item } : null;
  },
  getUsers() {
    return state.users.map(({ id, name, email, role, createdAt }) => ({
      id,
      name,
      email,
      role,
      createdAt,
    }));
  },
  getUser(id) {
    const {
      id: userId,
      name,
      email,
      role,
      createdAt,
    } = state.users.find((entry) => entry.id === id) || {};
    return userId ? { id: userId, name, email, role, createdAt } : null;
  },
  createUser(user) {
    if (
      state.users.some(
        (entry) => entry.email.toLowerCase() === user.email.toLowerCase(),
      )
    )
      throw new DemoDomainError(
        "DUPLICATE_EMAIL",
        "An account with this email already exists.",
      );
    publish({ ...state, users: [...state.users, { ...user }] });
    return { ...user };
  },
  updateUser(id, changes) {
    if (
      state.users.some(
        (entry) =>
          entry.id !== id &&
          entry.email.toLowerCase() === changes.email?.toLowerCase(),
      )
    )
      throw new DemoDomainError(
        "DUPLICATE_EMAIL",
        "That email is already used by another demo account.",
      );
    const current = demoRepository.getUser(id);
    if (!current)
      throw new DemoDomainError(
        "USER_NOT_FOUND",
        "Demo account was not found.",
      );
    const next = { ...current, ...changes, id: current.id, role: current.role };
    publish({
      ...state,
      users: state.users.map((entry) => (entry.id === id ? next : entry)),
    });
    return { ...next };
  },
  getCart(userId) {
    return (state.carts[userId] || []).map((item) => ({ ...item }));
  },
  addCartItem(userId, productId, quantity = 1) {
    const product = demoRepository.getProduct(productId);
    if (!product)
      throw new DemoDomainError(
        "PRODUCT_NOT_FOUND",
        "This product is no longer available.",
      );
    if (!Number.isInteger(quantity) || quantity < 1)
      throw new DemoDomainError(
        "INVALID_QUANTITY",
        "Choose a whole-number quantity of at least one.",
      );
    const current = demoRepository.getCart(userId);
    const total =
      (current.find((item) => item.productId === productId)?.quantity || 0) +
      quantity;
    if (product.stock < 1 || total > product.stock)
      throw new DemoDomainError(
        "INSUFFICIENT_STOCK",
        "The requested quantity is not available.",
      );
    const next = current.filter((item) => item.productId !== productId);
    next.push({ productId, quantity: total });
    publish({ ...state, carts: { ...state.carts, [userId]: next } });
    return demoRepository.getCart(userId);
  },
  updateCartQuantity(userId, productId, quantity) {
    if (!Number.isInteger(quantity) || quantity < 1)
      throw new DemoDomainError(
        "INVALID_QUANTITY",
        "Choose a whole-number quantity of at least one.",
      );
    const product = demoRepository.getProduct(productId);
    if (!product)
      throw new DemoDomainError(
        "PRODUCT_NOT_FOUND",
        "This product is no longer available.",
      );
    if (quantity > product.stock)
      throw new DemoDomainError(
        "INSUFFICIENT_STOCK",
        "The requested quantity is not available.",
      );
    const current = demoRepository.getCart(userId);
    if (!current.some((item) => item.productId === productId))
      throw new DemoDomainError(
        "CART_ITEM_NOT_FOUND",
        "This item is no longer in the bag.",
      );
    publish({
      ...state,
      carts: {
        ...state.carts,
        [userId]: current.map((item) =>
          item.productId === productId ? { ...item, quantity } : item,
        ),
      },
    });
    return demoRepository.getCart(userId);
  },
  removeCartItem(userId, productId) {
    publish({
      ...state,
      carts: {
        ...state.carts,
        [userId]: demoRepository
          .getCart(userId)
          .filter((item) => item.productId !== productId),
      },
    });
    return demoRepository.getCart(userId);
  },
  clearCart(userId) {
    publish({ ...state, carts: { ...state.carts, [userId]: [] } });
  },
  checkout(userId) {
    const cart = demoRepository.getCart(userId);
    if (!cart.length)
      throw new DemoDomainError(
        "EMPTY_CART",
        "Add an available piece before placing a demo order.",
      );
    const lines = cart.map(({ productId, quantity }) => {
      const product = state.products.find((entry) => entry.id === productId);
      if (!product)
        throw new DemoDomainError(
          "PRODUCT_NOT_FOUND",
          "A cart product is no longer in the catalog.",
        );
      if (
        !Number.isInteger(quantity) ||
        quantity < 1 ||
        quantity > product.stock
      )
        throw new DemoDomainError(
          "INSUFFICIENT_STOCK",
          `${product.name} does not have enough stock for this order.`,
        );
      const unitPriceCents = Math.round(product.price * 100);
      return {
        productId,
        productName: product.name,
        unitPriceCents,
        quantity,
        lineTotalCents: unitPriceCents * quantity,
      };
    });
    const now = new Date().toISOString();
    const order = {
      id: `VM-${Date.now().toString(36).toUpperCase()}-${Math.random().toString(36).slice(2, 7).toUpperCase()}`,
      userId,
      status: "Pending",
      items: lines,
      totalCents: lines.reduce((sum, item) => sum + item.lineTotalCents, 0),
      createdAt: now,
      updatedAt: now,
    };
    const quantities = Object.fromEntries(
      cart.map((item) => [item.productId, item.quantity]),
    );
    publish({
      ...state,
      products: state.products.map((product) =>
        quantities[product.id]
          ? { ...product, stock: product.stock - quantities[product.id] }
          : product,
      ),
      carts: { ...state.carts, [userId]: [] },
      orders: [order, ...state.orders],
    });
    return { ...order, items: order.items.map((item) => ({ ...item })) };
  },
  getOrdersForUser(userId) {
    return state.orders
      .filter((order) => order.userId === userId)
      .map((order) => ({
        ...order,
        items: order.items.map((item) => ({ ...item })),
      }));
  },
  getOrders() {
    return state.orders.map((order) => ({
      ...order,
      items: order.items.map((item) => ({ ...item })),
    }));
  },
  getOrder(id) {
    const order = state.orders.find((entry) => entry.id === id);
    return order
      ? { ...order, items: order.items.map((item) => ({ ...item })) }
      : null;
  },
  cancelOrder(id, userId, isAdmin = false) {
    const order = demoRepository.getOrder(id);
    if (!order)
      throw new DemoDomainError(
        "ORDER_NOT_FOUND",
        "This demo order could not be found.",
      );
    if (!isAdmin && order.userId !== userId)
      throw new DemoDomainError(
        "ORDER_FORBIDDEN",
        "This order does not belong to the current demo account.",
      );
    if (!["Pending", "Confirmed"].includes(order.status))
      throw new DemoDomainError(
        "INVALID_ORDER_TRANSITION",
        "This order can no longer be cancelled.",
      );
    for (const item of order.items)
      if (!state.products.some((product) => product.id === item.productId))
        throw new DemoDomainError(
          "RESTOCK_REFERENCE_MISSING",
          "A product reference needed to restore stock is missing.",
        );
    const now = new Date().toISOString();
    publish({
      ...state,
      products: state.products.map((product) => {
        const item = order.items.find(
          (entry) => entry.productId === product.id,
        );
        return item
          ? { ...product, stock: product.stock + item.quantity }
          : product;
      }),
      orders: state.orders.map((entry) =>
        entry.id === id
          ? { ...entry, status: "Cancelled", updatedAt: now }
          : entry,
      ),
    });
    return demoRepository.getOrder(id);
  },
  updateOrderStatus(id, status) {
    const allowed = {
      Pending: ["Confirmed", "Cancelled"],
      Confirmed: ["Processing", "Cancelled"],
      Processing: ["Shipped"],
      Shipped: ["Delivered"],
      Delivered: [],
      Cancelled: [],
    };
    const order = demoRepository.getOrder(id);
    if (!order)
      throw new DemoDomainError(
        "ORDER_NOT_FOUND",
        "This demo order could not be found.",
      );
    if (!allowed[order.status]?.includes(status))
      throw new DemoDomainError(
        "INVALID_ORDER_TRANSITION",
        `An order cannot move from ${order.status} to ${status}.`,
      );
    if (status === "Cancelled")
      return demoRepository.cancelOrder(id, order.userId, true);
    const updatedAt = new Date().toISOString();
    publish({
      ...state,
      orders: state.orders.map((entry) =>
        entry.id === id ? { ...entry, status, updatedAt } : entry,
      ),
    });
    return demoRepository.getOrder(id);
  },
  createProduct(product) {
    validateProductFields(product);
    if (
      state.products.some(
        (entry) =>
          entry.name.toLowerCase() === product.name.trim().toLowerCase(),
      )
    )
      throw new DemoDomainError(
        "DUPLICATE_PRODUCT",
        "A product with this name already exists.",
      );
    const category = state.categories.find(
      (entry) => entry.id === product.categoryId,
    );
    if (!category)
      throw new DemoDomainError(
        "CATEGORY_NOT_FOUND",
        "Choose an existing category.",
      );
    const saved = {
      ...product,
      name: product.name.trim(),
      price: Number(product.price),
      stock: Number(product.stock),
      id: `product-${crypto.randomUUID()}`,
      category: category.name,
      createdAt: new Date().toISOString(),
    };
    publish({ ...state, products: [...state.products, saved] });
    return { ...saved };
  },
  updateProduct(id, changes) {
    validateProductFields(changes);
    const category = state.categories.find(
      (entry) => entry.id === changes.categoryId,
    );
    if (!category)
      throw new DemoDomainError(
        "CATEGORY_NOT_FOUND",
        "Choose an existing category.",
      );
    const current = demoRepository.getProduct(id);
    if (!current)
      throw new DemoDomainError(
        "PRODUCT_NOT_FOUND",
        "This product could not be found.",
      );
    if (
      state.products.some(
        (entry) =>
          entry.id !== id &&
          entry.name.toLowerCase() === changes.name.trim().toLowerCase(),
      )
    )
      throw new DemoDomainError(
        "DUPLICATE_PRODUCT",
        "A product with this name already exists.",
      );
    const updated = {
      ...current,
      ...changes,
      name: changes.name.trim(),
      price: Number(changes.price),
      stock: Number(changes.stock),
      id,
      category: category.name,
    };
    publish({
      ...state,
      products: state.products.map((product) =>
        product.id === id ? updated : product,
      ),
    });
    return { ...updated };
  },
  deleteProduct(id) {
    const product = demoRepository.getProduct(id);
    if (!product)
      throw new DemoDomainError(
        "PRODUCT_NOT_FOUND",
        "This product could not be found.",
      );
    if (
      state.orders.some(
        (order) =>
          ["Pending", "Confirmed"].includes(order.status) &&
          order.items.some((item) => item.productId === id),
      )
    )
      throw new DemoDomainError(
        "PRODUCT_ORDER_REFERENCE",
        "This product is referenced by an active cancellable order.",
      );
    publish({
      ...state,
      products: state.products.filter((entry) => entry.id !== id),
      carts: Object.fromEntries(
        Object.entries(state.carts).map(([userId, items]) => [
          userId,
          items.filter((item) => item.productId !== id),
        ]),
      ),
    });
    return product;
  },
  createCategory(name) {
    const normalized = name.trim();
    if (!normalized)
      throw new DemoDomainError("INVALID_CATEGORY", "Enter a category name.");
    if (
      state.categories.some(
        (entry) => entry.name.toLowerCase() === normalized.toLowerCase(),
      )
    )
      throw new DemoDomainError(
        "DUPLICATE_CATEGORY",
        "That category already exists.",
      );
    const id = `category-${crypto.randomUUID()}`;
    const category = { id, name: normalized, imageUrl: "" };
    publish({ ...state, categories: [...state.categories, category] });
    return { ...category };
  },
  renameCategory(id, name) {
    const normalized = name.trim();
    if (!normalized)
      throw new DemoDomainError("INVALID_CATEGORY", "Enter a category name.");
    if (
      state.categories.some(
        (entry) =>
          entry.id !== id &&
          entry.name.toLowerCase() === normalized.toLowerCase(),
      )
    )
      throw new DemoDomainError(
        "DUPLICATE_CATEGORY",
        "That category already exists.",
      );
    const category = state.categories.find((entry) => entry.id === id);
    if (!category)
      throw new DemoDomainError(
        "CATEGORY_NOT_FOUND",
        "This category could not be found.",
      );
    publish({
      ...state,
      categories: state.categories.map((entry) =>
        entry.id === id ? { ...entry, name: normalized } : entry,
      ),
      products: state.products.map((product) =>
        product.categoryId === id
          ? { ...product, category: normalized }
          : product,
      ),
    });
  },
  deleteCategory(id) {
    if (!state.categories.some((entry) => entry.id === id))
      throw new DemoDomainError(
        "CATEGORY_NOT_FOUND",
        "This category could not be found.",
      );
    if (state.products.some((product) => product.categoryId === id))
      throw new DemoDomainError(
        "CATEGORY_IN_USE",
        "Move or remove this category's products before deleting it.",
      );
    publish({
      ...state,
      categories: state.categories.filter((entry) => entry.id !== id),
    });
  },
};
