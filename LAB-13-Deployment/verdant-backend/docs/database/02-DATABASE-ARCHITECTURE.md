# Database architecture

## Implemented foundation

PostgreSQL 19 is installed and its Windows service is running; localhost port 5432 accepts connections. `psql` is installed at `C:\Program Files\PostgreSQL\19\bin\psql.exe`. No connection identity or credentials were available in backend `.env` (only Observe settings were present), so no database was opened or modified.

NestJS 12 / ESM uses `@nestjs/typeorm` 12.0.3, TypeORM 1.1.4 and `pg` 8.23.1. DatabaseModule is registered in AppModule and all six feature services use TypeORM. Node is v24.11.1; npm warns existing Angular/Nest schematics request Node 24.15.0 or newer. Runtime connection is required; credentials were absent, so actual PostgreSQL behavior remains unverified.

`src/database/database.config.ts` validates DB name, port, pool size, timeouts and SSL, requires TLS certificate validation when enabled, and sets `synchronize:false`, `dropSchema:false`, and `migrationsRun:false`. Runtime does not fall back to memory.

## Persistence boundaries

Eight business entities and a first migration define users, auth_sessions, categories, products, carts, cart_items, orders and order_items. A supporting `application_seed_state` table makes the original seed one-time. `NUMERIC` values remain strings inside TypeORM entities and are mapped to numeric API values using integer cents. Order snapshots retain purchased name/price and products use `deleted_at` soft deletion.

## Verification still required

- Apply migrations only after the exact database and role are authorized and identified.
- Execute PostgreSQL tests for transaction-scoped service paths and restart persistence.
- Inspect actual indexes/constraints and verify entity metadata against the migrated schema.
- Run the idempotent seed twice and confirm catalog changes/deletions persist.
- Configure runtime and isolated test DB roles with least privilege.
- Two original high-severity audit findings were reduced to two low-severity findings by a compatible non-force audit fix; see the Phase 1B report.
