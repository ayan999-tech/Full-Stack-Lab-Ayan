import { get, patch, post } from "../httpClient.js";

const titleStatus = (value) =>
  typeof value === "string"
    ? value.charAt(0).toUpperCase() + value.slice(1).toLowerCase()
    : value;

export function normalizeOrder(order) {
  return {
    ...order,
    id: String(order.id),
    totalCents: Math.round(Number(order.total) * 100),
    status: titleStatus(order.status),
    items: (order.items || []).map((item) => ({
      ...item,
      productName: item.name,
      unitPriceCents: Math.round(Number(item.unitPrice) * 100),
      lineTotalCents: Math.round(Number(item.lineTotal) * 100),
    })),
  };
}

export const ordersApi = {
  place: async (options) => normalizeOrder(await post("/orders", {}, options)),
  mine: async (options) =>
    (await get("/orders/my-orders", options)).map(normalizeOrder),
  all: async (options) => (await get("/orders", options)).map(normalizeOrder),
  get: async (id, options) =>
    normalizeOrder(await get(`/orders/${encodeURIComponent(id)}`, options)),
  cancel: async (id, options) =>
    normalizeOrder(
      await patch(`/orders/${encodeURIComponent(id)}/cancel`, {}, options),
    ),
  setStatus: async (id, status, options) => {
    if (String(status).toLowerCase() === "cancelled")
      return normalizeOrder(
        await patch(`/orders/${encodeURIComponent(id)}/cancel`, {}, options),
      );
    return normalizeOrder(
      await patch(
        `/orders/${encodeURIComponent(id)}/status`,
        { status: String(status).toLowerCase() },
        options,
      ),
    );
  },
};
