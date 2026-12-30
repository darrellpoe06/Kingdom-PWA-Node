#!/usr/bin/env bash
# Practice people (DR-2502): the whole database from its real chain, then every kind of person walked through the real screens,
# then the same walk with the fix taken away, which must stop. Nobody here is real and nothing here reaches the live database.
set -euo pipefail
cd "$(dirname "$0")/../.."
bash scripts/full-db-ci.sh | tail -1
node scripts/silo-sweep.mjs # everybody tries every table of every space (DR-2506)
export PRACTICE_URI="${PRACTICE_URI:-postgres://postgres:postgres@localhost:5432/practice_people_ci}"
node scripts/e2e/practice-people.mjs app/dist
if node scripts/e2e/practice-people.mjs app/dist --only=new-tenant --break=let-in; then
  echo "::error::the walk passed with the fix taken away, so it proves nothing"
  exit 1
fi
echo "practice-people: proven to catch"
