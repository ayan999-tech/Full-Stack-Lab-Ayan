# Standalone demo data architecture

## Version 1 browser store

`verdant-market-demo-data-v1` contains:

```js
{
  version: 1,
  products: [{ id, name, categoryId, category, price, stock, description, imageUrl, isFeatured, createdAt }],
  categories: [{ id, name, imageUrl }],
  users: [{ id, name, email, role, createdAt }],
  carts: { [userId]: [{ productId, quantity }] },
  orders: [{ id, userId, status, items: [{ productId, productName, unitPriceCents, quantity, lineTotalCents }], totalCents, createdAt, updatedAt }]
}
```

The seeded products/categories are based on the original prototype content for local demonstration only. IDs remain stable for routes. Repository reads return copies and mutations publish one replacement snapshot through `useSyncExternalStore` subscriptions.

## Other browser keys

- `verdant-market-demo-session-v1`: active user ID in `sessionStorage` only.
- `verdant-market-demo-verifiers-v1`: normalized-email keyed salted SHA-256 verifier records. No entered plaintext password is written.
- `verdant-market-wishlist-v1`: saved product IDs in browser `localStorage`.

Reset removes only these application keys and returns catalog/users/carts/orders to the sample seed. It does not call a server or clear unrelated browser data.

## Repository invariants

- Public sign-up creates `customer` role only.
- Bag quantities are whole numbers >= 1 and cannot exceed current stock.
- Product name, price, stock and category are checked at repository write time.
- Category deletion is rejected while products reference it; renaming updates product category display values.
- Checkout rejects empty or invalid carts; it validates every line before publication, records integer-cent unit/line/total snapshots, decrements stock and clears the bag atomically.
- Customer order reads/cancellation check owner identity. Cancellation is permitted only while `Pending` or `Confirmed`, and restores inventory in the same transition. A second cancel fails.
- Admin status changes follow the local allowed transition map; cancellation reuses the owner-aware restock operation.
- User listing omits password verifier data. The admin UI is read-only for users.

## Intentional demonstration limitations

`localStorage` and the React role context are fully client-controlled. The seeded account passwords and role labels are visible source/demo data. Salted SHA-256 is not suitable for production password storage. This data model is not a database, shared service, source of truth, secure session, inventory reservation, payment processor, or real order record. A deployed commerce app must replace it with authenticated/authorized server APIs and server-side transactional invariants.
