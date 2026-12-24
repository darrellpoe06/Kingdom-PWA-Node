#!/usr/bin/env bash
# workflow-gaps.sh -- look for work that has waited too long, and keep it on one
# rolling issue (DR-2326). Run by .github/workflows/workflow-gaps.yml in the house.
# Names, counts and dates only, never a word anyone wrote. A read that fails fails
# the run: it is not the same as no gaps.
set -uo pipefail
if ! printf '%s' "SELECT public.find_workflow_gaps(); SELECT public.workflow_gaps_receipt()::text;" | bash scripts/live-sql.sh '|' > /tmp/gaps.txt; then
  echo "::error::the live database could not be read; that is not the same as no gaps"
  exit 1
fi
tail -n 1 /tmp/gaps.txt > /tmp/gaps.json
jq -e '.gaps' /tmp/gaps.json > /dev/null || { echo "::error::no answer that can be read"; exit 1; }
{
  echo "Looked $(date -u +%FT%TZ). Names, counts and dates only (DR-2326)."
  echo
  jq -r 'if (.gaps|length)==0 then "Nothing has waited too long." else (.gaps[]|"- **\(.key)** \(.says): \(.waiting), oldest \(.oldest), open since \(.open_since)") end' /tmp/gaps.json
} | tee /tmp/body.md >> "${GITHUB_STEP_SUMMARY:-/dev/stdout}"
n=$(gh issue list --repo "$GITHUB_REPOSITORY" --state open --label workflow-gap --json number --jq '.[0].number // empty')
if jq -e '(.gaps|length)>0' /tmp/gaps.json > /dev/null; then
  gh label create workflow-gap --repo "$GITHUB_REPOSITORY" --color B60205 --description "Work that has waited too long (DR-2326)" 2>/dev/null || true
  if [ -n "$n" ]; then
    gh issue edit "$n" --repo "$GITHUB_REPOSITORY" --body-file /tmp/body.md
  else
    gh issue create --repo "$GITHUB_REPOSITORY" --title "Workflow gaps: work waiting too long (rolling, DR-2326)" --label workflow-gap --body-file /tmp/body.md
  fi
elif [ -n "$n" ]; then
  gh issue close "$n" --repo "$GITHUB_REPOSITORY" --comment "Nothing has waited too long."
fi
