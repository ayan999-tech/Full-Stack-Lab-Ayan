# Verdant Market backend

NestJS 12 ESM API. PostgreSQL/TypeORM now backs all six feature services. A PostgreSQL database is required at runtime; the application does not fall back to memory.

## Local configuration

Install dependencies with `npm install`. Copy `.env.example` to `.env` only when `.env` does not already exist, then configure the development database fields locally. Never commit `.env` or paste credentials into chat. The required fields are `DB_HOST`, `DB_PORT`, `DB_NAME`, `DB_USER`, `DB_PASSWORD`, and a strong `JWT_SECRET` (at least 43 characters); use a least-privilege application role. Access-token issuer, audience and lifetime are controlled by `JWT_ISSUER`, `JWT_AUDIENCE`, and `JWT_ACCESS_TTL_SECONDS`.

For e2e and database integration tests, copy `.env.test.example` to `.env.test` and configure its distinct test role/password. `TEST_DB_NAME` must end in `_test`. The test suite checks the actual connected PostgreSQL database name before its explicitly test-only cleanup.

## Database workflow

```powershell
npm run db:migrate
npm run db:seed
npm run start:dev
```

For the isolated test database, configure `.env.test`, then run:

```powershell
npm run db:migrate:test
npm run test:db
npm run test:e2e
```

E2E setup verifies the connected database ends in `_test`, clears only that database's application tables, and re-seeds the original catalog before each case. `db:migrate:show` lists pending/applied migrations. There is no general-purpose rollback or reset script.

## Verification commands

```powershell
npm run build
npm run lint
npm test
npm run test:cov
npm run test:e2e
npm run test:db
npm audit --json
```

`test:e2e` and `test:db` require a migrated isolated test database. Coverage from the unit suite does not replace database integration evidence. Current execution status and actual evidence are in `docs/database/09-DATABASE-EXECUTION-STATUS.md` and `docs/database/13-PHASE-01B-GAP-CLOSURE-REPORT.md`.

## API and lifecycle

Existing route patterns and request lifecycle remain documented under `docs/backend` and `docs/database`. `/health` checks PostgreSQL readiness. `/health/live` reports process liveness. Database failures return safe API errors and never switch to memory persistence.

## Current verification limitation

The implementation and test suites are present, but no authorized local database credentials were available during this execution. Migrations, seed execution, the PostgreSQL integration suite and persistent HTTP e2e suite therefore remain unverified. See the database checkpoint before treating this backend as ready for Phase 2.
