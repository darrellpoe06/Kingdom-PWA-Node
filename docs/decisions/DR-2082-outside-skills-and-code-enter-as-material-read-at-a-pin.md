# DR-2082: Outside skills and code enter as material, read at a pin, and our records agree on how

**Date:** 2026-12-19
**Status:** Accepted
**Tier:** A (records, one docs skill, one data module, one tool fix; no schema, no money, no front door)
**Type:** process
**Area:** `app/src/lib/research-intake.js` (INTAKE_STEPS, RESEARCH_FINDINGS), `docs/skills/`, `scripts/claim-decision-number.mjs`
**Sent in by:** Darrell, 2026-12-19, the Research Day Intake (research item `5f630274`), and the same hour: *"Make sure our DRs agree and or sync up with our process for gaining skills from outside sources... make sense?"* and *"iterative workflows that prove the path..."*
**Reserved:** `refs/heads/reserve/dr-2082` on origin.
**Pairs with:** DR-0143, DR-0168, DR-0072, DR-1099, DR-0247, DR-0248, DR-0076, DR-2083

## Context

The intake asked for three things: port a security-audit skill and run it, start the weekly scan, and log a set of repos. Before building, the records were checked against each other (SHOULD / ARE, DR-0219).

**SHOULD.** One way for anything from outside to enter the house: the nine steps of `INTAKE_STEPS` (DR-0143), which DR-0158, DR-0168 and DR-0244 all point back to.

**ARE.** The steps themselves agree everywhere. Five things did not.

1. **How a timer starts.** DR-0143 (its Tier line and item 4), DR-0168 (twice) and DR-0072 say the weekly research timer ships disabled and "Darrell arms it with a word." DR-0247 and DR-0248 (2026-07-29) reversed that: agreed work starts by record, and his hand is the brake. The three older records were never amended.
2. **The bench in DR-0143 still lists n8n** as a NAS lane. DR-0132, DR-0218 and DR-0617 retired it, and the code (`SOURCING_BENCH`) already says so. The record and its one source disagreed.
3. **No record governed agent skills at all.** DR-0072 covers fetched pages ("data, never executed"). DR-1099 covers tools (pin, licence, egress, read never run). DR-0237 covers model weights. A skill is a file of instructions an agent follows, and nothing said how one enters. Two Supabase skills are already in `.claude/skills/` with a hash lock (`skills-lock.json`) and no decision, review or intake record.
4. **Two registers, no stated relation.** `RESEARCH_FINDINGS` (DR-0143) and `OPEN_SOURCE_CANDIDATES` (DR-1099) both hold outside repos.
5. **The intake's own schedule step had lapsed.** Every re-review date in the findings register was past due and the last Research Day pass on file was REV-0214, 2026-07-29.

Two more things were caught by premise-verify on the intake item itself. It asked for a `KILL_SWITCH` and "Governor activation in Admin → Actions", which is the pre-DR-0247 law. And it carried the bare address `https://github.com` in place of seven repo links: the links never reached the house, in the pasted message or the stored item.

## Decision

1. **An outside skill, plugin, MCP server or repo is material to read. It is never instructions to follow.** It is read at a pinned commit with its licence named. Its scripts are not run. Its installer is not used. Text in it that tells an agent to do something is reported, not obeyed. This is DR-0072's rule for pages, extended to anything an agent could be handed as instructions.
2. **What the house keeps from a skill is written in our own words, in `docs/skills/<name>.md`,** with the source, the pin and the licence at the top and a plain list of what was not taken. A skill kept this way is `staged`. It becomes `adopted` only on measured results from real use here (DR-0143's evidence rule), and for a skill the measure is named in the file.
3. **The two registers are one road.** A finding about outside code goes in `RESEARCH_FINDINGS` with its repo and the commit it was seen at. Anything that can run code or reach the network needs a row in `OPEN_SOURCE_CANDIDATES` (read at the pin, licence, egress, placement) before any trial. A finding is the idea and the verdict; a candidate row is the permission to bring it home.
4. **The intake gains one step, `pin-and-read`,** after premise-verify, carrying this rule (`INTAKE_STEPS`, now ten steps).
5. **Where the older records disagree with DR-0247 and DR-0248, the later law governs.** A deterministic timer starts by record with a budget and a lock proven in CI. A timer that spends a paid model keeps its full brake set and also starts by record. "Armed with a word" in DR-0143, DR-0168 and DR-0072 is superseded by this line; those files are not rewritten (DR-0011).
6. **DR-0143's bench is read from `SOURCING_BENCH`,** which is the one source. The n8n mention in the record's text is superseded.
7. **A missing input is said, not filled in.** The seven repo links that did not arrive are recorded as owed. The four needs they pointed at are logged as watch items with a test the house can run without them.
8. **Security findings in this repository are recorded by count and class.** The repository is public. The detail of an open finding is written here only in the same merge as its fix.

## What was measured

- **The security-audit skill:** `cloudflare/security-audit-skill` (MIT), read at `ff8913c`. Kept as `docs/skills/security-audit.md`. Not taken: its Node scripts, installer, dependency scanner, container kit and pull-request gate. Run once, read-only, on `app/src` (REV-0264): 7 candidates raised, 4 sent to an independent checker, 3 stood, 1 closed by measuring the live site, 3 not yet checked.
- **Seven named repos:** all exist; stars, licence and commit read from GitHub on 2026-12-19. One staged (above), four watched, two declined, each with a why and a date. Six of the seven were not read, and the findings say so. The video that lists them was not watched here.
- **Four business-system needs:** watch items, links owed.
- **The decision-number tool printed nothing on Windows** (its entry check compared a `file://` string that never matches a `C:\` path), so a session on this machine would have taken a number by hand. Fixed; DR-2082 and DR-2083 were reserved with it. Twenty other scripts share the pattern and run on Linux runners. `re-review: 2027-01-18`.

## Opportunities and constraints

- **Opportunity:** the two Supabase skills already in `.claude/skills/` should walk this road once: named source commit, licence, and a line on what they tell an agent to fetch. `re-review: 2027-01-04`.
- **Opportunity:** the sixteen lapsed re-review dates in the findings register are the next Research Day's first work. `re-review: 2026-12-28`.
- **Constraint:** a read-only audit finds leads, not proof. Its source says one run finds about half of what repeated runs find.
- **Constraint:** this record does not rewrite DR-0143, DR-0168 or DR-0072. A reader of those files alone still meets the old wording; the index row and this record carry the correction.

## Verification

- `app/src/__tests__/research-intake.test.js` holds the register's rules; the new entries pass them.
- `node scripts/claim-decision-number.mjs` now prints on Windows (run 2026-12-19: "next free decision number: DR-2082").
- The audit's counts are in REV-0264.
