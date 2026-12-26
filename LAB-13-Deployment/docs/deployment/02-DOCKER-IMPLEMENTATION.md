# Docker implementation

The backend Dockerfile has a build stage (`npm ci`, `npm run build`), a production dependency stage (`npm ci --omit=dev`), and a non-root Node runtime containing compiled ESM, package metadata and runtime dependencies. TypeORM CLI is available from production dependencies to run compiled migrations. The frontend builds Vite assets with `VITE_API_BASE_URL=/api` and serves them from Nginx. No `.env` files enter either build context.

Compose startup is ordered by health and completion: PostgreSQL ready → migration success → idempotent catalog seed success → backend database health → Nginx. The PostgreSQL bootstrap role is separate from `verdant_app`; an initialization script grants the application role ownership of only the `verdant_market` public schema, sufficient for its migrations. Services restart on failure except one-time initialization jobs. PostgreSQL 17 data uses a named volume. Only Nginx publishes host port 8080.

Images `verdant-backend:local` and `verdant-frontend:local` built successfully at 470 MB and 93.4 MB. PostgreSQL 17.7 was pulled and started. The first build exposed two missing optional `@emnapi` lock entries; regenerating only the lockfile with the selected Node/npm container fixed reproducible `npm ci`. The backend development install reported two low severity audit findings; dependencies were not upgraded.

Run `docker compose --env-file .env.docker up -d --build`. Migration uses compiled `dist/database/data-source.js`; seed invokes compiled `dist/database/seed-runner.js`. Seed is marker-protected and does not update records on later runs.
