#!/bin/sh
set -eu

# POSTGRES_* values below are project-specific and must use generated alphanumeric
# credentials. The application role owns only the Verdant database schema.
psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set=app_user="$APP_DB_USER" --set=app_password="$APP_DB_PASSWORD" \
  --set=app_database="$POSTGRES_DB" --set=ON_ERROR_STOP=1 <<'SQL'
CREATE ROLE :"app_user" LOGIN PASSWORD :'app_password';
GRANT CONNECT, CREATE ON DATABASE :"app_database" TO :"app_user";
ALTER SCHEMA public OWNER TO :"app_user";
SQL
