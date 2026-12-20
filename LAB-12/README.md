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

The implementation now includes centralized Axios APIs and JWT-backed session validation. Production frontend/backend builds, backend unit tests and source lint have passed in this execution. PostgreSQL credentials are not present in the local backend environment, so database migration, database-backed tests, end-to-end connectivity and restart-persistence results are not certified. See [final certification](docs/integration/13-FINAL-PROJECT-CERTIFICATION.md) and [execution status](docs/integration/11-EXECUTION-STATUS.md).

## Documentation

See the [integration documentation index](docs/integration/01-FULL-STACK-BASELINE-AUDIT.md) for the API contract, JWT policy, tests, security notes and academic demonstration guide.
