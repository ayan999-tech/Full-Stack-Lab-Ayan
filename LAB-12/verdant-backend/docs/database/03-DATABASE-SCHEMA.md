# Database schema

The actual initial schema is specified by `CreateVerdantSchema1766000000000` in `src/database/migrations`. Migration has not been executed against PostgreSQL; the content below describes intended DDL, not inspected live state.

```mermaid
erDiagram
 USERS ||--o{ AUTH_SESSIONS : owns
 USERS ||--o| CARTS : owns
 USERS ||--o{ ORDERS : places
 CATEGORIES ||--o{ PRODUCTS : classifies
 CARTS ||--o{ CART_ITEMS : contains
 PRODUCTS ||--o{ CART_ITEMS : references
 ORDERS ||--|{ ORDER_ITEMS : contains
 PRODUCTS ||--o{ ORDER_ITEMS : referenced_by
```

Eight tables use integer identity keys except UUID auth session IDs. FKs are explicit: sessions and carts cascade from users; orders restrict user deletion; products restrict category deletion; cart items cascade from carts and restrict product deletion; order items cascade from orders and restrict product deletion. Product deletion is intended to be soft deletion to preserve order references.

Unique indexes cover normalized user email and category name, one cart per user, one product per cart, and session token hash. Checks constrain roles/statuses, non-empty required names, product stock and price, cart quantity, nonnegative totals and exact line totals. Indexes support category/product listing, feature discovery, session cleanup, cart item lookup, customer/status order listing and order item loading. Cross-row cart count and order sum are transaction responsibilities.

Seeded product/category identifiers are planned to preserve current IDs 1–8 and 1–6; identity sequence advancement remains to be implemented and verified.
