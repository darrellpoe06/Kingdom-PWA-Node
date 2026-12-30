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
# IS IT REALLY WAITING? (DR-2343) A note nobody marked is counted as waiting after it was built:
# 92 of 115 lessons were, on 2026-12-24. Each waiting id is looked for in what main holds. Ids only.
if printf '%s' "SELECT key || '|' || id FROM public.waiting_lines();" | bash scripts/live-sql.sh '|' > /tmp/ids.txt; then
  while IFS='|' read -r key id; do
    [[ "$id" =~ ^[0-9a-f]{8}- ]] || continue
    f=$(grep -rlE "\b${id%%-*}\b" docs/decisions app/src/lib/living-lessons app/src/lib/sovereign-ai-lessons 2>/dev/null | grep -v INDEX.md | head -1)
    [ -n "$f" ] && echo "$key|$id|$(basename "$f" | cut -c1-70)"
  done < /tmp/ids.txt > /tmp/named.txt
  if [ -s /tmp/named.txt ]; then
    { echo; echo "Counted as waiting, and already named by a record or a lesson (look before counting them):"; cut -d'|' -f1 /tmp/named.txt | sort | uniq -c | awk '{print "- "$2": "$1}'; echo; awk -F'|' '{print "  - "$1" "substr($2,1,8)" -> "$3}' /tmp/named.txt | head -40; } >> /tmp/body.md
  fi
else
  echo "The check of what is already built could not run, so these counts may be high." >> /tmp/body.md
fi
# The house has no gh (DR-1916): the same requests, spoken directly.
api() { curl -fsS -m 30 -H "Authorization: Bearer $GH_TOKEN" -H "Accept: application/vnd.github+json" "https://api.github.com/repos/$GITHUB_REPOSITORY/$1" "${@:2}"; }
say() { jq -n --rawfile body /tmp/body.md --arg title "Workflow gaps: work waiting too long (rolling, DR-2326)" "$1"; }
n=$(api 'issues?state=open&labels=workflow-gap&per_page=1' | jq -r '.[0].number // empty') || { echo "::error::the record of gaps could not be read"; exit 1; }
if jq -e '(.gaps|length)>0' /tmp/gaps.json > /dev/null; then
  if [ -n "$n" ]; then
    say '{body: $body}' | api "issues/$n" -X PATCH -d @- > /dev/null || { echo "::error::the gaps were found and could not be written"; exit 1; }
  else
    say '{title: $title, body: $body, labels: ["workflow-gap"]}' | api issues -X POST -d @- > /dev/null || { echo "::error::the gaps were found and could not be written"; exit 1; }
  fi
elif [ -n "$n" ]; then
  api "issues/$n" -X PATCH -d '{"state":"closed"}' > /dev/null
fi
