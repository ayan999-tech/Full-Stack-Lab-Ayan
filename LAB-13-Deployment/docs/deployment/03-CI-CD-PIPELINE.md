# CI/CD pipeline

```mermaid
flowchart LR
  Push[Push / PR] --> CI[Frontend + backend CI]
  CI --> DB[Disposable PostgreSQL tests]
  DB --> Build[Build both production images]
  Build -->|successful main push| Publish[Publish SHA-tagged images to GHCR]
  Publish -->|DEPLOY_ENABLED=true, production environment| Deploy[SSH deploy, migrate, health check]
```

CI runs frontend lint, non-mutating Prettier check, tests with coverage, and build. Backend CI runs the corresponding checks, compiles, runs the existing isolated database tests and E2E tests against `verdant_market_test`, after applying migrations. Docker jobs build both runtime targets. Required steps fail the workflow normally. Both workflow files passed actionlint validation; hosted execution was not available because GitHub CLI/auth is unavailable.

CD publishes only after a successful CI push to `main`, using the workflow run's commit SHA and `ghcr.io/<repository-owner>/verdant-{backend,frontend}:<sha>`. Image tags are explicitly sourced from the verified revision. Manual dispatch accepts an exact SHA and checks successful CI status. Registry credentials use `GITHUB_TOKEN` with package write permission. Deployment is conditional on repository variable `DEPLOY_ENABLED=true` and the protected `production` environment; no host is presently configured.

Configure environment variables `DEPLOY_HOST`, `DEPLOY_PORT`, `DEPLOY_USER`, `DEPLOY_PATH`; secrets `DEPLOY_SSH_KEY`, `DEPLOY_KNOWN_HOSTS`; and target-host `.env.production` with DB/JWT secrets. The host must have Docker Compose, HTTPS termination configured externally, and read access to GHCR images. Workflow files passed actionlint but were not run by GitHub in this workspace; hosted verification and deployment remain external prerequisites.

Deployments are serialized and not cancelled mid-migration. A rollback should restore prior immutable frontend/backend references only when compatible with the migrated schema. No automatic down migration is configured; use a forward fix or restore a separately managed database backup when schema compatibility is uncertain.
