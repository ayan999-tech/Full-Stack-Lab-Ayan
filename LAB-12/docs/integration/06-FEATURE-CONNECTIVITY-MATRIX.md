# Feature connectivity matrix

| Feature | Current implementation | Status |
|---|---|---|
| Login/register/logout | AuthContext → auth API; `/users/me` confirms login | Implemented; live API blocked |
| Profile/password | Users API; password change clears client session | Implemented; live API blocked |
| Product/category catalog | StoreDataProvider and feature APIs | Implemented; live API blocked |
| Product detail | Abortable product fetch | Implemented; live API blocked |
| Wishlist | Device-local product IDs resolved against API catalog | Local by design |
| Cart | CartContext API fetch/mutations and server response mapping | Implemented; live API blocked |
| Checkout | POST `/orders`, refresh cart, route to returned order ID | Implemented; transaction not live-verified |
| Customer order history/detail/cancel | Current-user order list and order API | Implemented; live API blocked |
| Admin products/categories | Protected API mutations, refresh store snapshot | Implemented; live API blocked |
| Admin orders/users | Admin API listing and order status | Implemented; live API blocked |
| Dashboard | Counts from loaded catalog, category, order and user results | Implemented; no unsupported revenue claims |

Demo data repositories are not in the runtime `serviceRegistry`; they remain only in older isolated repository/auth tests. Unsupported wishlist synchronization, payments, shipping/tracking, profile email changes, account suspension and user deletion remain out of scope.
