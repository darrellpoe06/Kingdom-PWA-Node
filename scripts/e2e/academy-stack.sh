#!/usr/bin/env bash
# A throwaway copy of the server the Academy runs on: the same Postgres, sign-in, REST, file storage and gateway
# images as infra/nas-supabase/docker-compose.yml, plus a mail catcher. Test data only; `down` deletes it all.
#   academy-stack.sh up <dir>     writes <dir>/.env (fresh keys each time) and leaves the stack running
#   academy-stack.sh down <dir>
set -euo pipefail

CMD="${1:?up or down}"
DIR="${2:?a scratch directory}"
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
NAS="$ROOT/infra/nas-supabase"
STEWARD_EMAIL="darrellpoe06@gmail.com"   # already in app/src/lib/admin-allowlist.js; a local account, not the real one

compose() { docker compose -p academy-test --env-file "$DIR/.env" -f "$DIR/compose.yml" "$@"; }

if [ "$CMD" = "down" ]; then
  [ -f "$DIR/compose.yml" ] && compose down -v --remove-orphans >/dev/null 2>&1 || true
  exit 0
fi

mkdir -p "$DIR"
image() { grep -E "image: $1:" "$NAS/docker-compose.yml" | head -1 | sed 's/.*image: //'; }

rm -f "$DIR/.env"
python3 "$NAS/mint_keys.py" --out "$DIR/.env" >/dev/null
cat >>"$DIR/.env" <<EOF
STEWARD_EMAIL=$STEWARD_EMAIL
STEWARD_PASSWORD=$(head -c 18 /dev/urandom | base64 | tr -dc A-Za-z0-9)
APP_URL=http://127.0.0.1:4180
API_URL=http://127.0.0.1:8800
MAIL_URL=http://127.0.0.1:8825
EOF
set -a; . "$DIR/.env"; set +a

sed -e "s|\$SUPABASE_ANON_KEY|$ANON_KEY|g" -e "s|\$SUPABASE_SERVICE_KEY|$SERVICE_ROLE_KEY|g" \
  -e "s|\$DASHBOARD_USERNAME|test|g" -e "s|\$DASHBOARD_PASSWORD|test|g" "$NAS/kong.yml" >"$DIR/kong.yml"
chmod 644 "$DIR/kong.yml"

cat >"$DIR/compose.yml" <<EOF
services:
  db:
    image: $(image supabase/postgres)
    environment: { POSTGRES_PASSWORD: "\${POSTGRES_PASSWORD}", POSTGRES_DB: postgres, JWT_SECRET: "\${JWT_SECRET}", JWT_EXP: 3600 }
    volumes: ["$NAS/init:/docker-entrypoint-initdb.d:ro"]
  auth:
    image: $(image supabase/gotrue)
    environment:
      GOTRUE_API_HOST: 0.0.0.0
      GOTRUE_API_PORT: 9999
      API_EXTERNAL_URL: http://127.0.0.1:8800/auth/v1
      GOTRUE_DB_DRIVER: postgres
      GOTRUE_DB_DATABASE_URL: postgres://supabase_auth_admin:\${POSTGRES_PASSWORD}@db:5432/postgres
      GOTRUE_SITE_URL: http://127.0.0.1:4180
      GOTRUE_URI_ALLOW_LIST: http://127.0.0.1:4180/**
      GOTRUE_JWT_SECRET: \${JWT_SECRET}
      GOTRUE_JWT_EXP: 3600
      GOTRUE_JWT_DEFAULT_GROUP_NAME: authenticated
      GOTRUE_JWT_AUD: authenticated
      GOTRUE_DISABLE_SIGNUP: "false"
      GOTRUE_SMTP_HOST: mail
      GOTRUE_SMTP_PORT: 1025
      GOTRUE_SMTP_ADMIN_EMAIL: no-reply@example.test
      GOTRUE_SMTP_MAX_FREQUENCY: 1s
      GOTRUE_RATE_LIMIT_EMAIL_SENT: 1000
      # The stricter road: a new address must be confirmed by the link in the email.
      GOTRUE_MAILER_AUTOCONFIRM: "false"
      GOTRUE_MAILER_URLPATHS_CONFIRMATION: /auth/v1/verify
      GOTRUE_MAILER_URLPATHS_RECOVERY: /auth/v1/verify
  rest:
    image: $(image postgrest/postgrest)
    environment:
      PGRST_DB_URI: postgres://authenticator:\${POSTGRES_PASSWORD}@db:5432/postgres
      PGRST_DB_SCHEMAS: public,storage
      PGRST_DB_ANON_ROLE: anon
      PGRST_JWT_SECRET: \${JWT_SECRET}
      PGRST_DB_USE_LEGACY_GUCS: "false"
  storage:
    image: $(image supabase/storage-api)
    environment:
      ANON_KEY: \${ANON_KEY}
      SERVICE_KEY: \${SERVICE_ROLE_KEY}
      POSTGREST_URL: http://rest:3000
      PGRST_JWT_SECRET: \${JWT_SECRET}
      DATABASE_URL: postgres://supabase_storage_admin:\${POSTGRES_PASSWORD}@db:5432/postgres
      FILE_SIZE_LIMIT: $(grep -E 'FILE_SIZE_LIMIT:' "$NAS/docker-compose.yml" | head -1 | grep -oE '[0-9]+')
      STORAGE_BACKEND: file
      FILE_STORAGE_BACKEND_PATH: /var/lib/storage
      TENANT_ID: stub
      REGION: stub
      GLOBAL_S3_BUCKET: stub
  kong:
    image: $(image kong)
    ports: ["127.0.0.1:8800:8000"]
    environment:
      KONG_DATABASE: "off"
      KONG_DECLARATIVE_CONFIG: /home/kong/kong.yml
      KONG_DNS_ORDER: LAST,A,CNAME
      KONG_PLUGINS: request-transformer,cors,key-auth,acl
      KONG_NGINX_PROXY_PROXY_BUFFER_SIZE: 160k
      KONG_NGINX_PROXY_PROXY_BUFFERS: 64 160k
    volumes: ["$DIR/kong.yml:/home/kong/kong.yml:ro"]
  mail:
    image: axllent/mailpit:v1.27
    ports: ["127.0.0.1:8825:8025", "127.0.0.1:1025:1025"]
    environment: { MP_SMTP_AUTH_ACCEPT_ANY: "1", MP_SMTP_AUTH_ALLOW_INSECURE: "1" }
