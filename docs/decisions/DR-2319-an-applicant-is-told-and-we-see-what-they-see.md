# DR-2319 — An applicant is told when it moves, and we see what they see

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2248 (their own page), DR-2278 (our phones ring), DR-2280 (finishing one)

## Context

Darrell: "What does the person who submitted an application see? How can we see what they see? How do we know what they know?... does she get an instant notification?... Does she create a user account to do this? But we say she don't have to."

## What was measured

| Question | Before |
| --- | --- |
| Is an account needed? | No, and that was true. The login comes after approval |
| What does her page say? | "We have it... We have not started on it yet" |
| Is she told when we mark it? | No. Only if we pressed a button that opens a text on our phone |
| Can we see her page? | Not from ours |
| Do we know if she looked? | No |
| Two applications from one phone? | The phone kept only the last link |

## Impact

She waited without knowing, and we could not tell that she was.

## Decision

1. **See what they see,** on every application: their own page, live, not a picture of it. Looking does nothing and is not counted as them.
2. **What they know, in one sentence:** when they last opened it, what it said then, whether that is still so, and whether their phone will be told.
3. **Tell this phone when it changes** (0380): one press, no account. Marking it rings that phone. The alert says there is news and never what; a lock screen is public.
4. **The page keeps itself current** while it is open.
5. **An iPhone cannot be rung by a web page.** It says so, and that we will call or text. Texts still come from our own phone, pressed by a person.
6. **The words are kind and say what happens next:** read by us, please tell your references to expect a call, and at yes, when the login comes.
7. **Every application from a phone keeps its link.**
8. Texting by itself would need a paid, registered number. Not bought here; that is the family's money to decide.

## Verification

- `0379-form-signatures-smoke.sql` covers 0380: her look counted once, ours never; another landlord learns nothing; only a phone maker's address is taken; nobody is told unless it moved.
- `a-yes-is-a-signature-and-they-are-told.test.jsx`: her page, ours, the alert and its lock.
- Not yet proven: a real phone ringing. Re-review 2026-12-31.
