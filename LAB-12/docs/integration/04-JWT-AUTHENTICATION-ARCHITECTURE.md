# JWT authentication architecture

Backend uses `@nestjs/jwt`, HS256, a configured issuer and audience, and a default 900-second access-token lifetime bounded to 60–3600 seconds. `JWT_SECRET` is mandatory outside tests and must be at least 43 characters. Test runs use `JWT_TEST_SECRET` from the test environment; that value must never be used as a runtime secret.

The access token contains `sub`, `sid`, `jti`, `iat`, `exp`, `iss` and `aud`; the server verifies algorithm, signature, issuer, audience and expiry. The `auth_sessions` table binds `sid`, user ID, expiry, revocation state and SHA-256 of the exact JWT. Protected requests query the binding and current user/role. Logout and password changes revoke sessions. Frontend keeps token in memory and same-tab `sessionStorage`, then confirms a restored token with `/users/me`.

No refresh token is implemented. Expiration requires sign-in again. Signing-secret rotation invalidates existing access tokens. Runtime configuration and persistence still require live PostgreSQL verification.
