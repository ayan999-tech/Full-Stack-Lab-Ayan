# NestJS request lifecycle in this application

The sequence below is verified by `test/lifecycle.e2e-spec.ts` against a real Nest test application. The implementation follows Nest's [middleware](https://docs.nestjs.com/middleware) and [request lifecycle](https://docs.nestjs.com/faq/request-lifecycle) guidance. Its documented optional named wildcard syntax is used to match the root path and nested endpoints. The production app registers shared components at application scope.

| Stage | Responsibility | Implementation and registration |
|---|---|---|
| HTTP adapter | Express parsing, route matching, CORS, security headers | `src/main.ts` creates the Express-backed Nest application; `src/common/configure-http.ts` applies CORS, headers, and global pipes. Express JSON parser retains its default 100 KB body limit. |
| Middleware | Correlation ID and safe request completion log | `src/common/request-id.middleware.ts`, bound through `AppModule.configure()` to `{*path}` and all methods. Valid inbound IDs are 1–64 ASCII letters, digits, `_`, or `-`; other values receive a generated UUID. The ID is returned as `X-Request-Id`. |
| Authentication guard | Resolve the bearer session to the current active in-memory user; permit explicit public routes | `AuthenticationGuard` in `src/common/auth.guards.ts`, registered globally with `APP_GUARD`. Public metadata is defined by `Public` in `src/common/auth.decorators.ts`. |
| Role guard | Enforce metadata such as admin-only product mutations | `RolesGuard` in `src/common/auth.guards.ts`, registered after the authentication guard. It reads only the verified request identity. |
| Interceptor pre-processing | Begin controller-handler timing after guards | `RequestTimingInterceptor` in `src/common/lifecycle.components.ts`, global `APP_INTERCEPTOR`. Guard time is excluded by framework order. |
| Pipes | Validate DTO body fields and convert positive path IDs | `RequestValidationPipe` is installed by `configureHttpApplication`; `PositiveIntPipe` is applied to feature IDs. Unknown fields are rejected for recognized DTOs. |
| Controller | Adapt the HTTP request and pass validated input/identity onward | Feature controllers under `src/`; controllers contain routing and service invocation. |
| Service | Apply business invariants to the owning in-memory state | Feature services under `src/`; e.g. `OrdersService` validates every item/stock amount before its synchronous stock mutation and cart clear. |
| Interceptor post-processing | Set `X-Handler-Duration-Ms` and log completion/failure as the observable unwinds | The same timing interceptor uses RxJS `tap`/`finalize`; it does not map or conceal response values/errors. |
| Exception filter | Map HTTP errors to a stable, sanitized body | `ApiExceptionFilter` in `src/common/lifecycle.components.ts`, global `APP_FILTER`. Unexpected errors are logged without returning stack traces. |
| HTTP response | Keep established direct product response shapes; include correlation and duration headers | Middleware/interceptor headers; API contracts in `04-API-REFERENCE.md`. |

## Successful path

1. Express receives and parses the request.
2. Request middleware chooses/creates one request ID and starts total-request timing.
3. Authentication checks route metadata and bearer session; roles guard checks required roles.
4. The timing interceptor starts its handler-only clock.
5. Global DTO and route parameter pipes validate/transform input.
6. The controller invokes its service; the service reads or changes in-memory state.
7. The interceptor unwinds and sets the handler duration header.
8. Express sends the response; request middleware logs method, sanitized path, status, and total duration once.

## Rejected paths

- A guard rejection occurs after middleware but before interceptor and pipe execution. The global filter serializes the resulting 401/403.
- A DTO or ID pipe rejection occurs after guards and interceptor pre-processing but before controller/service invocation. The interceptor unwinds with a failed event; the global filter returns 400.
- A service exception propagates through the interceptor rather than being mapped to success, then the filter formats it.
- Adapter-level failures after response headers are committed cannot be converted into a new JSON response. Request middleware logs early connection closure once.

## Lifecycle tests

`test/lifecycle.e2e-spec.ts` records and asserts middleware → guard → interceptor pre → pipe → controller → service → interceptor post. `test/app.e2e-spec.ts` exercises public and protected routes, validation errors, request IDs, auth/role outcomes, and checkout errors through the real feature modules. Interceptor timing is handler time, not full-request time; middleware logs total elapsed HTTP time.
