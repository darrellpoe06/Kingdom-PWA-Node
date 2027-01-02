# DR-2688: A decision is read before it is changed on the screens too, and nothing goes without a yes

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** A (two checks on our own changes; nothing in the app moves)
**Type:** way
**Area:** `scripts/decided-already.mjs`, `scripts/controls-kept.mjs`, `app/src/lib/controls-removed.json`
**Asked for by:** Darrell, 2027-01-02, 9:10, 9:27 and 9:30 AM
**Closes:** the gap DR-2506 left open, "a decision changed in the app's code, not the database". Extends DR-2490 (nothing people can
tap disappears unsaid). Both stand.

## Context

"Don't undermine our processes." "You skim read like a lazy human and then be shocked that you don't have context." "Why would you
not be able to set a framework up to stay within that?"

## What was measured

- At 8:55 he spoke of lessons in parts. One lesson was meant. The choice was taken off all of them in a draft, by 9:08. He stopped it
  at 9:09. It was never sent to the lane.
- The check of DR-2490, run on that draft, stops it: three things are gone. But it then asks only for a reason, and whoever took
  them away may write that reason. That was the hole.
- DR-2506 already said a decision is read before it is changed. It checked the database only. Screens were due 2027-01-04.
- The same hour, Lesson 682 ran to 3,899 words. He had set 3,500 (DR-1353). That rule is a check, and it stopped the change.
  The rules that were only written down were passed over. The one built as a check held.

## Decision

1. **Screens too.** When a change takes a decision's words out of the app's code, and they are nowhere else in it, this change's own
   record must name that decision, or the build stops.
2. **His yes, not our reason.** Something people can tap goes only when the person who owns it was asked about it by name and said
   yes. The question, the answer, who and the day are written down. The ten taken away before today stand as they are.
3. **A rule that matters is built as a check.** When he says the same thing twice, the second time it becomes one.

## Impact

Whoever builds here, a person or an AI, is stopped before he has to catch it. Nobody using the app sees anything change.

## Gaps

| Gap | Now | State |
| --- | --- | --- |
| Every surface | database, screens, and the scripts that run the house | closed |
| Every road in | every change passes the same build, whoever wrote it | closed |
| What was already there | both checks keep all they did | closed |
| What could be lost | a good change stopped for nothing: 0 of the last 60 would have been | closed |
| Not in the app yet | a yes could be made up by whoever writes it. It carries a day, so it can be held against what he said | open; re-review: 2027-01-09 |
| Every person | a decision misread, though named: no check can tell. Ask one short question when one thing could mean all | open; re-review: 2027-01-09 |
| When it fails | it names the file and the decision to read | closed |
| Who watches it | every change, before it can go live | closed |
| Signed in as them | nothing to see | closed |

## Verification

Run on this morning's draft, the check stops it. `decided-already.test.js` proves both rules with made-up changes.
