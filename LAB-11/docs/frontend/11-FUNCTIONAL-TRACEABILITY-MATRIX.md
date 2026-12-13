# Prompt 03 functional traceability matrix

**Legend:** Implemented means the named browser-local demonstration behavior exists. E2E means exercised by the production-preview Playwright suite. No row establishes backend or production security.

| ID | Requirement | Implementation | Evidence/status |
|---|---|---|---|
| P03-DATA-01 | Seed/reset catalog and demo users | `src/data/seed/demoSeed.js`, `localRepository.js`, Account Overview reset | Unit tests; E2E fixture fresh-state setup |
| P03-DATA-02 | Persist versioned demo state | `src/data/storage.js`, `useDemoData.js` | Repository test checks schema version |
| P03-AUTH-01 | Synthetic login/register, role defaults customer | `authService.js`, `AuthContext.jsx`, `AuthPages.jsx` | Auth service tests; E2E customer/admin login |
| P03-AUTH-02 | Tab session, logout, protected redirects | `AuthContext.jsx`, `ProtectedRoute.jsx` | E2E protected customer route; session-only by design |
| P03-AUTH-03 | Profile and password update | `AccountPages.jsx`, auth service | Implemented; unit coverage partial |
| P03-CART-01 | Quantity/stock validation and bag totals | `CartContext.jsx`, `localRepository.js`, `CartPage.jsx` | Repository unit test; customer E2E |
| P03-WISH-01 | Save/remove IDs and stale item handling | `WishlistContext.jsx`, `WishlistPage.jsx` | Existing wishlist component tests |
| P03-ORDER-01 | Atomic checkout, snapshot prices, stock decrement | Repository and `CheckoutPage.jsx` | Atomicity/invariant test; E2E create |
| P03-ORDER-02 | Order ownership and cancellation/restock once | `OrderPages.jsx`, repository | Repository test; E2E cancellation |
| P03-ADMIN-01 | Deny guest/customer, admit demo admin | `AdminRoute.jsx`, `AdminLayout.jsx` | E2E unauthorized customer and admin |
| P03-ADMIN-02 | Dashboard metrics derive from demo data | `AdminDashboardPage` | Implemented; admin route visit |
| P03-ADMIN-03 | Product create/read/update/delete and preview | `AdminPages.jsx`, repository | E2E create; additional operations partly unit-tested |
| P03-ADMIN-04 | Category add/rename/delete reference rules | `AdminCategoriesPage`, repository | Repository tests; UI behavior implemented |
| P03-ADMIN-05 | Order list/status lifecycle | `AdminOrdersPage`, repository | Implemented; admin detail/status UI not fully E2E covered |
| P03-ADMIN-06 | User list without password exposure | `AdminUsersPage`, sanitized repository listing | Implemented read-only; E2E route inventory may be extended |
| P03-INDEP-01 | Operate without NestJS/API traffic | Local services, no Vite proxy | E2E asserts no `/api`/backend requests |
| P03-SAFE-01 | No card data, fake payments, real user password prompt | Explicit demo copy and no such fields | Source review; checkout E2E |
| P03-VIS-01 | Keep protected CSS checksum/source visuals | Protected stylesheet and legacy archive | SHA-256 comparison; visual captures; remote image parity limitation |
| P03-VERIFY-01 | Coverage target 90/85/90/90 | Current test suite | Not met; see actual V8 report |

## Complete route traceability

All 28 patterns and page links are itemized in `04-ROUTING-AND-PAGES.md`. Current route presence is not equivalent to exhaustive route-specific behavior coverage. The final evidence file lists which journeys were actually automated.
