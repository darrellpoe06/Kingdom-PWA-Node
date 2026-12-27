#!/usr/bin/env bash
# =============================================================================
# full-db-ci — the whole database, every step in order, on a throwaway server
# =============================================================================
# A change that touches every table (DR-2377: two accounts of one person become one)
# has to be rehearsed on every table, not on the few a smoke builds for itself. This
# applies each schema file and each migration to an empty database, then runs the
# smokes named on the command line. A step that needs the hosted service's own tables
# is counted and named; the count may not grow, so a new step that cannot apply is caught.
#   PGHOST/PGUSER/PGPASSWORD as usual;  scripts/full-db-ci.sh infra/supabase/tests/0393-one-account-smoke.sql ...
set -euo pipefail
cd "$(dirname "$0")/.."
DB="full_db_ci"
MAY_SKIP=1
# KEEP_AUTH=1: the real sign-in service already made its own tables here (one-account-e2e).
[ "${KEEP_AUTH:-}" = 1 ] || psql -q -d postgres -c "DROP DATABASE IF EXISTS $DB" -c "CREATE DATABASE $DB"
export PGDATABASE="$DB"
run() { psql -q -v ON_ERROR_STOP=1 "$@"; }
run -f scripts/door-work-ci-bootstrap.sql >/dev/null
if [ "${KEEP_AUTH:-}" = 1 ]; then psql -q -f scripts/full-db-ci-bootstrap.sql >/dev/null 2>&1; else run -f scripts/full-db-ci-bootstrap.sql >/dev/null 2>&1; fi
cd infra/supabase
for f in schema-v1.sql schema-v1.1-tenant-join.sql schema-v1.2-numeric-sync.sql schema-v2.1-infra.sql schema-v2.2-rentals.sql \
  schema-v2.2.1*.sql schema-v2.2.2*.sql schema-v2.3*.sql schema-v2.4*.sql schema-v2.6*.sql schema-v2.7-church.sql schema-v2.7.1*.sql \
  schema-v2.8*.sql schema-v2.9-portal*.sql schema-v2.10*.sql schema-v2.11*.sql schema-v2.12*.sql schema-v2.13*.sql schema-v2.14*.sql \
  schema-v2.15*.sql schema-v2.16*.sql schema-v2.17*.sql; do
  run --single-transaction -f "$f" >/dev/null 2>&1 || echo "full-db-ci: base file not applied here: $f"
done
# This copy uses 0077's prayer table, not the older one of schema v2.7.
run -c 'DROP TABLE IF EXISTS prayer_requests CASCADE' >/dev/null 2>&1
skipped=()
for f in migrations-auto/*.sql; do
  run --single-transaction -f "$f" >/dev/null 2>&1 || skipped+=("$(basename "$f")")
done
echo "full-db-ci: $(psql -Atc "select count(*) from pg_tables where schemaname='public'") tables; ${#skipped[@]} migrations need the hosted service: ${skipped[*]:-none}"
if [ "${#skipped[@]}" -gt "$MAY_SKIP" ]; then echo "::error::a migration that used to apply no longer does (more than $MAY_SKIP skipped)"; exit 1; fi
for smoke in "$@"; do
  psql -v ON_ERROR_STOP=1 -f "../../$smoke" 2>&1 | tee /tmp/full-db-smoke.txt
  grep -q 'SMOKE: PASS' /tmp/full-db-smoke.txt
done
