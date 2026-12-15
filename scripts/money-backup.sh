#!/usr/bin/env bash
# money-backup.sh -- one full backup of the live database before any Money import
# is applied (DR-1868). Run ON THE NAS (ssh from the phone, or the one-line ssh
# from a desktop). It READS the database and WRITES exactly one new file; it
# changes no table, deletes nothing, and prints NO financial value.
#
#   * the database password is read on the NAS from its own .env by sudo and is
#     never printed, never asked for in chat, never written anywhere
#   * the dump goes to a private folder on the NAS (700) and is never uploaded
#   * the last lines are a RESULT SUMMARY: path, size, sha256, archive entries,
#     row counts, and which Phase 1.4 columns exist. Counts and names only, so
#     that block is safe to paste back into the chat
#
# A restore rehearsal into a scratch database is the stronger proof and is a
# separate step that needs approval. This script proves the archive is readable
# and complete; it does not restore anything.
#
#   MONEY_BACKUP_DIR   where the dump goes (default /volume1/docker/supabase/backups)
set -u
set -o pipefail
ENV_FILE="/volume1/docker/supabase/.env"
OUT_DIR="${MONEY_BACKUP_DIR:-/volume1/docker/supabase/backups}"
CONTAINER="supabase-db"
D=$(command -v docker 2>/dev/null || true)
[ -n "$D" ] || for c in /usr/local/bin/docker /usr/bin/docker; do [ -x "$c" ] && D="$c" && break; done
[ -n "$D" ] || { echo "money-backup: docker not found"; exit 4; }

PW=$(sudo sed -n 's/^POSTGRES_PASSWORD=//p' "$ENV_FILE" | tr -d '[:space:]')
[ -n "$PW" ] || { echo "money-backup: could not read the database password (sudo refused, or the .env path differs)"; exit 3; }

sudo mkdir -p "$OUT_DIR" && sudo chmod 700 "$OUT_DIR" || { echo "money-backup: cannot create $OUT_DIR"; exit 5; }
STAMP=$(date +%Y%m%d-%H%M%S)
FILE="$OUT_DIR/poe-fos-before-money-import-$STAMP.dump"
[ ! -e "$FILE" ] || { echo "money-backup: $FILE already exists, refusing to overwrite"; exit 6; }

PSQL() { sudo "$D" exec -i -e PGPASSWORD="$PW" "$CONTAINER" psql -h 127.0.0.1 -U supabase_admin -d postgres -At -F '|' -v ON_ERROR_STOP=1 "$@"; }

echo "money-backup: dumping (custom format, compressed) ..."
if ! sudo "$D" exec -e PGPASSWORD="$PW" "$CONTAINER" pg_dump -h 127.0.0.1 -U supabase_admin -d postgres -Fc -Z 6 | sudo tee "$FILE" >/dev/null; then
  echo "money-backup: the dump FAILED; removing the partial file this run created"
  sudo rm -f -- "$FILE"
  unset PW
  exit 7
fi
sudo chmod 600 "$FILE"
SIZE=$(sudo stat -c %s "$FILE" 2>/dev/null || echo 0)
[ "$SIZE" -gt 10000 ] || { echo "money-backup: the file is suspiciously small ($SIZE bytes); keep it, do not rely on it"; unset PW; exit 8; }
SUM=$(sudo sha256sum "$FILE" | cut -d' ' -f1)

TOC=$(sudo cat "$FILE" | sudo "$D" exec -i "$CONTAINER" pg_restore --list 2>/dev/null)
ENTRIES=$(printf '%s\n' "$TOC" | grep -c '^[0-9]')
have() { printf '%s\n' "$TOC" | grep -q "TABLE DATA public $1 " && echo "yes" || echo "MISSING"; }

echo
echo "================ RESULT SUMMARY (counts and names only; safe to paste) ================"
echo "file:            $FILE"
echo "size_bytes:      $SIZE"
echo "sha256:          $SUM"
echo "archive_entries: $ENTRIES"
for t in transactions accounts debts rentals entities family_snapshots obligations recurring_obligations inflows; do
  printf 'data_in_archive: %-22s %s\n' "$t" "$(have "$t")"
done
echo "live_row_counts (now, for comparison after any later step):"
PSQL -c "select 'live_rows:' || relname || '=' || n_live_tup from pg_stat_user_tables where schemaname='public' and relname in ('transactions','accounts','debts','rentals','entities','family_snapshots','obligations') order by relname;"
PSQL -c "select 'exact_rows:transactions=' || count(*) from public.transactions;"
echo "phase_1_4_columns_present_on_transactions:"
PSQL -c "select 'column:' || column_name from information_schema.columns where table_schema='public' and table_name='transactions' and column_name in ('outstanding','cleared_on','pending','source','doc_id','reimburses_id','linked_obligation_id','linked_debt_id') order by 1;"
echo "======================================================================================="
echo "money-backup: done. Nothing was changed in the database. Keep the file on the NAS."
unset PW
exit 0
