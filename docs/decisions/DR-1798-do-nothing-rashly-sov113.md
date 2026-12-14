# DR-1798 — Do nothing rashly: sov113 from one word over a newsletter on the encryption panic

**Date:** 2026-12-08 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 113; the lesson lane
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, PERPETUAL-IMPROVEMENT, DECISION-RECORDS
**Considered, not built:** `1a236dd94df3bdd0` and `1a24717b56e23709` — a news digest and a system design newsletter building in parallel in their own sessions. Named only to say the digest leaves this lab finding to this week, and the system design forward keeps its own angle.
**Reserved:** `refs/heads/reserve/dr-1798` and `refs/heads/reserve/sov113` on origin (empty-value leases), before a word was written.

## Context

A daily business newsletter, issue dated 2026-12-04, lead story the week's encryption scare, forwarded by Darrell into the lesson lane with **one word** above it: *Lesson*. Gmail thread `1a24625d17277cf9`. Built 2026-12-08. Sponsor blocks, links, bylines and footer removed before it reached the lane. A technical forward, so Sovereign A.I. by INTAKE-AND-FIT (`scripts/sov113-fill.mjs`). `lesson-already-built.mjs --thread` found nothing. One teaching, one lesson (DR-0610): sov102 (DR-1739) already teaches the fixed heart before a reported flaw, the finder praising its own find, and two witnesses, on Psalms 112:7, Proverbs 14:15, 18:17, 22:3 and Deuteronomy 19:15. This week teaches what it did not: rumor, report and measured fact sorted apart in one week; the seller in the crowd; strategic, not tactical; and a house measuring and moving its own keys early. The newsletter's chip-maker hearing (taught in ll310, ll319, ll321) and its snack-maker purchase are left out. **The number:** weeks 104 to 112 are held on origin by open lanes; this build took 113, as the open week-111 lane took 111, and `HELD_IN_FLIGHT` names the gap.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| Shor (1994) breaks RSA and elliptic-curve math on a large enough quantum computer; NIST post-quantum standards 2024; harvest now, read later; AES-256 not broken by Shor | ESTABLISHED (DR-0100) | stated plainly |
| The RSA-2048 rumor; the lab's paper (theoretical post-quantum flaw, no immediate threat); the agency's call to move faster; the vendor CEO's posts and a 13% record; sources saying RSA-2048 stands; the expert's strategic-not-tactical words; bitcoin and quantum-stock moves | REPORTED (one forwarded newsletter; trust but verify) | taught as reported in every place; no figure stated as measured |
| The lab named is the maker of the model that helped write the lesson | DISCLOSED | said in the lesson and the three older bands |
| Store signing key RSA-2048, 25-year certificate | MEASURED | `app/src/lib/store-signing.js:43`, validity line |
| Direct messages: ECDH P-256 key agreement, AES-256-GCM | MEASURED | `app/src/lib/dm-encryption.js:60-61` |
| Passkeys: ES256 (-7), RS256 (-257) | MEASURED | `app/src/lib/webauthn.js:43-44` |
| No post-quantum algorithm named in app source; site deploys to Cloudflare Pages | MEASURED | grep of `app/src`; `deploy-cloudflare-pages.yml` |
| Whether a visitor's connection is post-quantum today; the house's plan and date to move the three keys | NOT VERIFIED | not measured from here; `re-review: 2027-01-15` |

Ladder, first dry run: child 0.50 and teen 0.597 under their floors, teen grade 6.03. A plain-sentence game (child) and a five-step headline check (teen) were added by hand (DR-1306). Landed: adult 2,268 prose words; shares 0.523 / 0.610 / 0.619 / 0.791; FK 1.52 < 4.42 < 5.70 < 8.82; worst overlap 0.100. 19 anchor references.

## Impact

Word first on Acts 19:36 (be quiet, do nothing rashly) and Nehemiah 6:8 (no such things done as thou sayest), quoted before any word about encryption in every teaching place. Acts 19:25 is the seller's interest, Acts 19:32 the crowd that knew not why, Nehemiah 6:6 a report with a named witness, Nehemiah 6:9 the panic meant to stop the work, Acts 17:11 checking the source, Proverbs 19:2 haste, Genesis 41:35-36 storing ahead, Luke 12:39 the unknown hour (harvest now, read later), and Psalms 127:1 the watchman and the bright line. Jesus is confessed as the Lamb of Yahweh and the Eternal Son. The household gets four habits: sort the claim, weigh the interest, measure your own locks, move early and steadily.

## Decision

1. The lesson lands as week 113, after main's week 103 with 104 to 112 held. Course-band baseline allFour 393 to 394 (total 559, adultOnly 0). `sovereign-ai-class.js` ceiling 17045 to 17230, measured with `wc -l`.
2. **FOUND, NOT CHANGED.** All three of the house's public-key uses are classical; the direct messages are the harvest-now case (an elliptic-curve-agreed key over stored ciphertext), and the store key's 25-year life outruns every reported timeline. No code changes here: a cryptography change is its own decision record, with an inventory, a hybrid plan and its own tests. `re-review: 2027-01-15`: open that record or write why not.
3. Whether the site's TLS is post-quantum is the host's setting and is measured from a runner, never assumed from the vendor's reported 73%. `re-review: 2027-01-15`.

## Verification

`app/src/__tests__/sovereign-ai-sov113-verses.test.js`, 31 cases: the shared Living Lesson gate empty; anchor exact both ways, spine verses not an earlier anchor, sov102's five verses left to sov102; Acts 19:36 before the machinery in every teaching place; rumor, report, fact and who gains in every place; 1994, 2024, AES, harvest now; strategic not tactical; the twelve verses everywhere; the bright line and the Lamb of Yahweh; no DR, link or sponsor; the newsletter's other stories absent; tiers, re-review and the model-maker disclosure; and the three keys, the post-quantum absence and the deploy host re-read from their files. PROVEN-TO-CATCH: `bits: 3072` planted in `store-signing.js` and `ML-KEM` planted in `dm-encryption.js` each turned a pin red, then reverted; an altered verse word, a bare-quoted CEO line, the generic name in our voice and a capitalized adversary are each caught. Suites in the commit body.
