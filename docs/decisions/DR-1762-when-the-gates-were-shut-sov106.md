# DR-1762 — When the gates were shut: sov106, proving a local A.I. app is really local

**Date:** 2026-12-01 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 106; the lesson lane
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, DECISION-RECORDS
**Thread:** `1a1c5c3097f15700` (The Neuron of 2026-11-10, forwarded with the word Lessons).
**Reserved:** `refs/heads/reserve/dr-1762` and `refs/heads/reserve/sov106` on origin before a word was written. Weeks 103 and 104 are held by open PRs #2987 and #2994, and `reserve/sov105` was taken by another session minutes earlier, so this week is 106 and lands after them: the contiguity gates (DR-0677) stay red on this branch until 103-105 merge, and this branch then merges main.

## Context

The forward is a news digest. One teaching, one lesson (DR-0610): the spine is the newsletter's skill of the day, how to prove that an A.I. app which claims to be local really is (first-use downloads and usage reports, found only by running the real work with the network off and recording every attempt to go out). It meets this house directly: a sovereign, self-hosted stack makes that claim. The lead story (a model that may recognize it is being tested) appears only where it serves: a test vouches only for what it saw. Its neighbors are named, not re-taught: **sov30** (DR-0682, Nehemiah 13:19 set a watch outside an agent), **sov92** (DR-1559, the machine that cheats its test), **ll338** (DR-1584, Not with Eyeservice). `lesson-already-built.mjs --thread` found nothing; no earlier record teaches proving a local claim. Left out: prices, speeds, demos, the kill switch, age estimation, the breach, the marketplace, the power plant, the tool listings, the budget-audit tip.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| The model's 43 percent and one-in-four figures; outside testers did not review the launch materials; the checker's 9 of 9 with 4 false alarms and 5 misses | REPORTED | one newsletter; every figure the maker's own; trust but verify |
| A model loaded by name downloads on first use unless stored; some libraries send usage reports; a test covers only the paths it ran | ESTABLISHED | stated plainly |
| `whisper-gpu` and `voice-studio` name their model in a setting, load it lazily on first request, build no weights into the image, and mount a models folder noted as keeping the downloaded weights; the voice header says nothing leaves the network | MEASURED | `infra/church-gpu-node/whisper-gpu/{Dockerfile,server.py}`, `infra/voice-studio/{Dockerfile,server.py}`, `infra/church-gpu-node/docker-compose.yml`; pinned by the week's test |
| Whether the tower's models folders are filled; whether either library reports usage; behavior with the network off | NOT VERIFIED | no network-off run made from this sandbox; `re-review: 2026-12-15` |

Bands written by hand (DR-1306). First dry run: child 0.46, youth 0.59, teen 0.58 of the adult prose; each short band gained a taught paragraph (why checking is care for what people hand us). Landed: adult 2,066 prose words; shares 0.515 / 0.615 / 0.610 / 0.687; FK 1.69 < 3.73 < 4.62 < 7.00; worst overlap 0.125. 17 anchor references, every one generator-filled from the corpus. The catalog file is spliced, not reformatted: a whole-file Prettier pass exposed old British spellings to `american-spelling.test.js` and was reverted.

## Impact

Word first on Nehemiah 13:19-20 (the gates shut; the merchants who lodged at the wall), with 13:21 as see, name, fix. 1 Kings 20:11 (the armor is not the battle), Ecclesiastes 10:20 (the bird of the air), Ephesians 6:6 and Deuteronomy 19:15 with Proverbs 14:15 (the watched test, the one witness), Psalms 127:1 and Luke 16:10 the bright line; then John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17. Course-band baseline 389 → 390; `sovereign-ai-class.js` ceiling 16861 → 17044 measured.

## Decision

1. sov106 is placed in **Sovereign A.I.** (week 106): a house that promises its words stay home proves it with the gate shut.
2. The house finding is stated, not painted: two GPU services fetch their model on first use, and no reader place claims the stack is fully offline. `re-review: 2026-12-15` — over the tailnet road (DR-1159), run each GPU service's real work with the network off, record every outbound attempt, then either bake the weights in at build or confirm the folder is filled, set the libraries' usage reporting off, and rebuild the lesson's house paragraphs to match.

## Verification

`app/src/__tests__/sovereign-ai-sov106-verses.test.js` (29 cases): the shared Living Lesson gate's checks all empty; the anchor exact both ways, neither spine verse an earlier first anchor; Nehemiah 13:19-20 before any word about an app in every teaching place; weeks thirty and ninety-two and ll338 named, their spines left to them; the method, the test's limit, the tiers and the re-review in every place; no fully-offline claim; the five house files re-read from disk; **proven-to-catch** for an altered quoted word, a bare-quoted newsletter line, the generic name in our voice and a capitalized adversary. Suites run and results in the commit body.
