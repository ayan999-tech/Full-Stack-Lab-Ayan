import { WishlistProvider } from "../context/WishlistContext.jsx";
import { NotificationProvider } from "../context/NotificationContext.jsx";
import { AuthProvider } from "../context/AuthContext.jsx";
import { CartProvider } from "../context/CartContext.jsx";
import { StoreDataProvider } from "../data/useDemoData.jsx";

export function AppProviders({ children }) {
  return (
    <NotificationProvider>
      <AuthProvider>
        <StoreDataProvider>
          <CartProvider>
            <WishlistProvider>{children}</WishlistProvider>
          </CartProvider>
        </StoreDataProvider>
      </AuthProvider>
    </NotificationProvider>
  );
}
