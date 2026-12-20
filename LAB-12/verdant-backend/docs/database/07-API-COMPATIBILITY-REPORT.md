# API compatibility report

The intended API surface remains the 33 route patterns listed in [audit](01-BACKEND-PERSISTENCE-AUDIT.md). No controller or response contract has yet been changed. The NestJS lifecycle continues to use the existing request-ID middleware, global auth and role guards, timing interceptor, exception filter, validation pipe, Swagger and CORS configuration.

| Area | Existing public shape | Database mapping required | Status |
|---|---|---|---|
| Auth | register public account; login returns opaque Bearer token + expiry; logout message | users + hashed auth_sessions | Current Map remains |
| User | public-safe fields (`id,name,email,role,active,createdAt`) | users | Current Map remains |
| Product | category string, numeric price, stock, text/image/featured/time | product joined to category name; NUMERIC conversion | Current array remains |
| Category | `{id,name}` | categories | Current array remains |
| Cart | `{items,itemCount,subtotal}`, item includes productId/quantity/product/lineTotal | carts/items and current product records | Current Map remains |
| Order | id/userId/items/total/status/createdAt; item productId/name/unitPrice/quantity/lineTotal | orders and immutable item snapshots | Current array remains |

Route patterns remain in their existing controllers and async service results are returned through Nest. Representative mappings and the Nest build/lint pass. Database-backed HTTP regression remains blocked pending `.env.test` configuration and a migrated test database; compatibility is not certified against PostgreSQL yet.
