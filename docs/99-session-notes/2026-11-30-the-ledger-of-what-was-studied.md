# 2026-11-30: The ledger of what was studied, and where each one ended

The full account behind **DR-1708**. The record stays short; the classification lives here and in `research-to-lesson.json`.

Darrell, 2026-11-30: *"Our research lanes should always produce a lesson if and when checked... do we?!!!!!!"*

## Every lesson-bound artifact, by state

Classifying all 53: 42 are not lesson-bound (infrastructure 13, vendor 9, product 7, business 6, network 4, process 3; each with its one-line why). 11 are lesson-bound:

| artifact | state |
| --- | --- |
| Lee Jenkins, God's wealth plan (2026-06-02) | **no lesson → closed: L351** (DR-1728) |
| Priestley growth (2026-07-10) | lesson: `econ8-test-build-multiply` |
| legacy provisions law and history (2026-09-03) | lesson: `legacy1` to `legacy8` |
| Prophetic Voices research leads (2026-11-26) | lesson: `pv-price`, `pv-darby`, `pv-diop`, `pv-obenga`, `pv-williams` |
| `sources/denis-noble-misled-about-biology` | lesson: `wi-biology-walked-back-and-the-word-on-the-worlds` |
| `sources/darby-sermons` | **hold**: PR #2958, Darrell's two answers; `re-review: 2026-12-07` |
| leaders' lessons inventory (2026-11-26) | **hold**: 81 of 92 ABOUT-only or PARTIAL, queued; work in progress #2938; `re-review: 2026-12-07` |
| Jamie Winship, part C of the 2026-06-03 review | **hold**: teachable, no lesson yet; one lesson per PR (DR-1468), next in the queue; `re-review: 2026-12-07` |
| the Freedom Yeshua recording (2026-10-07) | not-a-lesson: another speaker's claims, by its own review |
| `sources/tvtyme-options-aqgxzvsjwwg` | not-a-lesson: a self-hosting vendor pitch (DR-1172) |
| `sources/build-your-real-estate-development-team-6gvmsb3plmy` | not-a-lesson: it became the Team card surface (DR-1175, DR-1204) |


## The builder queue

Measured from the NAS's own rows (census `inbox-lessons-waiting.yml` run 46527083561, 2026-11-30 22:26 UTC): 40 lesson rows waiting, every one build-failed (gates 24, transient 7, crashed 5, rate-limited 3, other 1). 15 came by the research road, the 2026-11-24 eight among them, and 0 of the 15 became a lesson. They are the ledger's `builderQueue`, each held to 2026-12-03 while the builder is fixed in its own session (PR #2974). The state is read from the database (DR-1360); no tailnet is involved.
