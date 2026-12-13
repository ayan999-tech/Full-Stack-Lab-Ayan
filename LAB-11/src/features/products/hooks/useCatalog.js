import { useCallback } from "react";
import { useDemoData } from "../../../data/useDemoData.js";
import { normalizeCategory, normalizeProduct } from "../productModel.js";

export function useProducts() {
  const data = useDemoData();
  return {
    status: "success",
    data: data.products.map(normalizeProduct),
    error: null,
    retry: useCallback(() => {}, []),
  };
}

export function useCategories() {
  const data = useDemoData();
  return {
    status: "success",
    data: data.categories.map(normalizeCategory),
    error: null,
    retry: useCallback(() => {}, []),
  };
}
