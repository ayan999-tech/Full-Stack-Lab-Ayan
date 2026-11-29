# Phase III independent audit

**Workspace:** `C:\Users\DELL\Desktop\Full-Stack-Lab\LAB-9\verdant-backend`  
**Audit date:** 2026-11-28  
**Scope:** Read-only source review and baseline verification; no implementation changes were made before this audit record.

## Repository and toolchain

The active directory is the specified Verdant Market backend. `git rev-parse` resolves the repository root to `C:/Users/DELL/Desktop/Full-Stack-Lab`; status reports an existing untracked `../` entry. It predates this audit and was not enumerated, edited, staged, or removed. The workspace has the supplied `AGENTS.md`, `src/`, `test/`, `docs/backend/`, `package.json`, and lockfile. The existing `dist/` is generated output and was not edited directly.

Node is `v24.11.1`; npm is `11.6.2`; installed Nest common/core/platform are `12.5.0`; TypeScript is `6.0.3`; Vitest is `4.1.12`. The application is strict ESM/NodeNext. Runtime dependencies contain NestJS, Observe, Swagger, RxJS, and Reflect Metadata; no database/ORM driver is present. Unit Vitest includes `**/*.spec.ts`; e2e uses a separate config. The coverage command uses the unit config, with no `coverage.include` or `coverage.all` setting, so unimported source is absent from its denominator.

## Baseline results

| Command                                              | Current result                                                                                   |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------ |
| `npm run build`                                      | Passed                                                                                           |
| `npm run lint`                                       | Passed                                                                                           |
| `npm test`                                           | 8 files, 17 tests passed                                                                         |
| `npm run test:e2e`                                   | 2 files, 11 tests passed                                                                         |
| `npm run test:cov`                                   | 62.26% statements, 55.44% branches, 68.46% functions, 64.90% lines; unit-config denominator only |
| Prettier check over `src/**/*.ts` and `test/**/*.ts` | Passed                                                                                           |
| `npm audit --omit=dev`                               | 0 production vulnerabilities                                                                     |
| `npm audit --json`                                   | 5 dev-tree vulnerabilities: `tmp` and `undici` via `@nestjs/mau` → `inquirer`                    |

The full audit exits nonzero. Installed affected versions are `tmp@0.0.33` and `undici@6.20.1`; the audit identifies fixed ranges as `tmp >=0.2.6` and `undici >=6.29.1`, while npm's suggested parent-package fix is a major downgrade of `@nestjs/mau` to `0.0.6`.

## Source inventory and architecture

The reported lifecycle, auth, products, categories, users, cart, orders, health, and test files exist. `src/orders/orders.service.ts` and its tests exist despite not appearing in one earlier file listing. `src/common/lifecycle.components.ts` intentionally contains the timing interceptor and exception filter. The actual module direction is Auth→Users, Categories→Products, Cart→Products, and Orders→Cart+Products. Product state is exported from its owning module rather than separately recreated.

Global enhancers are registered by `APP_GUARD` twice (authentication then roles), `APP_INTERCEPTOR`, and `APP_FILTER` in `AppModule`; request middleware is applied using the current named optional wildcard `{*path}`. `main.ts` validates runtime config and applies HTTP/OpenAPI configuration. E2E setup separately calls the HTTP and OpenAPI configuration functions.

## Confirmed verification gaps

1. Coverage currently measures only files imported by unit specs. The 62.26% figure does not represent all production source files.
2. The lifecycle ordering test uses test-only middleware, one test-only guard, interceptor, pipe, controller, and service. It verifies Nest's fixture ordering, but does not trace the real two guards, real global pipe/interceptor/filter, or production rejection paths as requested.
3. Authentication tests do not exercise the one-hour session expiry boundary, concurrent registration, or old-token behavior after constructing a new AuthService.
4. E2E tests exercise many core workflows, but do not cover controlled 500 handling, full CORS/header policy, every order transition, multi-item rollback, or overlapping checkout/cancellation outcomes.
5. The audit confirms the vulnerable development dependency path and the available fixed transitive versions; safe remediation has not yet been attempted.

## Defect candidate requiring reproduction

Product writes limit stock to 1,000,000, while an eligible order cancellation adds quantities to current stock. An administrator can update stock while an order is pending. A cancellation may therefore push stock above the documented input limit. This is a candidate business-invariant defect; it will be recorded as confirmed only if a focused regression test demonstrates it.

## Initial prioritized findings

| ID      | Severity  | Finding                                                                   | Initial status        |
| ------- | --------- | ------------------------------------------------------------------------- | --------------------- |
| TST-01  | Medium    | Coverage denominator omits unimported production files                    | Open                  |
| LC-01   | Medium    | Lifecycle order test uses substitutes and covers success only             | Open                  |
| AUTH-01 | Medium    | Session expiry boundary/cleanup lacks deterministic tests                 | Open                  |
| CON-01  | Medium    | Concurrent checkout, cancellation, and registration lack state assertions | Open                  |
| ERR-01  | Medium    | Unexpected 500 sanitization is not verified end-to-end                    | Open                  |
| DEP-01  | Medium    | Development tool tree includes vulnerable `tmp` and `undici` versions     | Open                  |
| ORD-01  | Candidate | Cancellation may exceed stock input limit after manual restock            | Reproduction required |

## Scope review

No database, ORM, persistence provider, frontend, deployment, or live payment changes are proposed. Remaining intentional limits (volatile in-memory state, per-process sessions/rate limits, and no real payment processing) remain acceptable for this academic phase.
