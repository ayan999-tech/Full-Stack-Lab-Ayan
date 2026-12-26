# Deployment guide

## Local Windows Docker

The local `.env.docker` already exists with generated project-only credentials. On another host, create it from `.env.docker.example` and set distinct strong bootstrap, app, and JWT secrets. Then run:

```powershell
docker compose --env-file .env.docker config --quiet
docker compose --env-file .env.docker up -d --build
docker compose --env-file .env.docker ps -a
curl.exe -i http://localhost:8080/
curl.exe -i http://localhost:8080/api/health
curl.exe -i http://localhost:8080/api/products
curl.exe -i http://localhost:8080/api/categories
```

`docker compose ... logs --tail=100` inspects logs. `docker compose ... run --rm migrate` reruns migrations safely. The seed runs on initial startup; it is marker-protected. `docker compose ... restart backend` restarts the API. `docker compose ... down` stops/removes containers while retaining the named volume. Do not use `down -v` if data must remain.

Open `http://localhost:8080`. This local container deployment is verified, but it is not a public HTTPS deployment.

## Remote Linux host

Install/configure Docker Engine and Compose through the host's approved process, configure `.env.production` with DB/JWT settings, and authenticate the host to GHCR. Set immutable `FRONTEND_IMAGE` and `BACKEND_IMAGE` references. Run:

```sh
docker compose -f compose.production.yml config --quiet
docker compose -f compose.production.yml pull
docker compose -f compose.production.yml run --rm migrate
docker compose -f compose.production.yml up -d
docker compose -f compose.production.yml ps
```

Set up TLS through the authorized existing proxy/load balancer. GitHub deployment requires the variables and secrets described in `03-CI-CD-PIPELINE.md`; no server is provisioned by this project. Keep prior image references for a schema-compatible rollback. Never remove the database volume as part of application rollback.
