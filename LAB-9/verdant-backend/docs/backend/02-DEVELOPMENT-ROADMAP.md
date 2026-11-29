# Development roadmap

| Phase | Work | Acceptance evidence |
|---|---|---|
| 0 | Audit the repository and baseline | `01-CODEBASE-AUDIT.md`; baseline commands recorded |
| 1 | Bootstrap and shared lifecycle policy | Build and e2e; consistent global components |
| 2 | Encapsulated in-memory state | Service tests and detached return values |
| 3 | Correlation middleware and safe logging | Request ID and response header tests |
| 4 | Registration, login, and in-memory sessions | Credential and session tests |
| 5 | Authentication, roles, and ownership | Protected-route e2e coverage |
| 6–7 | Interceptors, DTO validation, and ID parsing | Success/error timing and rejected-input tests |
| 8–11 | Complete features and coordinated commerce workflows | Module integration and business invariant tests |
| 12–14 | Safe response/error handling and hardening | E2E errors, limits, header, and disclosure tests |
| 15–17 | API/health docs and runtime lifecycle | Endpoint reference, health test, startup/shutdown |
| 18–20 | Regression, lifecycle-order and quality checks | Build, lint, unit, e2e, coverage, formatting |
| 21 | Final report | `07-FINAL-BACKEND-REPORT.md` with actual evidence |

Dependencies: state and user contracts precede auth and commerce; guards precede route policy; validation and shared error policy precede API completion; module integration precedes final lifecycle and regression review.

Verification commands: `npm run build`, `npm run lint`, `npm test`, `npm run test:e2e`, `npm run test:cov`, and `npx prettier --check "src/**/*.ts" "test/**/*.ts"`.
