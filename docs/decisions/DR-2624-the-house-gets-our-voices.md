# DR-2624 — The house gets our voices

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2539 (the family's voices), DR-2569 (every word is heard), DR-2621 (the voice says the names)

## Context

"What happened to our African American voices that we had that we were supposed to have in here by now? I need you to start executing."

## What was measured

- The house's own answer at 7:16 PM: `"family": []`. The voice maker was sent on December 30. The twelve small files that are the voices were not: the only road was the public repository, where nobody's voice goes, and it was left waiting for a yes.
- Both voice lists drew three groups by name, and "Our family" was not one of them, so the twelve would have been hidden even with the files there. That is fixed in DR-2621's change.

## Decision

1. `house_files` is a private shelf in our own database. Nobody signed in or out can read, count or write it. The house's key reads it and can do nothing else.
2. Each cycle the house picks up any of the twelve it does not have, and keeps one only when the name, the size and the fingerprint are right.
3. The voices themselves are put on the shelf directly and are never in this repository.

## Impact

The twelve voices of our family can be chosen again on every phone. The files stay off the public repository.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The reader, the lesson player, the Voice page, both lists | done |
| Every person | Anybody who can use the app's voices | done |
| Not in the app yet | The twelve on the shelf, once this is live | open: same night; re-review: 2027-01-01 |
| What was already there | Every other voice | kept |
| What could be lost | Nothing is removed from the house | done |
| Every road in | The house's own cycle | done |
| When it fails | The reason is printed without the key; tried again next cycle; our own man or woman reads on | done |
| Who watches it | The pickup's self-test in CI; the health answer names the family's voices | done |
| Signed in as them | Darrell hears each of the twelve on his phone | open: Darrell; re-review: 2027-01-01 |

## Verification

The smoke asks as a stranger, as a signed-in person and as the house.
