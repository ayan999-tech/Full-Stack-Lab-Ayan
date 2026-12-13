import { productsService } from "./local/productsService.js";
import { categoriesService } from "./local/categoriesService.js";
import { cartService } from "./local/cartService.js";
import { ordersService } from "./local/ordersService.js";
import { authService } from "./local/authService.js";
import { demoRepository } from "../data/localRepository.js";
import {
  DEMO_CREDENTIALS_KEY,
  DEMO_SESSION_KEY,
  WISHLIST_STORAGE_KEY,
  removeKey,
  removeSessionKey,
} from "../data/storage.js";

export const services = {
  auth: authService,
  products: productsService,
  categories: categoriesService,
  cart: cartService,
  orders: ordersService,
  users: {
    list: async () => demoRepository.getUsers(),
    get: async (id) => demoRepository.getUser(id),
  },
  demo: {
    ...demoRepository,
    reset() {
      demoRepository.reset();
      removeKey(DEMO_CREDENTIALS_KEY);
      removeSessionKey(DEMO_SESSION_KEY);
      removeKey(WISHLIST_STORAGE_KEY);
    },
  },
};
