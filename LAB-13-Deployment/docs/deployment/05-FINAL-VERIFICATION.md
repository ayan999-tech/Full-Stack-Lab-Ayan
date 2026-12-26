# Final verification record

Execution date: 2026-12-26. Workspace: `C:\Users\DELL\Desktop\Full-Stack-Lab\LAB-13-Deployment`.

## Infrastructure and images

- Docker CLI 29.6.1, Compose 5.3.0, Buildx 0.35.0; Docker Engine 29.6.1 in Linux mode.
- `docker compose --env-file .env.docker config --quiet`: passed.
- Images built successfully: `verdant-backend:local` (470 MB, image ID `6c63a4690dc7`), `verdant-frontend:local` (93.4 MB, image ID `777c251689aa`), and `postgres:17.7-bookworm` (625 MB, image ID `86e0b703649d`).
- Backend runtime Node: v24.15.0. Frontend runtime Nginx: 1.29.5. PostgreSQL server: 17.7 (Debian 17.7-3.pgdg12+1).
- The first build exposed two missing optional `@emnapi` lock entries. The backend lockfile was regenerated with Node 24.15.0/npm 11.12.1 in lockfile-only mode; the subsequent image build succeeded. Backend development dependency install reported two low severity audit findings; no dependency upgrade was applied.

## Live deployment

`docker compose --env-file .env.docker up -d --build` succeeded. PostgreSQL, backend, and frontend are running and healthy; migration and seed one-shots exited with code 0. Only host port 8080 is published. `nginx -t` passed. Backend executes as the `node` user.

| Request | Result |
|---|---|
| `GET /` | 200; React HTML |
| `GET /shop` | 200; SPA fallback HTML |
| `GET /api/health` | 200; database-aware health JSON |
| `GET /api/products` | 200; eight seeded products |
| `GET /api/categories` | 200; six seeded categories |

Migration history contains one successful migration. The `verdant_app` role is not a superuser. The database has six categories, eight products, and one synthetic customer/cart used for verification.

Authentication checks through the production `/api` proxy passed: synthetic registration and login, protected profile access, cart add/retrieval, unauthenticated rejection (401), admin-only product creation rejection for a customer (403), logout, and revoked-token rejection (401). The token and password were not recorded. This verified Nginx authorization-header forwarding and Nest/PostgreSQL session behavior.

Persistence check: before and after `docker compose ... up -d --force-recreate postgres`, row counts remained `users=1, categories=6, products=8, cart_items=1`; backend health remained 200. The named volume was preserved. The marker-protected seed was run again; counts remained six/eight and product 1 stock remained 50.

## CI/CD validation and limits

Both workflow files passed `actionlint`. CD image tags are explicitly set from the selected 40-character revision. CI is configured for frontend/backend lint, formatting, tests, build, isolated PostgreSQL migration/integration/E2E checks, and Docker image builds. Hosted CI, GHCR publication, and remote deployment were not executed: GitHub CLI is unavailable and the connected GitHub integration returned no accessible repositories; no publication authorization, deployment environment, or remote host is configured. Existing application test suites were not run during this deployment execution.

No application source, stylesheet, existing Windows PostgreSQL service, or unrelated database was modified. Only `verdant-backend/package-lock.json` changed to repair reproducible `npm ci`; deployment files and verification documentation were updated. Local `.env.docker` is ignored and contains generated local-only credentials.

Verdict: **LOCAL DOCKER DEPLOYMENT VERIFIED — COMPLETE CI/CD PIPELINE IMPLEMENTED**. The app is running at `http://localhost:8080`. Hosted CI/CD and public hosting await authorized GitHub and hosting configuration.
