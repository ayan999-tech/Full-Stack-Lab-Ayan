# Project setup and operating guide

1. Copy backend `.env.example` to `.env`, set `DB_PASSWORD`, generate `JWT_SECRET` with at least 32 random bytes (for example `[Convert]::ToHexString([Security.Cryptography.RandomNumberGenerator]::GetBytes(32))`), and retain the issuer/audience/TTL defaults unless needed.
2. Configure a least-privilege app role/database and a separate `_test` database/role in `.env.test`. Do not reuse application data for destructive tests.
3. In `verdant-backend`: `npm install`, `npm run db:migrate`, `npm run db:seed`, `npm run start:dev`.
4. In `verdant-frontend/.env`, set `VITE_API_BASE_URL=/api` and `VITE_API_TARGET=http://127.0.0.1:3000` (the current default). Run `npm install`, `npm run dev`.
5. Verify `GET http://127.0.0.1:3000/health`; then use the Vite URL from the terminal.

Backend scripts include `db:migrate`, `db:migrate:show`, `db:migrate:test`, `db:seed`, `db:seed:test`, `test`, `test:db`, and `test:e2e`. Frontend scripts include `build`, `lint`, `format:check`, `test`, and `test:e2e`. Database test scripts must only run with verified `.env.test` identity and credentials.

Common failures: PostgreSQL authentication failure means verify the authorized role/password locally; missing database requires authorized provisioning; pending migration requires `npm run db:migrate`; port conflict requires changing the API port and Vite target consistently; 401 means expired/invalid JWT or revoked session; 503 readiness means PostgreSQL is unavailable. Never paste secrets in reports.
