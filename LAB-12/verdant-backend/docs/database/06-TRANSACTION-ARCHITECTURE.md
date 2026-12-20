# Transaction architecture

## Implemented transaction policy

All multi-record operations must use one TypeORM transaction manager. Lock acquisition order should be cart row, then product rows sorted by ascending ID; order cancellation locks the order first, then products in ascending ID. Checkout must re-read stock/prices after row locks, insert order and snapshots, decrement stock, clear cart entries and commit as one unit. Conditional stock updates should guard against negative inventory.

Cancellation must lock the order, validate ownership/status, lock retained products in sorted order, validate all stock restoration bounds, restore once and update status/timestamp in the same transaction. Status endpoint must share the same cancellation path if it ever permits cancellation (current DTO does not).

Cart writes and checkout must lock the cart consistently; enforce the 50-distinct-item limit and accumulated quantity 1–100 under that lock. Product deletion, category changes and checkout need a defined locking order before service implementation.

For exact money, convert validated two-decimal API values to safe integer cents, perform multiplication and summation with safe integer checks, and persist cents as NUMERIC decimal strings. Existing maximums (1bn price, quantity 100 per line, 50 lines) fit safe integer cents, but totals still require explicit range validation. Return numeric API values only through explicit mapping.

Password change derives its replacement hash before opening a transaction, then locks and revalidates `credential_version` and the existing hash, updates the credential and revokes sessions in the same transaction. Login uses a shared user-row lock and rechecks the credential version before inserting a session.

## Evidence

Unit tests cover the service policy with repository doubles. Real PostgreSQL rollback and final-stock concurrency tests are authored in `test/database/commerce.database-spec.ts` but remain unexecuted because isolated database configuration is unavailable.
