# Backend persistence audit

## Scope and baseline

Audited the LAB-12 NestJS backend source, package scripts, DTO validation, controllers, guards, services and existing backend historical documentation. Environment: Node v24.11.1, npm 11.6.2, NestJS 12, TypeScript 6, ESM with NodeNext and `.js` relative import specifiers. Baseline build, lint, 90 unit tests and 19 e2e tests passed on 2026-12-20. See [execution status](09-DATABASE-EXECUTION-STATUS.md).

## Application lifecycle

`main.ts` validates runtime configuration, creates `AppModule`, configures HTTP/CORS and OpenAPI, enables shutdown hooks, then listens. `AppModule` registers Observe, six feature modules, request-ID middleware, authentication and role guards, timing interceptor and exception filter. Request path is middleware → global authentication guard → role guard → Nest pipes → controller → service → response interceptor. Exceptions are normalized by `ApiExceptionFilter`; internal errors return a safe 500 shape. PostgreSQL startup/readiness integration is not present yet.

## Modules and state

| Module | Endpoints / rules | Current authoritative state | Migration implications |
|---|---|---|---|
| Auth | register, login, logout, password change; 1h opaque Bearer token; max 10 attempts/source/60s; generic credential failure | Session Map; bounded in-memory attempt Map | Async persistent sessions; token hashes; preserve limiter; transactional password and revocation |
| Users | me read/update, admin list/detail; scrypt hashes; normalized unique email; customer default | Map with numeric counter | Async repository, unique lower(email), safe mapping and concurrency-safe registration |
| Categories | public list/detail; admin create/rename/delete; names 1–60; referenced categories cannot rename/delete | Array and manual counter; ProductsService category-name Set | Category FK, normalized unique name, DB-enforced reference policy |
| Products | public list/featured/category/detail; admin create/update/delete; fields name/category/price/stock/description/imageUrl/isFeatured | Array, manual counter, duplicated category Set | FK mapping, numeric prices, stock transaction locking, soft delete compatible with existing response |
| Cart | authenticated read/add/update/remove/clear; up to 50 distinct entries, operation qty 1–100, stock checked against current catalog | Map of user IDs to arrays | persistent one-per-user cart, unique product per cart, row locks and accumulated-quantity invariant |
| Orders | create, mine, admin list, owned/admin detail and cancel; transitions pending→confirmed→processing→shipped→delivered; cancel pending/confirmed | Array, manual counter | exact totals, snapshots and transaction-safe checkout/restock; retain existing authorization |

Temporary DTO arrays, response construction and rate limiter are not business persistence. Historical tests mostly instantiate services directly and depend on the old zero-argument in-memory constructors, so they will need adaptation rather than removal.

## Contract inventory

The active controllers expose 33 route patterns: `GET /`, `GET /health`; `POST /auth/register`, `POST /auth/login`, `POST /auth/logout`; `GET /users/me`, `PATCH /users/me`, `PATCH /users/me/password`, `GET /users`, `GET /users/:id`; products GET collection/featured/category/:category/:id, POST collection, PUT /:id, DELETE /:id; categories GET collection/:id, POST collection, PATCH /:id, DELETE /:id; cart GET/DELETE collection, POST items, PATCH/DELETE items/:productId; orders POST collection, GET my-orders/collection/:id, PATCH :id/cancel/:id/status. Static route ordering is declared before parameter routes where applicable.

Registration body is `{name,email,password}` and login `{email,password}`. Product create includes `{name,category,price,stock,description,imageUrl,isFeatured}`; update is partial. Category writes use `{name}`; cart add uses `{productId,quantity}`, quantity update `{quantity}`, order status `{status}`. Auth login response is `{accessToken,tokenType:'Bearer',expiresIn}`. Exact serialized contracts must be regression-tested after persistence integration.

## Business constraints from source

- User name 1–100; email format validation; password 10–128. Email is trimmed/lowercased. Passwords use scrypt.
- Categories 1–60; case-insensitive duplicate prevention; rename and deletion blocked when referenced.
- Product name 1–120; description 1–2000; HTTP(S) image URL; price 0–1,000,000,000, at most 2 fractional digits; stock integer 0–1,000,000.
- Cart maximum 50 distinct products. Individual quantity is 1–100, but repeated additions currently do not cap the accumulated quantity at 100; this is a defect to correct and document.
- Checkout snapshots ID/name/price/quantity/line total and starts `pending`. Cancel restores stock only for retained products; cancellation allowed only pending/confirmed. Admin progression is one step at a time.

## Frontend boundary

Frontend docs say the browser app runs as a standalone demo through local services and localStorage; the historical HTTP client is not imported by active services. Its frontend must remain read-only during this database phase. See [frontend compatibility analysis](11-FRONTEND-COMPATIBILITY-ANALYSIS.md).

## Baseline command evidence

`npm run build`, `npm run lint`, `npm test` (90/90) and `npm run test:e2e` (19/19) passed. Dependency installation and all PostgreSQL-specific verification remain incomplete.
