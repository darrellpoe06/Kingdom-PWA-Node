#!/usr/bin/env bash
# The real sign-in service, every migration on top of it, then one-account-e2e.mjs (DR-2377).
# Runs on a throwaway PostgreSQL with made-up accounts; it never reaches the house.
set -euo pipefail
cd "$(dirname "$0")/.."
DOCKER=$(command -v docker) || { echo '::error::no docker on this machine'; exit 1; }
trap 'x=$?; [ $x = 0 ] || { "$DOCKER" logs auth 2>&1 | tail -40; "$DOCKER" logs rest 2>&1 | tail -20; }; exit $x' EXIT
wait_for() { for _ in $(seq 40); do curl -s -o /dev/null "$1" && return; sleep 1; done; echo "::error::$1 never answered"; exit 1; }
DB=postgres@127.0.0.1:5432/full_db_ci

psql -q -d postgres -c 'CREATE DATABASE full_db_ci'
psql -q -v ON_ERROR_STOP=1 <<'SQL'
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE ROLE supabase_auth_admin LOGIN PASSWORD 'postgres' NOINHERIT CREATEROLE;
CREATE ROLE authenticator LOGIN PASSWORD 'postgres' NOINHERIT;
GRANT anon, authenticated, service_role TO authenticator;
CREATE SCHEMA auth AUTHORIZATION supabase_auth_admin;
ALTER ROLE supabase_auth_admin SET search_path = auth;
GRANT ALL ON DATABASE full_db_ci TO supabase_auth_admin;
SQL
# The version the house server runs (infra/nas-supabase/docker-compose.yml).
"$DOCKER" run -d --name auth --network host -e GOTRUE_API_HOST=0.0.0.0 -e GOTRUE_API_PORT=9999 -e API_EXTERNAL_URL="$E2E_AUTH_URL" \
  -e GOTRUE_DB_DRIVER=postgres -e GOTRUE_DB_DATABASE_URL="postgres://supabase_auth_admin:$DB" -e GOTRUE_SITE_URL="$E2E_AUTH_URL" \
  -e GOTRUE_JWT_SECRET="$E2E_JWT_SECRET" -e GOTRUE_JWT_EXP=3600 -e GOTRUE_JWT_AUD=authenticated -e GOTRUE_JWT_DEFAULT_GROUP_NAME=authenticated \
  -e GOTRUE_JWT_ADMIN_ROLES=service_role -e GOTRUE_DISABLE_SIGNUP=false -e GOTRUE_EXTERNAL_EMAIL_ENABLED=true -e GOTRUE_MAILER_AUTOCONFIRM=true \
  -e GOTRUE_SECURITY_REFRESH_TOKEN_ROTATION_ENABLED=true -e GOTRUE_SECURITY_REFRESH_TOKEN_REUSE_INTERVAL=10 supabase/gotrue:v2.177.0
wait_for "$E2E_AUTH_URL/health"
KEEP_AUTH=1 bash scripts/full-db-ci.sh infra/supabase/tests/0399-either-unlock-pin-smoke.sql infra/supabase/tests/0400-either-way-in-smoke.sql
"$DOCKER" run -d --name rest --network host -e PGRST_DB_URI="postgres://authenticator:$DB" -e PGRST_DB_SCHEMAS=public -e PGRST_DB_ANON_ROLE=anon \
  -e PGRST_JWT_SECRET="$E2E_JWT_SECRET" -e PGRST_JWT_AUD=authenticated -e PGRST_DB_EXTRA_SEARCH_PATH=public,extensions postgrest/postgrest:v12.2.12
wait_for "$E2E_REST_URL/"
sleep 3
node scripts/one-account-e2e.mjs
