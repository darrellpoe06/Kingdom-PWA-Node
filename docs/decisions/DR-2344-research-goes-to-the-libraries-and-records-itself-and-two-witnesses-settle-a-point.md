# DR-2344: Research goes to the libraries and records itself, and two witnesses settle a point

**Date:** 2026-12-24 · **Status:** Accepted · **Declared by:** Darrell

## Context
Darrell, 2026-12-24 (20:05 to 20:10 CT): research has to go out to the websites we have access to, so a lesson is the Word first and research based, not only somebody's opinion. Do we need to add more? Follow the sources people name, and be careful. Believe the person; a source we could not find is never held against him; two things settle a point. And how does that work with news agencies willing to lie?

## What was measured
- The research door answered 504 to every question. DuckDuckGo gave a CAPTCHA, Brave 429, Wikidata 403. Vane ran 280 s on one question with no answer; the tower's own model answered in 2 s.
- Lessons cite about 60 sites, each looked up by hand for one lesson. The machine had no list of them.

## Impact
Research on what people send, and the check of a claim, had stopped. Lessons still shipped without it.

## Decision
1. **Our own road first.** `research_sources.py` asks nine doors at once, no key and no account: Federal Register, CourtListener, Library of Congress, Internet Archive, Europe PMC, ERIC, Crossref, Wikipedia, and our own SearxNG for the rest. A shut door costs only itself. The tower answers from the words they gave, in one call. Vane stays, asked when our road finds nothing.
2. **A quote stands only when the source's own words hold it.** An answer standing on no checked quote is refused.
3. **Two witnesses settle** (2 Corinthians 13:1), one of them the record or the study itself. A story copied from site to site is one witness. News alone settles nothing.
4. **The person is believed.** What we could not find is our search coming up short, never a mark against him. A source he names is read and marked as his; it does not count toward the two (Proverbs 18:17).
5. **A record proves what was filed, ruled or counted.** The answer says who is speaking and who stands to gain.
6. **The machine gathers and checks; it does not discern.** The Word settles it, and the Holy Spirit guides into all truth (John 16:13).

## Gaps
| Where | Before | After |
|---|---|---|
| The question road | 504 every time | our own road, then Vane with the time left |
| Which sites answer | unknown | the daily witness names each one, and fails under two |
| Health when Vane is down | dark | good while a tower answers |
| The running service after an update | followed one file | follows both files |
| The ask screen | links only | the source's words, and whether two stand behind it |
| Lessons | the people and the Word | open: looked 2026-12-29, no lesson landed since says a tower wrote it; each point also carries what the record shows, re-review: 2027-01-05 |
| Sources that need a free key (Congress, GovInfo, FRED, National Archives) | absent | open: a key is his to ask for, re-review: 2027-01-07 |
| Whether two sources agree, not only stand | read by the tower | open: measured on real answers, re-review: 2027-01-07 |

## Verification
`research_sources.py --selftest` and `research_forwarder.py --selftest` (in CI) catch: a copied story counted twice, news settling a point alone, the speaker's own source counted, a quote no source holds, an address inside the house. The sites themselves cannot be reached from the build machine; `research-health` asks them from the NAS after the merge, and its first run is the proof.
