import { del, get, patch, post } from "../httpClient.js";

export const categoriesApi = {
  list: (options) => get("/categories", options),
  get: (id, options) => get(`/categories/${encodeURIComponent(id)}`, options),
  create: (name, options) => post("/categories", { name }, options),
  rename: (id, name, options) =>
    patch(`/categories/${encodeURIComponent(id)}`, { name }, options),
  remove: (id, options) =>
    del(`/categories/${encodeURIComponent(id)}`, options),
};
