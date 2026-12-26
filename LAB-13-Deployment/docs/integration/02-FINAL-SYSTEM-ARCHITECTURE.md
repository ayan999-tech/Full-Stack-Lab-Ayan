# Final system architecture

```mermaid
flowchart LR
  UI[React routes and pages] --> Ctx[Auth, cart, wishlist and store Context]
  Ctx --> API[Feature API services]
  API --> Axios[Central Axios client]
  Axios --> Nest[NestJS request lifecycle]
  Nest --> Guards[JWT session and role guards]
  Guards --> Services[Six business services]
  Services --> ORM[TypeORM repositories and transaction managers]
  ORM --> PG[(PostgreSQL)]
```

The backend has users, auth_sessions, categories, products, carts, cart_items, orders and order_items entities. JWT access tokens use HS256 and are bound to a persistent session ID plus SHA-256 token hash. Authentication still queries the session and current user on protected requests, so logout, expiry, password invalidation and active-account changes can be enforced.

Checkout locks the customer cart and products within one TypeORM transaction, creates order snapshots, deducts inventory and clears cart items. Cancellation locks the order and products, restores stock once and records cancelled status in one transaction. These code paths still require real PostgreSQL integration evidence.

```mermaid
sequenceDiagram
  participant Browser
  participant Axios
  participant Nest
  participant Auth as JWT/session guard
  participant Service
  participant DB as PostgreSQL
  Browser->>Axios: Business request + bearer JWT
  Axios->>Nest: HTTP request
  Nest->>Auth: Verify HS256, issuer, audience and claims
  Auth->>DB: Resolve session binding and current user
  Nest->>Service: Authorized operation
  Service->>DB: Repository query or transaction
  DB-->>Browser: API response through Nest and Axios
```
