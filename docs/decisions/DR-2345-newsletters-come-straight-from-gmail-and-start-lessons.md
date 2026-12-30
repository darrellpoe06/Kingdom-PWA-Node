# DR-2345: Newsletters come straight from Gmail and start lessons

**Date:** 2026-12-24 · **Status:** Accepted · **Declared by:** Darrell

## Context
Darrell, 2026-12-24 (20:12 to 20:18 CT): "I want you to get it out of my Gmail inbox and open it and use it. And don't make me forward it to you from the other email." Then: look only for those newsletters, start lessons from there when one comes, use the newsletter as a foundation, and look for his forwards for anything else.

## What was measured
- The NAS already reads that mailbox every 15 minutes (DR-1132), but took only mail from his own addresses that said Lesson.
- His Gmail gets Tech Brew every weekday, and ByteByteGo, Ken Huang, AI Footnotes, PanaGenius and more. The Neuron, IT Brew and CIO Dive were not found arriving there directly; the last from Morning Brew's main address was in January, and NPR comes about monthly.
- A second watcher on GitHub also looked at the same mailbox every five minutes.

## Impact
Each issue waited on him to forward it by hand, from an account he wants to stop using.

## Decision
1. **The newsletters turned on are looked for by sender.** With nothing new, no mail is opened. A new issue is opened read-only, kept once, and starts a lesson through the same road as his forward: research first, then the Word.
2. **Up to three lessons a day**, one from each newsletter before a second from any, nothing older than three days. What he sends himself is not counted and goes first. An issue he already sent is not started again.
3. **A lesson steward chooses them** in Research: on, off, add, read an issue, make a lesson of one. Eight start on (the ones he forwards and Tech Brew); nine more found in his Gmail are listed, off.
4. **His address and every link are left out of what is kept.** A newsletter's links carry the reader's address.
5. The GitHub watcher looks every six hours, as the second witness.

## Gaps
| Where | Before | After |
|---|---|---|
| Newsletters in Gmail | forwarded by hand | opened by themselves |
| Issues not made into lessons | lost | kept, and one press makes a lesson |
| Who may see or choose | nobody could | lesson stewards only; a visitor and a member see nothing |
| A fault in this step | none | said in the cycle's line, and never stops his own mail |
| The Neuron, IT Brew, CIO Dive, daily Morning Brew and NPR | the university address only | open: each needs signing up with his Gmail, his yes, re-review: 2026-12-31 |
| Research drawing on kept issues for other lessons | none | open: a door for them on the research road, re-review: 2026-12-31 |

## Verification
`0392-newsletters-smoke.sql`: one each before a second, the day's number holds, a forwarded or old or turned-off issue is not started, asked twice gives one lesson, a stranger can neither read nor choose. `lesson_mail.py --selftest`: no link or address kept, a web-page-only issue is read, another sender is not taken for it, nothing new opens nothing. `newsletters-from-gmail.test.jsx`: the page.
