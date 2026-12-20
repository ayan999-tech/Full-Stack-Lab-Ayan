# Read-only frontend compatibility analysis

## Architecture

The existing frontend documentation and source describe a React 19 / Vite standalone demo. `main.jsx` → `App` → providers/routes/layouts → feature pages → local services/repository → versioned localStorage and sessionStorage. Active local feature services call `src/data/localRepository.js`; `src/services/httpClient.js` is historical and is not imported by active services. Frontend docs explicitly say there is no backend traffic or Vite API proxy. This is a meaningful Phase 2 integration task, not an existing connected frontend.

Read-only baseline: 116 files hashed with SHA-256, excluding `node_modules`, `dist`, `build`, `coverage`, `.git` and `.vite`, saved to `%TEMP%\verdant-frontend-baseline.json`. No frontend command was run and no frontend file was edited.

## Traceability

| Frontend feature | Local service / data | Backend endpoint and data | Phase 2 action / gap |
|---|---|---|---|
| Register/login/logout | local auth service, demo users, tab session | POST `/auth/register`, `/auth/login`, `/auth/logout`; opaque token currently | Replace adapter with Axios and bearer handling; decide JWT migration then. |
| Profile/password | auth/account pages | GET/PATCH `/users/me`, PATCH `/users/me/password` | Align form fields and auth error handling. |
| Catalog/product detail | products service and local catalog | GET `/products`, `/products/featured`, `/products/category/:category`, `/products/:id` | Map exact category string and numeric price/stock. |
| Admin product editing | local repository CRUD | POST/PUT/DELETE `/products` routes (admin) | Match payload validation and deletion semantics. |
| Categories | local category service | GET collection/detail; POST/PATCH/DELETE admin | Align rename/delete restrictions. |
| Cart | CartContext/local cart service | GET `/cart`, POST/PATCH/DELETE item routes, DELETE `/cart` | Reconcile cart shape and stale/out-of-stock behavior. |
| Checkout | local repository atomic checkout | POST `/orders` | Replace local fake checkout with backend order placement; no payment API. |
| Order history/detail/cancel | local order service/pages | GET `/orders/my-orders`, GET `/orders/:id`, PATCH cancel | Preserve statuses and cancellation stock behavior. |
| Admin orders | local admin service | GET `/orders`, PATCH `/orders/:id/status` | Backend permits sequential confirmed/processing/shipped/delivered transitions. |
| Admin users | local demo user list | GET `/users`, GET `/users/:id` admin | Backend returns safe account fields; no user mutation endpoint. |
| Wishlist | local saved product IDs | No established backend endpoint | Keep device-local; no wishlist schema proposed. |
| Dashboard metrics | local demo data | No dedicated aggregate endpoint | Derive from available admin lists or explicitly scope future API. |

Frontend historical service documentation and current local architecture are not equivalent to backend contracts. Exact frontend field mapping must be checked in source during Phase 2. No Axios was installed and frontend remains untouched.
