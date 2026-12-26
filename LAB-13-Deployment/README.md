# Verdant Market

Verdant Market is a local academic e-commerce application with a React storefront, NestJS API and PostgreSQL persistence. Orders are academic order placements: there is no payment processing, shipping integration or card-data collection.

## Applications

- `verdant-frontend/` — React 19, Vite, React Router, Context, Bootstrap and Axios.
- `verdant-backend/` — NestJS 12, TypeORM, PostgreSQL and signed JWT access tokens bound to revocable database sessions.
- `docs/integration/` — integration decisions, verification results and local operating guidance.

## Local setup

1. Install the Node version supported by the installed NestJS/Vite packages and an authorized PostgreSQL server.
2. Configure backend `verdant-backend/.env` from `.env.example`; set PostgreSQL access, a random JWT signing secret (at least 43 characters), and optional `DEV_ADMIN_EMAIL`, `DEV_ADMIN_PASSWORD` and `DEV_ADMIN_NAME` values for a local administrator.
3. Set a separate test database and test credentials in `verdant-backend/.env.test` from `.env.test.example`. The test database name must end in `_test`.
4. Run backend migrations and seed, then start the API:

   ```powershell
   cd verdant-backend
   npm install
   npm run db:migrate
   npm run db:seed
   npm run start:dev
   ```

5. In another PowerShell window, configure `verdant-frontend/.env` from `.env.example` if the API is not at the default local address, then start Vite:

   ```powershell
   cd verdant-frontend
   npm install
   npm run dev
   ```

The Vite `/api` proxy forwards to the configured `VITE_API_TARGET` and removes the `/api` prefix. Check the API at `http://127.0.0.1:3000/health` and the frontend at the Vite URL printed in the terminal.

## Verification and known status

The application baseline and historical development verification are documented in the integration reports. The current Docker deployment has separate live verification in [deployment verification](docs/deployment/05-FINAL-VERIFICATION.md), including migrations, API/JWT behavior, and volume persistence.

## Documentation

See the [integration documentation index](docs/integration/01-FULL-STACK-BASELINE-AUDIT.md) for the API contract, JWT policy, tests, security notes and academic demonstration guide.

## Docker deployment

The verified container deployment is running at `http://localhost:8080`; PostgreSQL and NestJS communicate on a private Compose network. To start or rebuild on a machine with Docker Engine running:

```powershell
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker ps -a
```

The configured local `.env.docker` is ignored by Git. The database is stored in a named volume; `docker compose --env-file .env.docker down` preserves it. The live deployment passed health, product/category, customer/JWT, authorization, and PostgreSQL container-recreation checks. See [deployment guide](docs/deployment/04-DEPLOYMENT-GUIDE.md), [architecture](docs/deployment/01-DEPLOYMENT-ARCHITECTURE.md), [CI/CD](docs/deployment/03-CI-CD-PIPELINE.md), and [verification record](docs/deployment/05-FINAL-VERIFICATION.md). This local URL is not a public HTTPS deployment; GitHub hosted workflow execution and remote hosting remain pending.
