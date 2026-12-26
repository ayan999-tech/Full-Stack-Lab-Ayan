import { categoriesApi } from "../../services/api/categories.api.js";

export const getCategories = (options) => categoriesApi.list(options);
export const getCategory = (id, options) => categoriesApi.get(id, options);
