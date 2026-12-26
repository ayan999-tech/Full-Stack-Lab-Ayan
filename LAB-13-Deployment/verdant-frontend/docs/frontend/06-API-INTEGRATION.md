# Data/service boundary — Prompt 03

There is no active HTTP API integration in the standalone execution. Prompt 03 explicitly directed the agent not to start or connect to the NestJS backend. The app has no Vite API proxy; no component or active feature service calls `fetch` for application data. Playwright checks that runtime routes do not emit requests to `/api` or `127.0.0.1:3001`.

## Active interfaces

- `services/local/productsService.js`: list, featured, category, ID, create, update, delete.
- `services/local/categoriesService.js`: list, get, create, rename, delete.
- `services/local/authService.js`: local synthetic login/register/profile/password verifier operations.
- `services/local/cartService.js`: local bag reads and mutations.
- `services/local/ordersService.js`: demo checkout, ownership-filtered history, detail, cancellation and status transitions.
- `services/serviceRegistry.js`: explicit feature service composition and demo reset operation.

All operations call `data/localRepository.js`; UI components do not know storage keys or a remote API base. The HTTP transport `src/services/httpClient.js` remains from the earlier API-oriented scaffold but is unused by application runtime. Remove or adapt it only as a separately reviewed future integration change.

## Frontend configuration

No environment variables are required. `.env.example` explicitly contains no backend URL or secret. `vite.config.js` is a single SPA dev/build config without a proxy. Do not set a browser-exposed backend secret.

## Data and claims

The eight catalog entries and six categories are sample display data based on the original visual prototype. Local stock changes are confined to the current browser. Checkout only creates a local order snapshot and collects neither payment nor delivery information. No API response, remote authentication, server authorization or backend validation is being claimed.
