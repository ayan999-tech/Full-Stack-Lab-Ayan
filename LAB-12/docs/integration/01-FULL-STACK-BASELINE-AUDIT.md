# Full-stack baseline audit

Both existing applications are present in LAB-12. The backend already has eight TypeORM entity definitions and six persistence-oriented feature modules from Phase 1B. Frontend runtime services were moved to an Axios API registry during this phase; legacy local repositories remain in the source tree for their existing unit tests but are no longer registered by the production service registry.

## Baseline and preservation

- Backend local `.env` key names include only the existing Observe pair; no database or JWT settings were found. Values were not printed.
- Windows service discovery found `postgresql-x64-19` running. This does not establish a database, role, credentials or connection identity. `psql` was not found on PATH.
- The protected stylesheet `verdant-frontend/src/styles/styles.css` was not edited. Its current SHA-256 is `1F45642159D7D8D4EDED24A71796BBED100F0B2C868B318E929842FBA65FCB27`.
- Compared with the inherited deterministic 116-file Phase 1B manifest: 88 files are unchanged, 27 intentionally changed for integration, and one file (`src/data/useDemoData.js`) was intentionally renamed to `.jsx` so Vite parses its JSX. The new API service/token files are additive. The protected `src/styles/styles.css` baseline hash matches exactly. The complete frontend is therefore not described as byte-identical, while its visual stylesheet was preserved.
- No real-browser full-stack or visual comparison was possible without an authorized backend database configuration.

## Main transformation

The previous local sign-in, cart, order and catalog service registry was replaced with feature API adapters. AuthContext now validates restored JWTs through `GET /users/me`; CartContext loads and mutates the backend cart; store data is loaded from products/categories and role-appropriate order/user endpoints. See feature connectivity and verification reports.
