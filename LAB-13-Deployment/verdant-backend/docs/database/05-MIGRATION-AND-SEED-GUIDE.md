# Migration and seed guide

## Current state

The TypeORM DataSource is `src/database/data-source.ts`; schema synchronization and automatic migration are disabled. A first migration defines the eight-table schema. An idempotent initial catalog seed is implemented in `src/database/seed.ts`: it inserts the six source categories and eight exact source products with explicit IDs using `ON CONFLICT DO NOTHING`, then advances category/product identity sequences. It does not update existing inventory/prices or resurrect soft-deleted products. Neither migration nor seed has been executed against PostgreSQL.

## Prerequisites

Install PostgreSQL 19, create dedicated development and test databases and least-privilege roles through an authorized administrator, and configure `.env` from non-secret placeholders. Do not use the runtime role as an owner if separate migration credentials are available. Confirm the exact target DB before running any migration. Never point test settings at the development database.

An authorized administrator can provision distinct roles using an out-of-band secret manager (replace angle-bracket placeholders locally; never paste a password into source or command history):

```sql
CREATE ROLE verdant_migrator LOGIN PASSWORD '<set-out-of-band>';
CREATE ROLE verdant_app LOGIN PASSWORD '<set-out-of-band>';
CREATE ROLE verdant_test_runner LOGIN PASSWORD '<set-out-of-band>';
CREATE DATABASE verdant_market OWNER verdant_migrator;
CREATE DATABASE verdant_market_test OWNER verdant_test_runner;
GRANT CONNECT ON DATABASE verdant_market TO verdant_app;
```

Run migrations with `verdant_migrator`, then grant `USAGE` on schema `public`, CRUD on application tables, and `USAGE, SELECT, UPDATE` on identity sequences to `verdant_app`. Set matching default privileges for future migration-created tables/sequences. The disposable `verdant_market_test` owner is separate and may run guarded test cleanup. Do not grant superuser to the application.

## PowerShell workflow (commands implemented; database execution not yet verified)

```powershell
Set-Location .\verdant-backend
Copy-Item .env.example .env # only when .env does not already exist
# Configure DB_HOST, DB_PORT, DB_NAME, DB_USER and DB_PASSWORD locally.
# For migration, DB_USER must have schema ownership/migration privileges.
npm run db:migrate
# Configure DB_USER back to the restricted runtime role before startup.
npm run db:seed
npm run start:dev
```

For the isolated test database, copy `.env.test.example` to `.env.test`, set its test database credentials locally, and run `npm run db:migrate:test`, `npm run test:db`, and `npm run test:e2e`. Test identity is checked against PostgreSQL metadata before the e2e suite performs cleanup. The database-specific scripts and compiled ESM CLI path are implemented but remain unverified against the local server because authorized credentials were unavailable.

Do not use `migration:revert` against development data. Test rollback must target a separately verified disposable test database. Seed implementation must preserve six existing categories and eight product values and must never reset operator-edited values.
