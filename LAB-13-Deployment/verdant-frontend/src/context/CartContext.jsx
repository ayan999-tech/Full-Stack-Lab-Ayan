import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useAuth } from "./AuthContext.jsx";
import { useNotifications } from "./NotificationContext.jsx";
import { services } from "../services/serviceRegistry.js";

const CartContext = createContext(null);
const emptyCart = { items: [], itemCount: 0, subtotal: 0 };

function mapCart(payload) {
  const items = (payload?.items || []).map((entry) => {
    const product = entry.product;
    return product
      ? {
          ...product,
          id: entry.productId,
          productId: entry.productId,
          quantity: entry.quantity,
          unitPriceCents: Math.round(Number(product.price) * 100),
          lineTotalCents: Math.round(Number(entry.lineTotal) * 100),
        }
      : {
          id: entry.productId,
          productId: entry.productId,
          name: "Unavailable piece",
          quantity: entry.quantity,
          missing: true,
          unitPriceCents: 0,
          lineTotalCents: 0,
        };
  });
  return {
    items,
    rawItems: (payload?.items || []).map(({ productId, quantity }) => ({
      productId,
      quantity,
    })),
    totalQuantity: Number(payload?.itemCount || 0),
    subtotalCents: Math.round(Number(payload?.subtotal || 0) * 100),
  };
}

export function CartProvider({ children }) {
  const { user, status: authStatus, sessionGeneration } = useAuth();
  const userId = user?.id;
  const { notify } = useNotifications();
  const [snapshotState, setSnapshotState] = useState(() => ({
    userId: null,
    value: mapCart(emptyCart),
  }));
  const [loadingState, setLoadingState] = useState({
    userId: null,
    value: false,
  });
  const [pending, setPending] = useState(false);
  const [errorState, setErrorState] = useState({ userId: null, value: null });
  const mutationLock = useRef(false);
  const requestGeneration = useRef(0);

  const refresh = useCallback(async () => {
    if (!userId) {
      return mapCart(emptyCart);
    }
    const currentRequest = ++requestGeneration.current;
    setLoadingState({ userId, value: true });
    setErrorState({ userId, value: null });
    try {
      const next = mapCart(await services.cart.get());
      if (currentRequest === requestGeneration.current)
        setSnapshotState({ userId, value: next });
      return next;
    } catch (cause) {
      if (currentRequest === requestGeneration.current)
        setErrorState({ userId, value: cause });
      throw cause;
    } finally {
      if (currentRequest === requestGeneration.current)
        setLoadingState({ userId, value: false });
    }
  }, [userId]);

  useEffect(() => {
    if (authStatus === "initializing") return undefined;
    let active = true;
    if (!userId) {
      requestGeneration.current += 1;
      return undefined;
    }
    const currentRequest = ++requestGeneration.current;
    services.cart
      .get()
      .then((response) => {
        if (active && currentRequest === requestGeneration.current)
          setSnapshotState({ userId, value: mapCart(response) });
      })
      .catch((cause) => {
        if (active && currentRequest === requestGeneration.current)
          setErrorState({ userId, value: cause });
      })
      .finally(() => {
        if (active && currentRequest === requestGeneration.current)
          setLoadingState({ userId, value: false });
      });
    return () => {
      active = false;
      requestGeneration.current += 1;
    };
  }, [authStatus, userId, sessionGeneration]);

  const run = useCallback(
    async (operation, successMessage) => {
      if (!userId) throw new Error("Sign in to use your shopping bag.");
      if (mutationLock.current)
        throw new Error("A cart update is already in progress.");
      requestGeneration.current += 1;
      mutationLock.current = true;
      setPending(true);
      setErrorState({ userId, value: null });
      try {
        const result = mapCart(await operation());
        setSnapshotState({ userId, value: result });
        if (successMessage) notify(successMessage);
        return result;
      } catch (cause) {
        setErrorState({ userId, value: cause });
        throw cause;
      } finally {
        mutationLock.current = false;
        setPending(false);
      }
    },
    [userId, notify],
  );

  const addItem = useCallback(
    (productId, quantity = 1) =>
      run(() => services.cart.add(productId, quantity), "Added to your bag."),
    [run],
  );
  const updateQuantity = useCallback(
    (productId, quantity) =>
      run(() => services.cart.update(productId, quantity)),
    [run],
  );
  const removeItem = useCallback(
    (productId) =>
      run(() => services.cart.remove(productId), "Removed from your bag."),
    [run],
  );
  const clearCart = useCallback(
    () => run(() => services.cart.clear(), "Your bag is clear."),
    [run],
  );

  const snapshot =
    snapshotState.userId === userId ? snapshotState.value : mapCart(emptyCart);
  const loading =
    authStatus === "initializing" ||
    (Boolean(userId) && (loadingState.userId !== userId || loadingState.value));
  const error = errorState.userId === userId ? errorState.value : null;
  const value = useMemo(
    () => ({
      ...snapshot,
      subtotal: snapshot.subtotalCents / 100,
      isEmpty: snapshot.items.length === 0,
      loading,
      pending,
      error,
      refresh,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      snapshot,
      loading,
      pending,
      error,
      refresh,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
