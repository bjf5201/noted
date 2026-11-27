#!/bin/sh
set -eu

psql --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" \
  --set=ON_ERROR_STOP=1 \
  --set=app_user="$POSTGRES_APP_USER" \
  --set=app_password="$POSTGRES_APP_PASSWORD" <<'SQL'
SELECT format(
  'CREATE ROLE %I WITH LOGIN CREATEDB PASSWORD %L',
  :'app_user',
  :'app_password'
) \gexec

SELECT format(
  'ALTER DATABASE %I OWNER TO %I',
  current_database(),
  :'app_user'
) \gexec

SELECT format(
  'CREATE SCHEMA IF NOT EXISTS drizzle AUTHORIZATION %I',
  :'app_user'
) \gexec

SELECT format(
  'ALTER SCHEMA drizzle OWNER TO %I',
  :'app_user'
) \gexec
SQL