import { del, get, post, put } from "../httpClient.js";

export const productsApi = {
  list: (options) => get("/products", options),
  featured: (options) => get("/products/featured", options),
  byCategory: (category, options) =>
    get(`/products/category/${encodeURIComponent(category)}`, options),
  get: (id, options) => get(`/products/${encodeURIComponent(id)}`, options),
  create: (product, options) => post("/products", product, options),
  update: (id, product, options) =>
    put(`/products/${encodeURIComponent(id)}`, product, options),
  remove: (id, options) => del(`/products/${encodeURIComponent(id)}`, options),
};
