import { WishlistProvider } from "../context/WishlistContext.jsx";
import { NotificationProvider } from "../context/NotificationContext.jsx";
import { AuthProvider } from "../context/AuthContext.jsx";
import { CartProvider } from "../context/CartContext.jsx";

export function AppProviders({ children }) {
  return (
    <NotificationProvider>
      <AuthProvider>
        <CartProvider>
          <WishlistProvider>{children}</WishlistProvider>
        </CartProvider>
      </AuthProvider>
    </NotificationProvider>
  );
}
