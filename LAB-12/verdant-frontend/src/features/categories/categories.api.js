import { categoriesService } from "../../services/local/categoriesService.js";

export const getCategories = () => categoriesService.list();
export const getCategory = (id) => categoriesService.get(id);
