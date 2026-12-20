# Current frontend architecture — Prompt 03

Prompt 03 supersedes previous backend-dependent frontend notes and defines this application as a standalone academic demo.

## Runtime flow

```text
index.html → main.jsx → App → AppProviders → BrowserRouter / layouts / routes
                                           ↓
                            feature pages and controlled UI state
                                           ↓
                   local feature services → demoRepository
                                           ↓
                 versioned localStorage + tab sessionStorage
```

The NestJS backend is not contacted. The historical `httpClient.js` is not imported by active services. Vite has no API proxy.

## Ownership

- `app/AppProviders.jsx`: composes notification, auth, cart and wishlist providers.
- `routes/AppRoutes.jsx`: route inventory and page association.
- `routes/ProtectedRoute.jsx`, `AdminRoute.jsx`: local demo page-access boundaries only; never production authorization.
- `layouts/StorefrontLayout.jsx`, `AuthLayout.jsx`, `AccountLayout.jsx`, `AdminLayout.jsx`: shared shell responsibilities.
- `features/*`: page and domain UI. Admin CRUD pages are in `features/admin/pages/AdminPages.jsx`.
- `data/seed/demoSeed.js`: explicit sample catalog and synthetic users.
- `data/localRepository.js`: validation and local demo domain transitions.
- `services/local/*`: feature-facing service API; these call the repository rather than the network.
- `context/*`: shared identity, bag, saved IDs and notifications.
- `styles/styles.css`: protected original file copied byte-for-byte. Additive work is in separate scoped stylesheets.

## Important limitations

Browser storage can be inspected, edited or cleared by a user. Local role checks and hashed passwords provide no server security. Demo state is not shared among users or devices, and does not represent a remotely authoritative catalog. Do not treat these services as production adapters without replacing them with verified backend contracts and authorization.

See `12-STANDALONE-DATA-ARCHITECTURE.md` for data schemas and invariants.