EOF

compose down -v --remove-orphans >/dev/null 2>&1 || true
compose up -d db >/dev/null

PSQL() { compose exec -T -e PGPASSWORD="$POSTGRES_PASSWORD" db psql -h 127.0.0.1 -U supabase_admin -d postgres -q -v ON_ERROR_STOP=1 "$@"; }
wait_for() { # <what> <command...>
  local what="$1"; shift
  for _ in $(seq 1 90); do "$@" >/dev/null 2>&1 && return 0; sleep 2; done
  echo "academy-stack: $what did not come up" >&2; compose logs --tail 40 >&2; exit 1
}
wait_for database PSQL -c 'select 1'
sleep 3; wait_for database PSQL -c 'select 1'

compose up -d auth rest storage kong mail >/dev/null
wait_for sign-in curl -sf "http://127.0.0.1:8800/auth/v1/health" -H "apikey: $ANON_KEY"
wait_for storage curl -sf "http://127.0.0.1:8800/storage/v1/status" -H "apikey: $ANON_KEY"
wait_for mail curl -sf "http://127.0.0.1:8825/api/v1/messages"

# The same fix-ups production applies after sign-in and storage have made their tables (replay_migrations.sh).
awk "/^PSQL >\/dev\/null <<'SQL'\$/{on=1;next} /^SQL\$/{if(on)exit} on" "$NAS/replay_migrations.sh" | PSQL >/dev/null
# And the grants production re-asserts for the API roles on the sign-in and storage schemas.
awk "/^DO \\\$api_roles\\\$/{on=1} on{print} on&&/^\\\$api_roles\\\$;/{exit}" "$NAS/init/01-roles.sql" | PSQL >/dev/null

# The steward's account exists before 0420 runs, as on the real box: the migration records it as administrator.
curl -sf -X POST "http://127.0.0.1:8800/auth/v1/admin/users" -H "apikey: $SERVICE_ROLE_KEY" \
  -H "Authorization: Bearer $SERVICE_ROLE_KEY" -H 'content-type: application/json' \
  -d "{\"email\":\"$STEWARD_EMAIL\",\"password\":\"$STEWARD_PASSWORD\",\"email_confirm\":true}" >/dev/null

# Base schema, then every Academy migration in order (each twice: a replay must change nothing).
for f in infra/supabase/schema-v1.sql infra/supabase/schema-v1.1-tenant-join.sql infra/supabase/schema-v2.1-infra.sql \
  scripts/church-onboarding-ci-bootstrap.sql infra/supabase/migrations-auto/0012-church-instance-multi-membership.sql; do
  PSQL <"$ROOT/$f" >/dev/null 2>"$DIR/psql.err" || { echo "academy-stack: $f failed" >&2; cat "$DIR/psql.err" >&2; exit 1; }
done
for f in $(cd "$ROOT" && ls infra/supabase/migrations-auto/*academy*.sql | sort); do
  for _ in 1 2; do
    PSQL <"$ROOT/$f" >/dev/null 2>"$DIR/psql.err" || { echo "academy-stack: $f failed" >&2; cat "$DIR/psql.err" >&2; exit 1; }
  done
done
PSQL -c "NOTIFY pgrst, 'reload schema'" >/dev/null
# Storage and the data API read their role settings when they connect, so both start again after the SQL. The
# gate starts again with them: its kept-open connections to the old containers would fail the next uploads.
compose restart rest storage >/dev/null
compose restart kong >/dev/null
# Ready only when both answer through the gate again.
ANON="$(sed -n 's/^ANON_KEY=//p' "$DIR/.env")"
for path in "rest/v1/academy_products?select=id&limit=1" "storage/v1/bucket"; do
  for i in $(seq 1 60); do
    curl -fsS -m 5 -o /dev/null -H "apikey: $ANON" -H "authorization: Bearer $ANON" "http://127.0.0.1:8800/$path" && break
    [ "$i" = 60 ] && { echo "academy-stack: $path did not come back" >&2; exit 1; }
    sleep 1
  done
done
wait_for rest curl -sf "http://127.0.0.1:8800/rest/v1/academy_products?select=id" -H "apikey: $ANON_KEY" -H "Authorization: Bearer $SERVICE_ROLE_KEY"
echo "academy-stack: up ($DIR)"
