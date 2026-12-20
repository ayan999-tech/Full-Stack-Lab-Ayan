# Prompt 03 frontend verification record

All frontend commands ran within `LAB-11`. The NestJS backend was not contacted; the browser suite asserts this explicitly.

## Environment

- Node.js `v24.11.1`; npm `11.6.2`
- React / React DOM `19.3.1`; Vite `8.4.2`; React Router DOM `7.18.7`
- Bootstrap `5.3.3`; Vitest `5.1.2`; React Testing Library `16.3.3`; Playwright `1.66.0`

## Actual command results

| Command | Result |
|---|---|
| `npm run format` | Pass; formats source, tests and additive CSS. Protected `src/styles/styles.css` is not included. |
| `npm run format:check` | Pass; all configured files use Prettier style. |
| `npm run lint` | Pass with zero errors and zero warnings. |
| `npm run build` | Pass; Vite production bundle generated. |
| `npm test -- --reporter=dot` | Pass: 8 test files, 56 tests. |
| `npm run test:cov` | Pass execution: statements 65.81% (797/1211), branches 66.01% (575/871), functions 61.09% (267/437), lines 67.02% (752/1122). The final objectives (90/85/90/90) are not met. |
| `npm run test:e2e` | Pass: 6 Playwright journeys. Public routes/no backend request, filtered catalog/history, customer order/cancellation/restock, admin authorization/product creation, mobile navigation/search, reset/reseed. |
| `npm run test:visual` | Pass; 12 screenshot files captured (legacy and React homepage/login/signup at 1440×900 and 390×844). No pixel-diff score is computed. |
| Dev-server smoke | Pass: `/`, `/shop?q=lamp`, `/products/arc-desk-lamp`, `/login`, `/signup`, `/admin` each returned HTTP 200 and the SPA root. |
| Production preview smoke | Pass through the six Playwright journeys against Vite preview. |
| `npm audit --omit=dev` | Pass; zero production dependency vulnerabilities reported. |
| `npm audit` | Blocked: npm audit advisory endpoint returned an error. Full development dependency audit is not verified. |
| `npm ls --depth=0` | Pass; installed top-level dependencies are consistent with package manifest ranges. |

## Test evidence boundaries

- Vitest includes route rendering for all 28 patterns, repository mutations/invariants, authentication service behavior, catalog model, cards, navigation and HTTP-client legacy tests.
- The Playwright suite runs the bundled standalone application against its local seeded repository; it does not intercept product/category APIs because none are used. It checks no runtime request targets `/api` or `127.0.0.1:3001`.
- E2E blocks Unsplash requests for deterministic behavior. Visual runs attempt source image loads; legacy external images did not load. React pages displayed the local fallback, so their image count indicates fallback loading, not remote photo success.
- JSDOM/component/repository tests do not establish remote or backend integration; Prompt 03 expressly excludes it.

## Visual evidence

Screenshots are in `tests/visual/captures/`. I inspected the React desktop homepage, desktop login and mobile signup. Layout, brand colors, hero structure and auth panel order remain recognizable. Legacy images report 0 loaded; the React fallback is a simple brand mark. Exact photographic parity is therefore not verified. The script captures images but calculates no pixel-difference score.

## Security and limitations

- Synthetic demo credentials are visible by design; use no real password or personal data.
- The browser-only role gate and salted SHA-256 verifier are not production security.
- Browser storage is mutable and local to one browser; no real payment, shipment, shared session, or authoritative order occurs.
- Production dependency audit was clean at this run; full `npm audit` was unable to reach npm's advisory endpoint.
- The protected NestJS source and configuration were not changed.

**Certification status:** coverage targets are unmet and photo fidelity is unverified. See `13-FINAL-FRONTEND-CERTIFICATION.md` for the verdict.
