# DR-2083: The Monday scan feeds the Research Day and asks nothing of the Governor

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** C class (timer-driven), carried the DR-0225 way: built with its brakes proven in CI, started by record (DR-0247)
**Type:** build
**Area:** `infra/nas-loops/research-day-scan.py`, `research-day-scan-install.sh`, `test_research_day_scan.py`, `infra/nas-loops/services.json`, `.github/workflows/loops-health.yml`, `app/src/lib/research-intake.js` (scanOf, scanStatus), `app/src/components/Discussions.jsx`
**Sent in by:** Darrell, 2026-12-19, the Research Day Intake (research item `5f630274`), and the same hour: *"the breaks better not make more work for me.... only governance not fake issuse"* and *"iterative workflows that prove the path..."*
**Reserved:** `refs/heads/reserve/dr-2083` on origin.
**Pairs with:** DR-0143, DR-0247, DR-0248, DR-0277, DR-0080, DR-1360, DR-2070, DR-2082

## Context

DR-0143 named a weekly Research Day and left its timer disabled. Five months later the last pass on file was REV-0214 (2026-07-29). The cadence read overdue the whole time, which was honest, and nothing looked.

The intake asked for a Monday scanner on the NAS with a first pass by our own model, appending candidates to `research-intake.js`, with a kill switch and activation by hand in Admin → Actions.

## Decision

1. **A rider, not a new clock.** `research-day-scan` rides the services-sync clock that is already armed (DR-0277). On every cycle but one a week it reads one small file, writes its ledger and exits. On Monday from 12:00 UTC it makes one pass.
2. **Plain rule first, model second (DR-0080).** GitHub's public search by topic, made in the last 30 days, most stars first. GitHub has no trending API; this is the nearest thing that can be measured and repeated. A plain rule drops archived repos, forks, licences outside a short list, low stars, stale pushes, anything the house already holds in either register, and anything the house already declined by record (n8n). Then our own Ollama is asked one word about each survivor: RELEVANT or SKIP.
3. **It writes one row, and the app reads it.** One `agent_inbox` row tagged `research-day-scan`, patched in place. `scanOf` in `research-intake.js` reads it and Ari's record on Discussions shows it. This is how candidates reach `research-intake.js` without a loop editing source: the module is still the one source, and it reads live data (DR-0121).
4. **Every candidate is a watch item.** Found by a search and read by nobody. It enters the house only through the intake (DR-2082).
5. **It never** writes to the repo, opens a pull request, files an issue or a concern, rings a bell, sends a token to GitHub, or installs or runs what it finds. Tests hold each of these against the source.
6. **The brakes are a budget and a lock, and they ask nothing of a person.**
   - Budget: 240 seconds for the whole pass; 4 GitHub requests; 24 model questions of 6 tokens; 12 rows kept; 2 passes a week, counted before the work so a failing pass cannot fire every cycle.
   - Lock: a lock directory. A second fire skips. A lock older than twice the wall is a dead run and is taken over.
   - There is no switch to turn on and none to turn off. It starts by record (`services.json`, enabled) and stops by record (`enabled: false` through the lane, or `hold` on the pull request).
7. **What is not a failure is not reported as one.** GitHub saying "slow down" stops the asking and keeps what was found. A model that is away or busy leaves the plain rule's rows standing, marked as not asked. Only a pass that could not write its row is red on the witness.

## Departures from what was asked, and why

- **No `KILL_SWITCH` and no activation by hand.** That is the law before DR-0247 and DR-0248. His own words the same hour were that the brakes must not make work for him.
- **No `ops_commands` trigger.** The clock already fires it. A queue row a person must add is a start by hand.
- **It does not edit `research-intake.js`.** A weekly loop that commits outside text into source is a road from the public internet into the repo. The row and the reader give the same result on the screen with no such road.
- **"Trending"** is search by recent stars, said plainly.

## Proof: proving the path (2026-12-19)

A real dry run from the house network, printing only:

- GitHub answered: 80 repos seen in 4 requests; 27 dropped for stars, 9 for licence.
- The right tower's Ollama listed the model and answered **0 of 24** questions. A direct question to it did not return in 100 seconds: live work held the GPU.
- So the first build would have spent its whole model budget every Monday for nothing. The pass now gives the first question 45 seconds, stops after two unanswered in a row, and says so in its notes. `test_PROVEN_TO_CATCH_a_busy_model_is_asked_twice_and_left_alone` holds it. This is DR-2070's rule, one probe and not a herd, met again on our own hardware.
- The dry run also left a lock behind when its output pipe closed. The takeover rule cleared it, which is the rule working.

## Opportunities and constraints

- **Constraint:** the topics return noise without the model (games, screen recorders). With the tower busy on Mondays the list will be rough. The topics and the star floor are the first things to tune after two real passes. `re-review: 2027-01-04`.
- **Constraint:** unauthenticated GitHub search allows about ten requests a minute; four a week is far inside it.
- **Constraint:** the row is visible to the sign-in that owns it, like the heartbeat.
- **Opportunity:** the scan sees the Research Day's inputs; it does not hold the Research Day. A pass still counts only when its REV record is filed (DR-0143).

## Verification

- `python3 -m unittest test_research_day_scan`: 29 checks, in `ci.yml`. Each brake has a test that fails when it is removed.
- `app/src/__tests__/research-intake.test.js`: the reader refuses a bad row and never shows a missing scan as fresh.
- **Not yet proven on the box.** It counts as working when a real cycle leaves `/volume1/PoeTech/research-day-scan/last-run.json` and the first Monday pass (2026-12-21) leaves its row. `loops-health.yml` reads that ledger. `re-review: 2026-12-22`.
