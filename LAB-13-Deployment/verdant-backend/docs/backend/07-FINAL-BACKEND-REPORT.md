# Final backend report

> **Historical Phase II report.** Its test counts, coverage, and dependency findings are superseded by the Phase III re-audit. For current evidence and verdict, use [12-FINAL-BACKEND-CERTIFICATION.md](./12-FINAL-BACKEND-CERTIFICATION.md) and [10-PHASE-III-VERIFICATION-REPORT.md](./10-PHASE-III-VERIFICATION-REPORT.md).

**Assessment:** **IMPLEMENTED — VERIFICATION INCOMPLETE**

## A. Executive summary

The existing NestJS application now has in-memory customer registration and sign-in, one-hour opaque bearer sessions, role checks, protected feature routes, validated request DTOs and identifiers, safe error responses, request correlation/logging, timing headers, Swagger documentation, health reporting, and working product/category/cart/order workflows. Checkout takes price snapshots, checks stock before mutation, reduces stock, and clears the cart after order creation. No database, frontend, deployment, or payment provider was added.

## B. Original architecture

The project began with eight in-memory products, an existing product controller/service, empty Categories/Cart/Orders/Users scaffolds, a plain root route, and one root e2e test. DTO declarations did not validate runtime input, product writes accepted overly broad objects, query results exposed internal references, and no authentication or shared HTTP lifecycle policies existed. See [codebase audit](./01-CODEBASE-AUDIT.md).

## C. Final architecture

- `AppModule` owns the global guards, timing interceptor, exception filter, Observe integration, and request middleware registration.
- `AuthModule` depends on `UsersModule`; authentication state is an expiring opaque session map.
- `CategoriesModule` uses the exported `ProductsService` to preserve category references and synchronize product category choices.
- `CartModule` uses the exported `ProductsService` as its authoritative source of current product data.
- `OrdersModule` uses the shared `CartService` and `ProductsService`; it does not register duplicate product state.
- Products, users, categories, carts, orders, sessions, login-attempt counters, and IDs are held in private service-owned memory.

## D. Request lifecycle implementation

`RequestIdMiddleware` assigns/validates a request ID and logs one sanitized completion record. `AuthenticationGuard` resolves the bearer session and current user; `RolesGuard` enforces role metadata. `RequestTimingInterceptor` measures handler time and sets `X-Handler-Duration-Ms`. `RequestValidationPipe` checks known DTOs and rejects unknown fields; `PositiveIntPipe` parses route IDs. Controllers invoke feature services. The timing interceptor unwinds without hiding errors; `ApiExceptionFilter` sends safe, correlated error bodies. `test/lifecycle.e2e-spec.ts` asserts middleware → guard → interceptor pre → pipe → controller → service → interceptor post. Further detail is in [the lifecycle guide](./05-NESTJS-REQUEST-LIFECYCLE.md).

## E. Feature implementation report

- **Products:** Existing list, featured, category, detail, create, update, and delete routes retained. Public reads remain public; writes require admin. Writes use explicit allowed fields, valid categories, bounded numeric/string inputs, and detached output copies.
- **Categories:** In-memory list/detail/create/update/delete; case-insensitive unique names; active product categories cannot be renamed or removed.
- **Users:** In-memory normalized email uniqueness, scrypt password hashes, safe profile reads/name updates, admin list/detail, and password change. Password change verifies the old password and revokes that user's sessions.
- **Authentication:** Registration defaults to customer; login returns an opaque random bearer token that expires after one hour; logout revokes the session. Failed sign-in responses are generic. Optional administrator initialization requires explicit development environment variables and is disabled when `NODE_ENV=production`.
- **Cart:** Isolated per authenticated user; product names/prices are authoritative; quantities are bounded; unavailable products remain removable; summaries use minor-unit arithmetic.
- **Orders:** Checkout validates the complete cart before synchronous stock mutation, snapshots name and unit price, clears the cart after success, and preserves snapshots. Customer ownership is checked in services. Admin state transitions are constrained. Cancellation restores stock at most once for pending/confirmed orders.
- **Health/docs:** `/health` exposes basic sanitized process health. Swagger UI and JSON/YAML documents are available only outside production at `/api`, `/api-json`, and `/api-yaml`.

## F. In-memory state architecture

Domain services own their state and export providers where needed. IDs are monotonic within each process. Products/orders/carts are returned as copies or mapped values. Checkout has no `await` between final stock validation and mutation, so overlapping requests within one Node process cannot interleave inside that operation. This does not coordinate multiple application processes. Repeating checkout after success sees an empty cart and returns 400; no idempotency key is implemented.

