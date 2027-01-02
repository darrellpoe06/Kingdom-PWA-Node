# DR-2715: A visitor sees the conference the office put up, and the flyer for what is next

**Date:** 2027-01-02
**Status:** Accepted
**Tier:** A
- **Type:** decision
**Area:** migration 0519, `conference-now.js`, `ConferenceSignUp.jsx`, the Conference page, the registration link, the office's setup and check-in, `ChurchOfficeBoard.jsx`, `church-flyers.js`
**Asked for by:** Darrell, 2027-01-02, 2:34 PM: "This should not be shown to just a person coming... That should be behind some sort of wall"; 2:37 PM: "Shouldn't this show the upcoming flyer as well, and the haircuts"
**Amends:** DR-2267 (the board asks the calendar for itself), DR-0159 (the Assembly written in the app no longer stands in for the office's)
**Pairs with:** DR-2634, DR-2666, DR-2667, DR-0164

## Context

Signed out, he opened the Conference page and was shown the office's setup list. On the home page the latest flyer was for a night already over.

## What was measured

- The setup list was put there on purpose, as a preview for a leader not signed in. It was a made-up copy on the device: it said not created and no dates, while the office had done both.
- **The office put up the 78th, July 14 - 16, 2027, on December 21. Every visitor was shown the 77th, over since July 2026**, from words written in the app, and would have registered for that. A visitor could not read the office's conference at all.
- Two conferences are active, and each page took whichever came back first.
- The home page gave the flyers board no calendar and no day. The calendar already held the haircuts, January 3, with its flyer.

## Decision

1. **The setup, rooms, check-in and feedback are the office's.** Anybody else gets no box, not even one that names them.
2. **One function for anybody** (0519): the conference and its schedule as a poster would say it. No counts, no names, no drafts.
3. **One rule for which one it is:** the next to come. All four screens use it.
4. **Nobody registers for one that is over**, or when it is not known which it is. Each is said, with Try again.
5. Another year's registrations are kept, one tap away, and not counted in this one.
6. **The flyers board asks the calendar itself**, signed in or not: what is next first, with its day; what is over under Earlier.

## Impact

Whoever registers is registered for the right one, and the next thing at the church is the first thing seen.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Conference page, the texted link, setup, check-in, home, From the Office, Times | done |
| Every person | Signed out, member, office, a leader whose place could not be read | done |
| Every road in | The tab, the link, a shared page | done |
| What was already there | One registration sent in for the 77th is kept | done |
| What could be lost | Nothing is removed from the office's side | done |
| Not in the app yet | The office's bell when somebody registers | open; re-review: 2027-01-05 |
| Not in the app yet | The printed-program button still offers last year's | open; re-review: 2027-01-09 |
| When it fails | A read that fails is said, and nothing is guessed | done |
| Who watches it | The smoke and the tests | done |
| Signed in as them | Seen signed out on his phone once it is live | open: Darrell; re-review: 2027-01-03 |

## Verification

`0519-the-conference-the-office-posted-smoke.sql` as a visitor: reads what is put up, no draft, no count, no roll, changes nothing, and can register. `the-conference-a-visitor-sees.test.jsx` fails on the old page signed out. Two cases in `a-flyer-whose-day-has-passed-is-not-current.test.jsx`.
