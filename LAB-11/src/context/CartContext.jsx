import { createContext, useCallback, useContext, useMemo } from "react";
import { useAuth } from "./AuthContext.jsx";
import { useNotifications } from "./NotificationContext.jsx";
import { useDemoData } from "../data/useDemoData.js";
import { services } from "../services/serviceRegistry.js";

const CartContext = createContext(null);

export function CartProvider({ children }) {
  const { user } = useAuth();
  const { notify } = useNotifications();
  const snapshot = useDemoData();
  const cart = useMemo(
    () => (user ? snapshot.carts[user.id] || [] : []),
    [user, snapshot.carts],
  );
  const items = useMemo(
    () =>
      cart.map((entry) => {
        const product = snapshot.products.find(
          (item) => item.id === entry.productId,
        );
        return product
          ? {
              ...product,
              quantity: entry.quantity,
              unitPriceCents: Math.round(product.price * 100),
              lineTotalCents: Math.round(product.price * 100) * entry.quantity,
            }
          : {
              id: entry.productId,
              productId: entry.productId,
              name: "Unavailable piece",
              quantity: entry.quantity,
              missing: true,
              lineTotalCents: 0,
            };
      }),
    [cart, snapshot.products],
  );
  const totalQuantity = cart.reduce((sum, item) => sum + item.quantity, 0);
  const subtotalCents = items.reduce(
    (sum, item) => sum + item.lineTotalCents,
    0,
  );
  const run = useCallback(
    (operation, success) => {
      if (!user)
        throw new Error("Sign in to use your demonstration shopping bag.");
      const result = operation(user.id);
      if (success) notify(success);
      return result;
    },
    [user, notify],
  );
  const addItem = useCallback(
    (productId, quantity = 1) =>
      run(
        (id) => services.cart.add(id, productId, quantity),
        "Added to your demonstration bag.",
      ),
    [run],
  );
  const updateQuantity = useCallback(
    (productId, quantity) =>
      run((id) => services.cart.update(id, productId, quantity)),
    [run],
  );
  const removeItem = useCallback(
    (productId) =>
      run(
        (id) => services.cart.remove(id, productId),
        "Removed from your bag.",
      ),
    [run],
  );
  const clearCart = useCallback(
    () => run((id) => services.cart.clear(id), "Your bag is clear."),
    [run],
  );
  const value = useMemo(
    () => ({
      items,
      rawItems: cart,
      totalQuantity,
      subtotalCents,
      subtotal: subtotalCents / 100,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
      isEmpty: items.length === 0,
    }),
    [
      items,
      cart,
      totalQuantity,
      subtotalCents,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ],
  );
  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

// Context hooks stay beside their providers so consumers share one context contract.
// eslint-disable-next-line react-refresh/only-export-components
export function useCart() {
  const context = useContext(CartContext);
  if (!context) throw new Error("useCart must be used inside CartProvider.");
  return context;
}
