# Axios integration architecture

`verdant-frontend/src/services/httpClient.js` owns a single Axios instance. `VITE_API_BASE_URL` defaults to `/api`; Vite forwards that prefix to `VITE_API_TARGET` (default `http://127.0.0.1:3000`) and removes it. Timeout is 12 seconds. Feature adapters under `src/services/api/` define routes and DTO mapping.

The request interceptor adds a bearer token only to the same API client and an `X-Request-Id`. The response interceptor normalizes HTTP/network failures and clears a still-current session on protected 401 responses. 403 is preserved as authorization failure. Abort signals are supported. Mutations are not automatically retried because a lost response can follow a committed server operation.

The client does not use cookies, so cross-origin deployments need the backend CORS origin configured. The development Vite proxy is not a production reverse proxy.
