import { get, patch } from "../httpClient.js";

export const usersApi = {
  me: (options) => get("/users/me", options),
  updateProfile: (changes, options) => patch("/users/me", changes, options),
  changePassword: (currentPassword, newPassword, options) =>
    patch("/users/me/password", { currentPassword, newPassword }, options),
  list: (options) => get("/users", options),
  get: (id, options) => get(`/users/${encodeURIComponent(id)}`, options),
};
