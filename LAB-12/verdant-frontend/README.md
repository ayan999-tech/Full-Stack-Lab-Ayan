# Verdant Market — standalone academic storefront

This repository is the React/Vite frontend for a browser-local academic demonstration. It intentionally runs without the NestJS backend, database, remote account service, shipping calculation, or payment processor. Demo catalog, users, carts, inventory and orders are stored in this browser's `localStorage`; the signed-in demo identity is held in `sessionStorage` for the current tab. This is demonstration behavior, not production commerce or security.

## Run it

```sh
npm install
npm run dev
```

The development server listens on `http://127.0.0.1:5173`. The app makes no NestJS/API requests. No environment variables are required; `.env.example` documents that boundary.

## Synthetic accounts

| Role | Email | Password |
|---|---|---|
| Customer | `customer@example.test` | `verdant-customer` |
| Administrator | `admin@example.test` | `verdant-admin` |

Only use these synthetic credentials. Do not enter real passwords or personal/payment information. A demo customer can register another local customer account. Registration does not allow selection of the administrator role. The local administrator view is a UI demonstration and provides no server-side authorization.

Use **Account → Overview → Reset demo data** to restore the catalog, remove demo-created accounts/orders/carts/saved items, clear demo password verifiers and sign out. Browser storage can also be cleared from the browser's site settings.

## Main routes

Public discovery: `/`, `/shop`, `/categories`, `/categories/:categoryName`, `/new-arrivals`, `/products/:productId`, `/about`, `/wishlist`, `/login`, `/signup`, `/403`, and a branded not-found route.

Customer demo: `/cart`, `/checkout`, `/orders/:orderId/confirmation`, `/account`, `/account/profile`, `/account/orders`, `/account/orders/:orderId`, `/account/security`.

Administrator demo: `/admin`, `/admin/products`, `/admin/products/new`, `/admin/products/:productId/edit`, `/admin/categories`, `/admin/orders`, `/admin/orders/:orderId`, `/admin/users`.

Checkout creates only a browser-local sample order; it collects no card, address or payment details. Cancelling an eligible demo order restores its sample stock once.

## Checks

```sh
npm run build
npm run lint
npm run format:check
npm test
npm run test:cov
npm run test:e2e
npm run test:visual
```

`npm run test:visual` compares screenshots of the archived source and current app at desktop and mobile sizes. It may need access to remote Unsplash imagery for full photographic comparison. It does not contact the backend.

See `docs/frontend/08-EXECUTION-STATUS.md`, `09-FRONTEND-VERIFICATION.md`, `11-FUNCTIONAL-TRACEABILITY-MATRIX.md`, and the final report/certification documents for the implementation boundary and measured evidence.