All data resets when the process restarts. Sessions and local rate-limit records reset too. Running instances do not share users, stock, carts, orders, or sessions. There is no durable order history.

## G. Security report

Passwords use Node's scrypt with a random per-user salt; hashes are not included in public user responses. Bearer sessions use cryptographically random tokens, expire, and are revoked on logout/password change. Routes fail closed; role checks use resolved identity, and order ownership is checked in the service. Registration/login attempts are limited by source IP in bounded in-memory windows. Runtime configuration validates `NODE_ENV`, `PORT`, paired Observe credentials, paired development admin credentials, and CORS origins before serving requests. Input allow-lists, body parser defaults, local-origin CORS, response security headers, request ID validation, and sanitized errors are active. No access token or request body is logged.

Production dependency audit (`npm audit --omit=dev`) found **0 vulnerabilities**. The full development dependency audit reports **5 vulnerabilities** (2 low, 1 moderate, 2 high) through `@nestjs/mau`'s `inquirer` dependency tree (`tmp` and `undici`). npm's proposed forced fix would downgrade/change the Nest Mau package, so no forced dependency changes were applied. Installation also warned that the current Node `24.11.1` is below the declared `24.15.0` minimum of installed Nest schematics tooling; build and tests still passed on the available runtime.

## H. Testing report

Commands run after implementation:

| Command                                             | Result                                                                                        |
| --------------------------------------------------- | --------------------------------------------------------------------------------------------- |
| `npm run build`                                     | Passed                                                                                        |
| `npm run lint`                                      | Passed with no warnings                                                                       |
| `npm test`                                          | Passed: 8 files, 17 tests                                                                     |
| `npm run test:e2e`                                  | Passed: 2 files, 11 tests                                                                     |
| `npm run test:cov`                                  | Passed: 8 files, 17 tests; 62.26% statements, 55.44% branches, 68.46% functions, 64.90% lines |
| `npx prettier --check "src/**/*.ts" "test/**/*.ts"` | Passed                                                                                        |
| `npm audit --omit=dev`                              | Passed: 0 production dependency vulnerabilities                                               |
| `npm audit`                                         | Reports the 5 development dependency issues summarized above                                  |

Coverage is below a thorough release target, and the Vitest coverage command does not include the separate e2e configuration. The integration suite covers lifecycle order, registration/login/password change, authorization, public browsing, Swagger generation, cart/checkout, stock failure, cancellation, ownership, rate limiting, and admin product/category actions. It does not verify every invalid/expired-session, order-transition, malformed adapter request, or overlapping-checkout case.

Local startup was also checked with `npm run start:prod`; the server initialized successfully and `/health` returned `ok`. A separate local HTTP smoke check returned eight products and 401 for a protected profile without credentials. Observe logged that its placeholder credentials are unlinked, and no telemetry was sent.

## I. File modification report

Created shared lifecycle components under `src/common/`, `src/auth/`, a health controller, service unit tests, lifecycle/feature e2e tests, `.env.example`, and `docs/backend/` audit, roadmap, decision, API, lifecycle, status, and final report artifacts. Extended the original Products, Categories, Cart, Orders, Users, App, and bootstrap classes in place. Added the compatible `@nestjs/swagger` 12.1.3 dependency and package lock update. No database packages or persistence configuration were introduced.

## J. API reference

The main contracts are documented in [04-API-REFERENCE.md](./04-API-REFERENCE.md) and generated through Swagger in non-production mode. Existing `/products` paths and direct response shapes remain. Private operations use `Authorization: Bearer <token>`; admin mutations require an administrator session.

## K. Scope compliance

No database/ORM/driver, database environment variable, external persistence, frontend code, deployment, Docker infrastructure, or live payment integration was added. Orders are an academic in-memory workflow only.

## L. Known limitations

- Runtime state is volatile and single-instance only; restart clears data and invalidates sessions.
- Permanent accounts and durable order history are not available.
- Checkout is not payment processing; there are no payment credentials or payment claims.
- Rate limiting and session revocation are process-local.
- No checkout idempotency key, pagination/search, or real external telemetry connection is included.
- E2E, concurrency, expiry, and exception-edge test coverage remains incomplete; measured unit coverage is 62.26% statements.
- Full dependency audit retains development-tool advisories, and the available Node version is below the installed Nest schematics engine floor.

## M. Final verdict

**IMPLEMENTED — VERIFICATION INCOMPLETE**
