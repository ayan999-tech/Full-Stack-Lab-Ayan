# Architecture decisions

1. **Keep the current Nest modules and ESM toolchain.** Extend the existing modules and use `.js` on relative imports; do not regenerate the project.
2. **Keep domain state in its owning injectable service.** Cross-feature services import and consume the owning module's exported provider, so there is one in-memory collection per Nest application instance.
3. **Keep existing product response shapes and paths.** Public product routes stay compatible; server-generated fields are explicitly mapped and returned objects are detached.
4. **Use a short-lived opaque in-memory bearer session if no compatible token dependency is present.** Node's cryptographic random generator and password derivation are preferred over homemade token cryptography. Sessions are invalid after process restart and bounded by expiry.
5. **Separate transport validation from business invariants.** A pipe validates request shape and parsing; services validate ownership, relationships, stock, state transitions, and uniqueness.
6. **Use global middleware/guards/interceptors/pipes/filter only for shared HTTP responsibilities.** Route metadata opts public routes and role-protected operations into the policy.
7. **No durable storage or real payments.** In-memory checkout is an educational order workflow and does not represent payment authorization.
