import { useCallback, useEffect, useMemo, useState } from "react";
import { WishlistContext } from "./wishlistContext.js";
import { WISHLIST_STORAGE_KEY } from "../data/storage.js";

function readSavedIds() {
  try {
    const stored = window.localStorage.getItem(WISHLIST_STORAGE_KEY);
    const parsed = stored ? JSON.parse(stored) : [];
    if (!Array.isArray(parsed)) return [];
    return [
      ...new Set(
        parsed
          .filter((id) => ["string", "number"].includes(typeof id))
          .map(String),
      ),
    ];
  } catch {
    return [];
  }
}

export function WishlistProvider({ children }) {
  const [productIds, setProductIds] = useState(readSavedIds);

  useEffect(() => {
    try {
      window.localStorage.setItem(
        WISHLIST_STORAGE_KEY,
        JSON.stringify(productIds),
      );
    } catch {
      // Keep this page's wishlist usable when browser storage is unavailable.
    }
  }, [productIds]);

  const isSaved = useCallback(
    (id) => productIds.includes(String(id)),
    [productIds],
  );
  const add = useCallback((id) => {
    if (id === undefined || id === null) return;
    const normalized = String(id);
    setProductIds((current) =>
      current.includes(normalized) ? current : [...current, normalized],
    );
  }, []);
  const remove = useCallback((id) => {
    const normalized = String(id);
    setProductIds((current) =>
      current.filter((savedId) => savedId !== normalized),
    );
  }, []);
  const toggle = useCallback((id) => {
    if (id === undefined || id === null) return;
    const normalized = String(id);
    setProductIds((current) =>
      current.includes(normalized)
        ? current.filter((savedId) => savedId !== normalized)
        : [...current, normalized],
    );
  }, []);
  const clear = useCallback(() => setProductIds([]), []);

  const value = useMemo(
    () => ({
      productIds,
      count: productIds.length,
      isSaved,
      add,
      remove,
      toggle,
      clear,
    }),
    [productIds, isSaved, add, remove, toggle, clear],
  );

  return (
    <WishlistContext.Provider value={value}>
      {children}
    </WishlistContext.Provider>
  );
}
