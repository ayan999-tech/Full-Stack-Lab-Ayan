# Phase 2 integration handoff

## Readiness

**Phase 2 code implemented; live readiness NO.** JWT and Axios integration have been added in the root Phase 2 docs. Authorized database migrations, integration tests, HTTP e2e tests, transaction/concurrency verification and coverage acceptance remain incomplete.

## Backend operations

- Base URL defaults to `http://127.0.0.1:3000` (`HOST`, `PORT`).
- Development startup: `npm run start:dev`; compiled startup: `npm run start:prod`.
- Development env: `.env` with `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, optional `DB_SSL`, pool/timeout settings.
- Test env: `.env.test` with distinct `TEST_DB_*` values and a database ending in `_test`.
- Scripts: `npm run db:migrate`, `npm run db:migrate:show`, `npm run db:seed`, `npm run db:migrate:test`, `npm run db:seed:test`, `npm run test:db`, `npm run test:e2e`.
- Never put real credentials in source control or frontend configuration.

## API and data contracts

All 33 established patterns remain in `07-API-COMPATIBILITY-REPORT.md`. Register is `{name,email,password}`; login is `{email,password}` and returns `{accessToken,tokenType:'Bearer',expiresIn}`. The current token is an opaque random bearer token stored only as SHA-256 hash in `auth_sessions`, with one-hour expiry and revocation. Authenticated user is `{id,name,email,role}` where role is `customer|admin`.

Product fields remain id/name/category-name string/numeric price/numeric stock/description/imageUrl/isFeatured/createdAt. Cart keeps items/itemCount/subtotal; line entries keep productId/quantity/product/lineTotal. Orders retain id/userId/items/total/status/createdAt; item snapshots retain productId/name/unitPrice/quantity/lineTotal. Statuses are pending, confirmed, processing, shipped, delivered, cancelled. Errors preserve the existing exception filter shape and request ID.

## Frontend Phase 2 actions

Replace local auth, product, category, cart and order service adapters with Axios calls. Configure a base URL and Bearer token lifecycle; synchronize auth state; preserve customer/admin route rules while relying on backend authorization; reconcile out-of-stock cart behavior; replace checkout/order local persistence; preserve wishlist as device-local because no wishlist API exists. Frontend admin user API is read-only. Dashboard metrics have no dedicated aggregate endpoint. Compare exact frontend models against live API response examples once DB-backed e2e tests are verified.

## JWT implementation (added 2026-12-20)

Persistent sessions have UUID IDs, a SHA-256 hash of the issued JWT, expiry, revoked timestamp and user relationship. The JWT carries `sid` and `sub`; HS256 signature, issuer, audience and expiry are verified before session binding and current user lookup. Signing keys must be configured through backend secrets. Axios and JWT implementation are summarized in `docs/integration/04-JWT-AUTHENTICATION-ARCHITECTURE.md` and `05-AXIOS-INTEGRATION-ARCHITECTURE.md`.

## Current limits

Database connection, schema, seed, restart persistence and transaction concurrency evidence are pending. Unit suite passes 68 tests; coverage is below target. Dependency audit has two low development-tool findings after zero high findings. Do not start frontend connectivity until the Phase 1B test database gates are complete.
