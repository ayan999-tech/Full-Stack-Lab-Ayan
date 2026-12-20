import { productsService } from "../../services/local/productsService.js";

export const getProducts = () => productsService.list();
export const getFeaturedProducts = () => productsService.featured();
export const getProductsByCategory = (category) =>
  productsService.byCategory(category);
export const getProduct = (id) => productsService.get(id);
