# Phase 1B gap-closure report

**Verdict: IMPLEMENTED — POSTGRESQL VERIFICATION INCOMPLETE**  
**Date:** 2026-12-20

## Previous gaps and closure status

| Previous gap | Correction in Phase 1B | Status / evidence |
|---|---|---|
| DatabaseModule disconnected | Imported into AppModule with bounded retry settings; `synchronize`/`dropSchema` stay false | IMPLEMENTED; Nest build passes. Live connection unavailable. |
| Users and auth state in memory | UsersService uses User repository; AuthService stores SHA-256 token hashes in auth_sessions; login/password change use credential-version revalidation and transactions | IMPLEMENTED; mocked unit suite passes. PostgreSQL persistence/restart not run. |
| Categories/products in memory | Repositories, relational category lookup, normalized DB conflict handling, soft product deletion, stock update locking | IMPLEMENTED; mocked unit suite passes. Live constraints not inspected. |
| Cart in memory | DataSource transactions, unique cart upsert, cart-row serialization, bounded quantity/distinct checks, DB-derived price summary | IMPLEMENTED; mocked unit suite passes. PostgreSQL race suite not run. |
| Orders in memory | Atomic checkout, deterministic product row locks, exact integer-cent arithmetic, immutable order snapshots, transactional cancellation/status updates | IMPLEMENTED; unit status tests pass. PostgreSQL rollback/race tests authored but not run. |
| Health not DB-aware | `/health` runs a bounded `SELECT 1`; additive `/health/live` handles process liveness | IMPLEMENTED; runtime DB behavior not verified. |
| No database tests | Added `test:db` suite for schema, checkout snapshots, rollback trigger, final-stock concurrency, and direct constraints; e2e uses guarded test DB cleanup | IMPLEMENTED; execution BLOCKED by missing `.env.test` DB identity/credentials. |
| High dependency findings unknown | Audit identified two high findings via Nest CLI → minimatch; non-force audit fix moved current findings to two low, zero high | High findings RESOLVED. `npm audit --json` exit 1 due 2 low dev-tool findings (`GHSA-3924-r96c-gp9w`); no compatible automatic fix applied after `npm audit fix` reported up to date. |
| Frontend preservation | Fresh 116-file SHA-256 baseline and final comparison | VERIFIED, zero frontend path/hash changes. |

## Implementation detail

Entities and the initial migration define eight commerce tables plus `application_seed_state`, used to make initial catalog seeding one-time and avoid re-creating intentionally removed seed records. The seed retains source IDs and values and advances sequences. One migration exists in code; no migration has been applied in this execution.

All six feature modules use TypeORM repositories/DataSource. The current request lifecycle stays in AppModule; DB config rejects missing test DB identity and missing password. ESM DataSource and CLI scripts are provided. Raw entity objects are mapped to established public shapes, NUMERIC values are converted at API boundaries, and rate limiting remains bounded process-local operational state.

## Commands and evidence

Node v24.11.1 / npm 11.6.2. `npm run build`, `npm run lint`, `npm run format:check`, and `npx tsc --noEmit -p tsconfig.json` passed. `npm test` passed **12 files / 68 tests**. `npm run test:cov` passed the unit suite and measured **48.12% statements, 51.40% branches, 31.36% functions, 53.57% lines**, below project targets. A coverage attempt including e2e files failed because PostgreSQL test identity was not configured; coverage config was corrected to measure unit tests only. Runtime PostgreSQL tests were not run.

`pg_isready -h localhost -p 5432` reported the server accepts connections; installed client is PostgreSQL 19.0. The server version was not verified through SQL. No login credentials were attempted, and no database was modified.

## Remaining blockers

- Configure authorized development fields in backend `.env` and isolated `TEST_DB_*` fields in `.env.test`; do not commit either file.
- Apply the migration and seed to the intended development database after its identity/role is confirmed.
- Execute `test:db` and `test:e2e` on the isolated test database; inspect actual constraints/indexes and run restart persistence journey.
- Improve unit coverage; the final TypeScript check passes after correcting test-only type errors.
- Investigate the two remaining low development-tool audit findings when a compatible fix is available.

## Phase 2 readiness

**READY FOR PHASE 2: NO.** The service implementation is in place, but real PostgreSQL verification, transaction/concurrency acceptance evidence, coverage targets and complete e2e execution remain outstanding. JWT and Axios remain deferred; frontend source is unchanged.
