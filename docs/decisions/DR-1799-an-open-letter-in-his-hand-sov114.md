# DR-1799 — An open letter in his hand: sov114 from one word over a system design newsletter

**Date:** 2026-12-08 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 114; the lesson lane; the sovereign key minter
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, DECISION-RECORDS
**Considered, not built:** `1a24625d17277cf9` (encryption and the post-quantum move, week 113), `1a1f0900a5a908e1` (people and agents in one project, week 111) and `1a236dd234c4583b` (knowing a helper is good, week 112). Siblings in flight, named only to say this lesson teaches none of their angles.
**Reserved:** `refs/heads/reserve/dr-1799` and `refs/heads/reserve/sov114` on origin (empty-value lease), before a word was written.

## Context

A weekly system design newsletter (issue EP235, dated 2026-12-05, five pieces), forwarded by Darrell with **one word**: *Lessons*. Gmail thread `1a24717b56e23709`. Built 2026-12-08. Sponsors, links and footer removed before the lane. One teaching, one lesson (DR-0610): retrieval is week 22 (DR-0449), memory between sessions week 20 (DR-0436), escalation to a person weeks 56 and 111, boundaries week 103, sign-in identity week 50, the porter week 93; each is NAMED, none re-taught. Nothing on main teaches who chooses how a token is checked; that is this week. Number: main's top was 103, weeks 104 to 112 are open PRs, 113 is held by the encryption sibling, so 114.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| Cookie, session and signed token work as taught; a JWT header names its algorithm; `none` and key confusion fool a verifier that obeys it | ESTABLISHED (DR-0100) | stated plainly; long-known classes |
| Fixed, versioned algorithms (PASETO) reduce configuration mistakes and confusion attacks | REPORTED (the newsletter) | taught as its view |
| `verify_jwt` in `infra/nas-supabase/mint_keys.py` never reads the header; HMAC-SHA256 fixed by the verifier | MEASURED | read; pinned by the lesson test |
| Two new selftest checks (alg `none`; an HS512 token signed with the right secret) are refused; selftest 14/14 | MEASURED, ADDED | `python3 mint_keys.py --selftest` |
| A header-obeying copy of `verify_jwt` fails both new checks (12/14) | PROVEN-TO-CATCH | scratch copy, not committed |
| `checkout.js` and `cf-roads-worker/edge.js` verify nothing locally; both call `/auth/v1/user` | MEASURED | grep; pinned |
| Home sign-in tokens expire in one hour | MEASURED | `GOTRUE_JWT_EXP: 3600`, `infra/nas-supabase/docker-compose.yml` |
| How GoTrue and PostgREST treat the `alg` header inside their own code | NOT VERIFIED | not our code; not read |

Ladder: adult 2,191 prose words; shares 0.555 / 0.628 / 0.614 / 0.657; FK 1.12 < 4.30 < 5.39 < 8.65; worst overlap 0.097. 17 anchor references.

## Impact

Word first on Nehemiah 6:5 (the open letter, no seal) and Daniel 6:8 (a writing signed that it be not changed), neither cited anywhere in the app before, quoted before any word about software in every teaching place. Nehemiah 6:2-3 is the checker that will not come down to the sender's ground, 6:8 the refusal, Proverbs 14:15 the verifier that believes every header, Deuteronomy 25:13 and 25:15 one weight, Proverbs 21:31 the bright line, John 10:9 the one Door. Daniel is taught with its caution: that law was fixed as a snare, so a fixed rule is only as good as what it fixes. Jesus is confessed as the Lamb of Yahweh and the Eternal Son.

## Decision

1. The lesson lands as week 114. Weeks 104 to 111 landed while this was open, so the hold is now `HELD_IN_FLIGHT = [112, 113]`; contiguity is red on this branch until those land, by design (DR-1791's pattern). Delete each entry in the merge that brings its week in. Course-band baseline 404 to 405 (total 570). `sovereign-ai-class.js` budget 18518 to 18699, measured; week 114 is under DR-1830's class-file ceiling of 118, so it stays in the class file.
2. **ADDED, not only taught.** `mint_keys.py --selftest` gains the two checks above; README and the `ci.yml` comment say 14 checks.
3. **KEPT, with a why.** The stack keeps JWT: GoTrue issues it, and a PASETO move is not ours to make. Our own checker already fixes the algorithm, and the two doors defer to the issuer. `re-review: 2027-01-15`: read how GoTrue and PostgREST pin `alg`.

## Verification

`app/src/__tests__/sovereign-ai-sov114-verses.test.js`, 30 cases: the shared Living Lesson gate all empty; anchor exact both ways; spine never an earlier anchor; the Word before the machinery in every teaching place; `none`, versions, the key, the lifetime, the Daniel caution and the newsletter's claim in every place; the bright line and the Lamb of Yahweh; no DR, link or sponsor; sibling angles absent; house pins on `mint_keys.py`, the two doors and the token lifetime. PROVEN-TO-CATCH: an altered verse word, a bare-quoted newsletter line, the generic name in our voice and a capitalized adversary. Suites in the commit body.
