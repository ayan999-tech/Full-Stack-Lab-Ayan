import { authApi } from "./api/auth.api.js";
import { cartApi } from "./api/cart.api.js";
import { categoriesApi } from "./api/categories.api.js";
import { ordersApi } from "./api/orders.api.js";
import { productsApi } from "./api/products.api.js";
import { usersApi } from "./api/users.api.js";

export const services = {
  auth: authApi,
  users: usersApi,
  products: productsApi,
  categories: categoriesApi,
  cart: cartApi,
  orders: ordersApi,
};
