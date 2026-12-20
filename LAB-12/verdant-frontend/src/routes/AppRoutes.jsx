import { useEffect } from "react";
import { BrowserRouter, Route, Routes, useLocation } from "react-router-dom";
import { StorefrontLayout } from "../layouts/StorefrontLayout.jsx";
import { AuthLayout } from "../layouts/AuthLayout.jsx";
import HomePage from "../features/home/pages/HomePage.jsx";
import {
  CategoriesPage,
  CategoryPage,
  NewArrivalsPage,
  ShopPage,
} from "../features/products/pages/CatalogPages.jsx";
import ProductDetailsPage from "../features/products/pages/ProductDetailsPage.jsx";
import AboutPage from "../features/about/pages/AboutPage.jsx";
import WishlistPage from "../features/wishlist/pages/WishlistPage.jsx";
import { LoginPage, SignupPage } from "../features/auth/pages/AuthPages.jsx";
import { ProtectedRoute } from "./ProtectedRoute.jsx";
import { AdminRoute } from "./AdminRoute.jsx";
import { AccountLayout } from "../layouts/AccountLayout.jsx";
import { AdminLayout } from "../layouts/AdminLayout.jsx";
import {
  AccountPage,
  ProfilePage,
  SecurityPage,
} from "../features/account/pages/AccountPages.jsx";
import CartPage from "../features/cart/pages/CartPage.jsx";
import CheckoutPage from "../features/checkout/pages/CheckoutPage.jsx";
import {
  OrderConfirmationPage,
  OrderDetailsPage,
  OrderHistoryPage,
} from "../features/orders/pages/OrderPages.jsx";
import {
  AdminDashboardPage,
  AdminProductsPage,
  AdminProductFormPage,
  AdminCategoriesPage,
  AdminOrdersPage,
  AdminOrderDetailsPage,
  AdminUsersPage,
} from "../features/admin/pages/AdminPages.jsx";
import {
  AccessDeniedPage,
  NotFoundPage,
} from "../features/system/pages/SystemPages.jsx";

function RouteEffects() {
  const { pathname } = useLocation();
  useEffect(() => {
    window.scrollTo({ top: 0, behavior: "auto" });
    document.getElementById("main-content")?.focus({ preventScroll: true });
  }, [pathname]);
  useEffect(() => {
    const name =
      pathname === "/"
        ? "Thoughtfully chosen"
        : pathname.split("/").filter(Boolean).at(-1)?.replaceAll("-", " ") ||
          "Page";
    document.title = `${name.replace(/^./, (char) => char.toUpperCase())} | Verdant Market`;
  }, [pathname]);
  return null;
}

export function AppRoutes() {
  return (
    <BrowserRouter>
      <RouteEffects />
      <Routes>
        <Route element={<StorefrontLayout />}>
          <Route index element={<HomePage />} />
          <Route path="shop" element={<ShopPage />} />
          <Route path="categories" element={<CategoriesPage />} />
          <Route path="categories/:categoryName" element={<CategoryPage />} />
          <Route path="new-arrivals" element={<NewArrivalsPage />} />
          <Route path="products/:productId" element={<ProductDetailsPage />} />
          <Route path="about" element={<AboutPage />} />
          <Route path="wishlist" element={<WishlistPage />} />
          <Route path="403" element={<AccessDeniedPage />} />
          <Route element={<ProtectedRoute />}>
            <Route path="cart" element={<CartPage />} />
            <Route path="checkout" element={<CheckoutPage />} />
            <Route
              path="orders/:orderId/confirmation"
              element={<OrderConfirmationPage />}
            />
            <Route element={<AccountLayout />}>
              <Route path="account" element={<AccountPage />} />
              <Route path="account/profile" element={<ProfilePage />} />
              <Route path="account/orders" element={<OrderHistoryPage />} />
              <Route
                path="account/orders/:orderId"
                element={<OrderDetailsPage />}
              />
              <Route path="account/security" element={<SecurityPage />} />
            </Route>
          </Route>
          <Route path="*" element={<NotFoundPage />} />
        </Route>
        <Route element={<AdminRoute />}>
          <Route element={<AdminLayout />}>
            <Route path="admin" element={<AdminDashboardPage />} />
            <Route path="admin/products" element={<AdminProductsPage />} />
            <Route
              path="admin/products/new"
              element={<AdminProductFormPage />}
            />
            <Route
              path="admin/products/:productId/edit"
              element={<AdminProductFormPage />}
            />
            <Route path="admin/categories" element={<AdminCategoriesPage />} />
            <Route path="admin/orders" element={<AdminOrdersPage />} />
            <Route
              path="admin/orders/:orderId"
              element={<AdminOrderDetailsPage />}
            />
            <Route path="admin/users" element={<AdminUsersPage />} />
          </Route>
        </Route>
        <Route element={<AuthLayout />}>
          <Route path="login" element={<LoginPage />} />
          <Route path="signup" element={<SignupPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
