# Security and authorization report

- JWT verification explicitly requires HS256, issuer, audience, expiry and required claims.
- Access tokens are stored in memory and same-tab sessionStorage; sessionStorage remains exposed to same-origin script execution.
- PostgreSQL sessions bind a SHA-256 token hash and are checked for expiry/revocation and current user status/role.
- Password hashing remains scrypt; password changes revoke sessions in a DB transaction.
- Backend role guards remain authoritative; frontend route guards are presentation controls only.
- Axios does not attach bearer tokens to external URLs and does not retry mutations.
- Environment secrets are not included in frontend configuration or documentation.
- Backend production dependency audit: zero reported advisories. Backend full audit: two low-severity development-tool findings in `minimatch` 11.0.9 via `@nestjs/cli` 12.0.15 (GHSA-3924-r96c-gp9w); `npm audit fix` was attempted without force and the advisory remains. Frontend full audit: zero reported advisories.
- The available Node runtime is v24.11.1; several installed Nest schematics/Angular devkit packages request Node 24.15+ (or the listed supported alternatives). Current builds and tests pass on the available runtime, but this engine warning remains.
- Database permissions, JWT runtime behavior, CORS against the real origin and authorization through live HTTP remain unverified due missing DB configuration.

This is an internal academic project assessment, not a security certification.
