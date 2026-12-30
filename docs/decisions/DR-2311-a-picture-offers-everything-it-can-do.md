# DR-2311 — A picture offers everything it can do, wherever it is opened

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell

## Context

Darrell, on a picture of the building opened large: "Not a lot of options once you click on it either... is that all we want to do? Or do we have a lot of options we want to do?... you would minimize and limit us as opposed to giving us options and opportunities of stuff that's literally sitting in there, or what we've already said we want to do."

## What was measured

The large view had two choices, Use on this door and Close. The app could already do nine things with a picture: open it full screen with zoom, save it with our name and the way to the home (DR-0941), change its name, room, kind and date (DR-0948), place it on any home of the building (DR-1290), make it the front (DR-2304), put it in order (DR-2308), take it out of the gallery, and keep pictures on a job (DR-0903). Each lived on one screen and was missing from the others. Sending one by text or email was nowhere.

## Impact

He had to leave a picture he was looking at, and find it again elsewhere, to do anything with it.

## Decision

1. **One set, `PictureChoices.jsx`, on every place a picture opens:** this home's own, shared, the building's, and the archive. Full screen; Text or email it; Save to this device; Put it on a job, open or new; Which homes use it; Name, room, kind, date; Take it out of the gallery. Front and place stay where they were.
2. **What leaves carries our name** and the way to the home. Nothing is sent by the app itself: the person chooses who, in their own phone's Send.
3. **A picture not yet on a record** has what applies to it, and can be kept as any kind of record, not only the last kind used.
4. **A job shown to a tenant says so** before the picture goes on it.
5. **The rule for whoever builds a page, person or AI:** before a view ships, list everything the app can already do with the thing it shows, and offer it there. Leaving one out needs a reason written down. A thing with one button is a question to answer before he has to ask it.

## Verification

- `a-picture-offers-everything-it-can-do.test.jsx`: the full set on a building, own and shared picture; each one used; what is read and written. The first case fails on the two-button view.
- 0314 and 0260 still decide in the database: no home outside the building, no job outside its home.
- Re-review 2026-12-31: the same list for a document, a job and a person's card.
