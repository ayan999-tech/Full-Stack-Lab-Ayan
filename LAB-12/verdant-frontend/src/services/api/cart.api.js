import { del, get, patch, post } from "../httpClient.js";

export const cartApi = {
  get: (options) => get("/cart", options),
  add: (productId, quantity = 1, options) =>
    post("/cart/items", { productId: Number(productId), quantity }, options),
  update: (productId, quantity, options) =>
    patch(
      `/cart/items/${encodeURIComponent(productId)}`,
      { quantity },
      options,
    ),
  remove: (productId, options) =>
    del(`/cart/items/${encodeURIComponent(productId)}`, options),
  clear: (options) => del("/cart", options),
};
