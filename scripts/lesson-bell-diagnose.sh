#!/usr/bin/env bash
# =============================================================================
# lesson-bell-diagnose.sh -- the bell's diagnose step, moved out of the YAML
# (DR-1859; the workflow line budget only goes down, DR-1342). Read-only.
# =============================================================================
# Run by lesson-inbox-bell.yml on a workflow_dispatch with diagnose=true, and
# only when the tailnet joined: it prints the live database's extensions, the
# migration 0243 trigger that rings the bell, and the NAS lesson builder's
# state and last bell lines. It needs NAS_SSH_KEY and the tailnet; it changes
# nothing. Never a body.
# =============================================================================
set -uo pipefail
echo "== extensions on the live database =="
printf '%s' "SELECT extname, extversion FROM pg_extension ORDER BY 1;" | bash scripts/live-sql.sh '|' || true
echo "== the 0243 ring =="
printf '%s' "SELECT tgname, tgenabled FROM pg_trigger WHERE tgname = 'agent_inbox_lesson_notify';" | bash scripts/live-sql.sh '|' || true
echo "== the NAS lesson builder =="
K=$(mktemp); printf '%s\n' "$NAS_SSH_KEY" > "$K"; chmod 600 "$K"
ssh -i "$K" -o StrictHostKeyChecking=accept-new -o ConnectTimeout=20 -o BatchMode=yes -o LogLevel=ERROR dpoe@poetech.tail5a2f35.ts.net \
  'systemctl is-active poetech-lesson-builder; cat /volume1/PoeTech/lesson-builder/.code.sha 2>/dev/null; echo; grep -o "\"state\": *\"[^\"]*\"" /volume1/PoeTech/lesson-builder/status.json 2>/dev/null; python3 -c "import json; d=json.load(open(\"/volume1/PoeTech/lesson-builder/bell.json\")); print({k: d.get(k) for k in (\"at\", \"ok\", \"code\", \"rows\", \"rings_today\")}, len(d.get(\"rung\", [])), \"keys rung\")" 2>/dev/null; journalctl -u poetech-lesson-builder --since -2h --no-pager 2>/dev/null | grep lesson-bell | tail -5' || true
rm -f "$K"
