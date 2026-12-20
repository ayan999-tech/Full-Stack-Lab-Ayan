import { post } from "../httpClient.js";

export const authApi = {
  register: (fields, options) => post("/auth/register", fields, options),
  login: (email, password, options) =>
    post("/auth/login", { email, password }, options),
  logout: (options) => post("/auth/logout", {}, options),
};
