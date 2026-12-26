# Database verification record

## Environment evidence

The Windows PostgreSQL service reports Running; `pg_isready` reports localhost:5432 accepts connections. The installed client is PostgreSQL 19.0. PostgreSQL server version was not queried because no authorized DB credentials were present. No database connection was attempted, no migration/seed ran, and no database was modified.

## Phase 1B source verification

| Command | Result |
|---|---|
| `npm run build` | Pass |
| `npm run lint` | Pass |
| `npm run format:check` | Pass |
| `npx tsc --noEmit -p tsconfig.json` | Pass |
| `npm test` | Pass: 12 files / 68 tests |
| `npm run test:cov` | Pass: 68 tests; 48.12% statements, 51.40% branches, 31.36% functions, 53.57% lines |
| `npm run test:e2e` | Blocked by absent `.env.test` test DB name/user/password; an earlier coverage run with e2e included failed closed at DB configuration |
| `npm run test:db` | Not run; requires authorized, migrated test database |
| `npm audit --json` | 0 critical/high/moderate; 2 low dev-tool findings remain, via Nest CLI → minimatch |

The initial pre-persistence baseline (historical) passed 90 unit tests and 19 e2e tests. Those tests exercised the old in-memory code and are not evidence of PostgreSQL correctness. The current unit suite was adapted to repository-facing service behavior.

## Integration suite authored, not executed

`test/database/commerce.database-spec.ts` verifies a migrated database identity and required tables, exact checkout snapshot/total, one-time cancellation restoration, concurrent final-stock purchase, rollback after an order insert via a test trigger, and PostgreSQL constraints. E2E setup checks current database name ends in `_test` before truncating application tables. No integration test result is claimed.

## Remaining evidence

Live server version, role/database identity, migration history, actual constraints/indexes, seed idempotency, startup/readiness, HTTP route regression, restart persistence, transaction rollback, concurrency, database server durability, and coverage target attainment remain unverified or unmet. See `09-DATABASE-EXECUTION-STATUS.md` and `13-PHASE-01B-GAP-CLOSURE-REPORT.md`.
