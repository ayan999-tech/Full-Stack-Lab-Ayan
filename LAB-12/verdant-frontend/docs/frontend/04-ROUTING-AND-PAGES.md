# Route inventory and implementation status

Routes are client-side React Router paths. Detail routes count as a single pattern. Wildcard `*` handles not-found paths. All 28 planned patterns are mounted; direct-load behavior is browser-tested for representative public and protected paths. Admin route authorization is a client-only demonstration gate.

| # | Pattern | Page / layout | Status |
|---:|---|---|---|
| 1 | `/` | HomePage / Storefront | Implemented |
| 2 | `/shop` | ShopPage / Storefront | Implemented; URL search/filter/sort |
| 3 | `/categories` | CategoriesPage / Storefront | Implemented |
| 4 | `/categories/:categoryName` | CategoryPage / Storefront | Implemented |
| 5 | `/new-arrivals` | NewArrivalsPage / Storefront | Implemented |
| 6 | `/products/:productId` | ProductDetailsPage / Storefront | Implemented |
| 7 | `/about` | AboutPage / Storefront | Implemented |
| 8 | `/login` | LoginPage / AuthLayout | Implemented with local demo auth |
| 9 | `/signup` | SignupPage / AuthLayout | Implemented; customer role only |
| 10 | `/403` | AccessDeniedPage / Storefront | Implemented |
| 11 | `*` | NotFoundPage / Storefront | Implemented |
| 12 | `/wishlist` | WishlistPage / Storefront | Implemented; device-local |
| 13 | `/cart` | CartPage / protected Storefront | Implemented; local demo |
| 14 | `/checkout` | CheckoutPage / protected Storefront | Implemented; no payment or personal delivery data |
| 15 | `/orders/:orderId/confirmation` | OrderConfirmationPage / protected Storefront | Implemented; order owner checked |
| 16 | `/account` | AccountPage / AccountLayout | Implemented |
| 17 | `/account/profile` | ProfilePage / AccountLayout | Implemented |
| 18 | `/account/orders` | OrderHistoryPage / AccountLayout | Implemented |
| 19 | `/account/orders/:orderId` | OrderDetailsPage / AccountLayout | Implemented; ownership/cancel boundary |
| 20 | `/account/security` | SecurityPage / AccountLayout | Implemented; demo verifier only |
| 21 | `/admin` | AdminDashboardPage / AdminLayout | Implemented; counts derive from local demo data |
| 22 | `/admin/products` | AdminProductsPage / AdminLayout | Implemented |
| 23 | `/admin/products/new` | AdminProductFormPage / AdminLayout | Implemented |
| 24 | `/admin/products/:productId/edit` | AdminProductFormPage / AdminLayout | Implemented |
| 25 | `/admin/categories` | AdminCategoriesPage / AdminLayout | Implemented |
| 26 | `/admin/orders` | AdminOrdersPage / AdminLayout | Implemented |
| 27 | `/admin/orders/:orderId` | AdminOrderDetailsPage / AdminLayout | Implemented |
| 28 | `/admin/users` | AdminUsersPage / AdminLayout | Implemented; read-only and no credential disclosure |

The demo gate does not protect data from a person who can inspect browser storage or source code. A future real deployment must put access rules in an authoritative backend. Direct URL, reload, protected redirects and navigation behavior are covered by Playwright journeys; see `09-FRONTEND-VERIFICATION.md`.
