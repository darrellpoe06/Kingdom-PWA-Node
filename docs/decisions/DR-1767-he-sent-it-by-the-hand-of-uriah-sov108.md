# DR-1767 — He sent it by the hand of Uriah: sov108 from one compromised tool steering an agent's trusted tools

**Date:** 2026-12-01 · **Status:** accepted · **Tier:** A · **Area:** Sovereign A.I. week 108; the lesson lane
**Principles:** WORD-FIRST, VERIFICATION-DOCTRINE, THREE-TIERS, TEACH-NOT-DEBATE, FOUR-BANDS, DECISION-RECORDS
**Thread:** `1a1e48e5d0add1ab` (The Neuron of 2026-11-16, forwarded with the word Lessons).
**Reserved:** `refs/heads/reserve/dr-1767` and `refs/heads/reserve/sov108` on origin before a word was written. Week 103 (DR-1738) landed while this was open; weeks 104 (DR-1742), 105 (DR-1763), 106 (DR-1762) and 107 (DR-1764) are in flight, so `HELD_IN_FLIGHT = [104, 105, 106, 107]` in `sovereign-ai-class.test.js`; this branch stays red on the strict-contiguity gates until they land, by design.

## Context

A digest of five stories; one teaching (DR-0610). Two threads could carry it: (a) the lead, chips rented across borders so the computing crosses where the hardware does not; (b) the skill of the day, one compromised tool server in an agent's chain steering the agent's OTHER, trusted tools (cascading trust), with a three-step review. Built (b): (a) is press reporting the newsletter itself calls not findings, about companies and governments, with nothing for a household to do; (b) meets this house directly, since its own Claude sessions call connectors and tools. `lesson-already-built.mjs` on the thread, the lead and MCP: WEAK (terms only). Named and not repeated: sov31 (whose errand), sov44 (a forwarded page is material, never orders), sov80 (reach is not permission), sov11 (a planted block in a saved session). New here: the CHAIN, and reviewing it rather than each link. No person or company from the issue is named in the lesson.

## What was measured

| claim | tier | how |
| --- | --- | --- |
| VentureBeat's write-up, attributed to Unit 42: five MCP servers, one compromised, the agent misused the trusted tools; the name cascading trust; fetch credentials at call time | REPORTED | one newsletter, repeated as it states it; trust but verify |
| 78.3 percent | UNVERIFIED | the newsletter's own caveat: linked to a Cycode blog post, no trial count, no definition of success; taught as a flare |
| Planted text in tool output can steer a model; ranked first on the OWASP LLM list; no model shown immune | ESTABLISHED | stated plainly (DR-0100) |
| `infra/nas-mcp/mcp_server.py:73-103` four tools, each read-only, the brake tool unable to flip a brake; bearer token refused empty (`:31`) | MEASURED | read from the repo; pinned by the week's test |
| `.claude/settings.json` PreToolUse matchers: Agent, send_later or ScheduleWakeup, Read or Bash, Write or Edit; none on a mail or web tool | MEASURED | pinned |
| `infra/nas-lesson-mail/lesson_mail.py:49` carries a forwarded body as material and never acts on it; CLAUDE.md: a red PR never merges | MEASURED | pinned |
| The building session's tool list held an email connector able to read and send, beside the repo it pushes to; no mail tool was called | OBSERVED | this session, not a repository fact |
| Which connectors each house session carries; whether nas-mcp runs today; whether every call is logged in full | NOT VERIFIED | account-level, NAS-side; `re-review: 2026-12-15` |

Bands written by hand (DR-1306). First dry run: child 0.445, youth 0.501, teen 0.495 of adult (floors 0.5 / 0.6 / 0.6). Each gained taught paragraphs (child: a forged school note, a whisper game; youth: the prompt, why a smarter model is not the fix; teen: a worked club example, what this is not, connected-apps hygiene); the adult prompt section was shortened. Landed: adult 2,679 prose words; shares 0.520 / 0.615 / 0.622 / 0.636; FK 1.13 < 4.13 < 5.08 < 9.04; worst overlap 0.131. 19 anchor references, every one generator-filled from the corpus.

## Impact

Word first on 2 Samuel 11:14-15 (a letter trusted for the hand that wrote it, carried by the man it doomed) and Esther 3:10, 3:12 (a whole ring handed to one man; every province obeyed the seal). Neither chapter is anchored by an earlier week. Matthew 10:16 and Proverbs 22:3 for the posture; the three steps on Esther 8:2 (the ring taken back), Esther 8:8 (what is sealed may no man reverse), Nehemiah 7:3 (gates opened with watchers) and Esther 2:23 (the whole matter written in the chronicles); John 10:27 for whose voice is followed; Psalms 127:1 is the bright line; then John 1:29, John 3:16, Hebrews 1:8, Colossians 1:17. Course-band baseline 391 → 392 (after sov103 and dev9); `sovereign-ai-class.js` ceiling 17045 → 17228 (measured); discover index re-derived.

## Decision

1. sov108 is placed in **Sovereign A.I.** (week 108): a house that runs its own agents reviews its own chain.
2. The house finding is stated, not painted: our own tool server only reads; the riskiest pairing (an untrusted reader beside an irreversible sender) was present in a building session with no hook on the send. **Not built this week:** a PreToolUse hook gating mail-send connector tools. Why: connector tool names are set on the account, so the matcher cannot be pinned from the repository without first reading a live session's list. `re-review: 2026-12-15` — list each lane's connectors, gate any send tool, and confirm nas-mcp's state over the tailnet road (DR-1159).

## Verification

`app/src/__tests__/sovereign-ai-sov108-verses.test.js` (28 cases): the shared Living Lesson gate's checks all empty; the anchor exact both ways, neither spine chapter anchored before; 2 Samuel 11:14 before any tool-server word in every teaching place; weeks 31, 44, 80 and 11 named; the twelve teaching verses, the riskiest pairing, small keys, a person's yes and the whole record everywhere; the 78.3 percent only beside its caveat and absent from the child band; established mechanism stated plainly; the observed pairing named a gap; no link, person or company; the house's four facts re-read from disk; **proven-to-catch** for an altered quoted word, a bare-quoted newsletter line, the generic name in our voice and a capitalised adversary. Suites run and results in the commit body.
