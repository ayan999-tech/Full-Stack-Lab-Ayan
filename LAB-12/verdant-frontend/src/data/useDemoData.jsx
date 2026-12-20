import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";
import { useAuth } from "../context/AuthContext.jsx";
import { services } from "../services/serviceRegistry.js";

const StoreDataContext = createContext(null);
const emptySnapshot = { products: [], categories: [], orders: [], users: [] };

export function StoreDataProvider({ children }) {
  const { status: authStatus, user, sessionGeneration } = useAuth();
  const userId = user?.id;
  const role = user?.role;
  const [revision, setRevision] = useState(0);
  const key = `${authStatus}:${userId ?? ""}:${role ?? ""}:${sessionGeneration}:${revision}`;
  const [result, setResult] = useState(null);
  const refresh = useCallback(() => setRevision((current) => current + 1), []);

  useEffect(() => {
    if (authStatus === "initializing") return undefined;
    const controller = new AbortController();
    const options = { signal: controller.signal };
    Promise.all([
      services.products.list(options),
      services.categories.list(options),
      userId
        ? role === "admin"
          ? services.orders.all(options)
          : services.orders.mine(options)
        : Promise.resolve([]),
      role === "admin"
        ? services.users.list(options)
        : Promise.resolve(userId ? [{ id: userId, role }] : []),
    ])
      .then(([products, categories, orders, users]) => {
        const categoryIds = new Map(
          categories.map((category) => [
            category.name.toLocaleLowerCase(),
            category.id,
          ]),
        );
        setResult({
          key,
          status: "success",
          error: null,
          snapshot: {
            products: products.map((product) => ({
              ...product,
              categoryId: categoryIds.get(
                String(product.category).toLocaleLowerCase(),
              ),
            })),
            categories,
            orders,
            users,
          },
        });
      })
      .catch((cause) => {
        if (cause?.code === "ERR_CANCELED") return;
        setResult({
          key,
          status: "error",
          error: cause,
          snapshot: emptySnapshot,
        });
      });
    return () => controller.abort();
  }, [authStatus, userId, role, sessionGeneration, revision, key]);

  const current = result?.key === key ? result : null;
  const snapshot = current?.snapshot ?? emptySnapshot;
  const status =
    authStatus === "initializing" || !current ? "loading" : current.status;
  const error = current?.error ?? null;

  const value = useMemo(
    () => ({ ...snapshot, status, error, refresh }),
    [snapshot, status, error, refresh],
  );
  return (
    <StoreDataContext.Provider value={value}>
      {children}
    </StoreDataContext.Provider>
  );
}

// The historic hook name remains a compatibility alias for existing pages;
// its data is now fetched from NestJS and is never backed by browser demo storage.
// eslint-disable-next-line react-refresh/only-export-components
export function useDemoData() {
  const context = useContext(StoreDataContext);
  if (!context)
    throw new Error("useDemoData must be used inside StoreDataProvider.");
  return context;
}
