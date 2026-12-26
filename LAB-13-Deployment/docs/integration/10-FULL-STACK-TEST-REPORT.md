# Full-stack test report

## Executed

- Backend unit suite: 12 files, 68 tests passed.
- Backend Nest build: passed.
- Backend lint: passed.
- Backend Prettier check: passed.
- Frontend production build: passed.
- Frontend lint: passed after integration test updates.
- Frontend Vitest suite: 8 files, 50 tests passed.
- Frontend unit suite tests Axios with a custom Axios adapter; this is not live HTTP connectivity.
- Dependency audits: backend production dependencies 0 findings; frontend full dependency tree 0 findings.
- Backend full dependency audit: two low findings in the development dependency chain `@nestjs/cli@12.0.15` → `minimatch@11.0.9` (GHSA-3924-r96c-gp9w). Non-force `npm audit fix` was attempted; npm reported the issue remains. No high or critical findings were reported.
- Node v24.11.1 triggers engine warnings for Nest schematics/Angular devkit dependencies requiring v24.15+ or other listed versions; tests/build still pass on this runtime.

## Not executed / blocked

PostgreSQL integration, backend E2E, browser E2E, concurrency, restart persistence, visual screenshot comparison and requested coverage runs. No coverage target is claimed. The local backend has no database configuration, so live full-stack tests cannot run safely.
