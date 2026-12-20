import { productsApi } from "../../services/api/products.api.js";

export const getProducts = (options) => productsApi.list(options);
export const getFeaturedProducts = (options) => productsApi.featured(options);
export const getProductsByCategory = (category) =>
  productsApi.byCategory(category);
export const getProduct = (id) => productsApi.get(id);
