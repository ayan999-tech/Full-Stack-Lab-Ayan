# PostgreSQL verification

## Environment evidence

Windows service discovery found a PostgreSQL 19 service in Running state. The backend `.env` contains only Observe key names; there are no `DB_*`, `TEST_DB_*` or JWT runtime keys. `psql` is not on PATH. No credentials were guessed or attempted. Server version and connected database identity are therefore unverified.

## Result

Migrations, seeds, direct constraint inspection, database integration tests, transaction rollback, concurrency and application restart persistence were not executed. These checks are blocked until an authorized local `.env` is configured for `verdant_market` and a separate `_test` database. The existing runtime configuration validates the test suffix. No SQLite or mock database result is represented as PostgreSQL evidence.

Backend unit tests verify application-level behavior only; they do not establish live JWT/PostgreSQL operation.
