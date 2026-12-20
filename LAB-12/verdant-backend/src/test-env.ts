// This deterministic secret is confined to Vitest's process. Runtime startup
// still requires an explicitly configured secret from the local environment.
process.env.NODE_ENV ??= 'test';
process.env.JWT_TEST_SECRET ??=
  'unit-test-only-signing-key-7f91b2dc46a54a3da8aee910f3b6cc12';
