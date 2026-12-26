import { useDemoData } from "../../../data/useDemoData.jsx";
import { normalizeCategory, normalizeProduct } from "../productModel.js";

export function useProducts() {
  const data = useDemoData();
  return {
    status: data.status,
    data: data.products.map(normalizeProduct),
    error: data.error,
    retry: data.refresh,
  };
}

export function useCategories() {
  const data = useDemoData();
  return {
    status: data.status,
    data: data.categories.map(normalizeCategory),
    error: data.error,
    retry: data.refresh,
  };
}
