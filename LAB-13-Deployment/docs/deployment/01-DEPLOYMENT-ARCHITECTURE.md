# Deployment architecture

```mermaid
flowchart LR
  Browser -->|HTTP :8080, /api| Nginx[React static files + Nginx]
  Nginx -->|strip /api, preserve Authorization| Nest[NestJS :3001]
  Nest -->|private network| PG[(PostgreSQL 17, named volume)]
```

Compose runs `postgres`, one-shot `migrate`, one-shot `seed`, `backend`, and `frontend` on a project network. The browser sees only Nginx at `http://localhost:8080`; Nginx resolves `backend` internally and forwards `/api/products` to Nest `/products`. This matches the existing Axios `/api` base URL and existing API routes. API responses are not cached; hashed Vite assets can be cached immutably. SPA paths fall back to `index.html`.

The backend build and runtime use Node 24.15.0 Debian slim, selected for the lockfile's modern Nest/Vite toolchain; the frontend uses the same build image and Nginx 1.29.5 Alpine for static serving. PostgreSQL is pinned to 17.7 Bookworm; the schema uses standard PostgreSQL identity, constraints, indexes and transactions. All three images pulled or built successfully and their runtime versions were verified locally.

The backend binds to `0.0.0.0:3001`. PostgreSQL uses service DNS `postgres:5432`, and Nginx uses `backend:3001`. Only port 8080 is published locally; database and API stay private. PostgreSQL data persists in `verdant-postgres`. The backend health endpoint checks database connectivity; the frontend check requests its local Nginx root.

Runtime secrets come from ignored `.env.docker` locally and `.env.production` on a remote host. CI uses a disposable `_test` database and separate test JWT secret. The seed runner uses the existing `application_seed_state` marker and is run only on initial local Compose startup; production deployment runs migrations only.
