# DR-2539 — The family's voices

- **Status:** Accepted
- **Date:** 2026-12-30
- **Declared by:** Darrell
- **Extends:** DR-2533 (voices you keep), DR-0099 (our own voices)

## Context

"This is an African-American church... we need to make sure we hear ourselves." He heard six voices made for this, said "All those voices are fine. Go ahead, use them," and named twelve for his family: Michael, James, Joseph, Bo and Isaac; Nancy, Elaine, Sharon, Cheryl, Jeanette, Lynette and Anice.

## What was measured

No voice we may freely use was made from Black speakers. ZONOS3-Mini (Apache-2.0, with MIT parts) makes a new voice from a few numbers. On the house machine it took 12.1 to 12.7 seconds to make 9.8 seconds of speech, free, with nothing sent outside.

## Decision

1. The twelve are first in the voice list and first on the shelf, for everyone.
2. The house machine speaks them. What it has said is kept, so the same words are ready at once the next time.
3. A voice is offered only when the house has it. If the house cannot answer, our own man or woman reads on.
4. No voice and no recording of anyone is in this repository. How the house gets each voice is Darrell's to approve.

## Impact

Nothing shows until the house has a voice. The voice-lite service gains one road; the voices it speaks today are unchanged.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | Every reader and the lesson player | done |
| Every person | Anybody who can use the app's voices | done |
| Not in the app yet | The twelve voices on the house machine | open: Darrell's yes; re-review: 2026-12-31 |
| What was already there | Every voice, and the ones kept on a phone | kept |
| What could be lost | Making speech is a little slower than saying it, so a first reading may pause | open: lessons made ahead; re-review: 2027-01-03 |
| Every road in | The list, the shelf, the reader | done |
| When it fails | Our own man or woman reads on | done |
| Who watches it | The service's self-test; `our-family-voices.test.js` | done |
| Signed in as them | On his phone, once the house has them | open: Darrell; re-review: 2026-12-31 |

## Verification

The service's self-test and every reader test pass.
