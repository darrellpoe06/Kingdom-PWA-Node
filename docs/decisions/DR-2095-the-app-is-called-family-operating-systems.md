# DR-2095: The app is called Family Operating Systems

**Date:** 2026-12-19
**Status:** Superseded by DR-2178 (PoeTech is the name; this phrase describes the tool)
**Tier:** B (front-door identity: the name every reader sees)
**Type:** change
**Area:** visible text across `app/src` (components, lessons, help, store), `app/index.html`, `app/public/manifest.webmanifest`, the door manifests, `app/public/watchdog.js`, the tests that pin that text, and the generated `help-freshness.json`, `learn-integrity-baseline.json` and lesson-title audit
**Sent in by:** Darrell, 2026-12-19, with a screenshot of the header that already read Family Operating Systems: don't say the old name anymore, anywhere.
**Reserved:** `refs/heads/reserve/dr-2095` on origin.
**Pairs with:** DR-0065 (the app is the primary artifact), DR-0076, DR-0111, DR-0607 (the purpose statement, quoted word for word and so left as recorded), #3291 (the notification and the service worker's door label, already renamed there)

## Context

The family door's header said Family Operating Systems, but 638 places a reader can see still said the old name: page titles, the home-screen name, the About page, the store, help, course and lesson text, and the paid tier, which was called by the old name with a plus. Darrell's word was plain: the old name is not said anywhere.

## What was measured

- A Babel pass over `app/src` changed text only inside string literals, template text and JSX text, never comments, identifiers, keys, imports, paths or console calls: 638 occurrences in 204 files, with 55 test files re-pinned to the new words.
- After the change the same pass finds no visible old name left under `app/src` except the kept text below.
- Three sentences that came out saying the name twice (Family Operating Systems is a Family Operating System) were reworded by hand.

## Impact

Left unresolved, every family member keeps meeting a name Darrell has put away, on the home screen, in the store and inside lessons, and the app speaks with two names at the front door. The call obligates every new surface, lesson and train to say Family Operating Systems (the lesson train block now carries the rule), and leaves the legal and entity text as it is until the company's registered name is decided. Lesson text grew by a few words where the longer name replaced the short one; one data-systems lesson (dsi4) crossed the full-lesson floor because of it.

## Decision

1. Every visible use says **Family Operating Systems**. Under the home-screen icon, where the full name does not fit, it reads **Family OS** (manifest `short_name`, `apple-mobile-web-app-title`).
2. The $39 tier is named **Plus**, and "Everything in Plus" reads the same way up the ladder. Its key (`poetech-plus`), its stored rows and Stripe products are unchanged; checkout rows made before this keep the old label as history.
3. Kept on purpose, because they are records or legal names, not the app's voice: the legal entity's registered name and its contract, trademark and IP-register text; business-entity records naming the company; the purpose statement and the course quote that must match DR-0607 word for word; Darrell's own quoted words; external stream and certificate names; User-Agent strings sent to outside services; the AI usage ledger and other history records; internal ids, storage keys, paths, the domain, and code comments.

## Verification

- Every touched test file passes (212 brand-pinned files, then the 982 files `scripts/tests-touching.mjs` selected, run in halves and one at a time where a worker ran out of memory); the one failure, `sovereign-ai-sov94-verses.test.js`, counts git history and fails the same way in any shallow clone.
- eslint on the changed source: clean. format-guard: OK. monolith-budget-guard: OK, 5173 lines, the shell did not grow.
- `scripts/lesson-title-answers-audit.mjs --check`: OK (987 lessons).

## Re-review

- re-review: 2027-01-19 — the kept legal and entity text waits on Darrell's word on whether the company's registered name changes too.
