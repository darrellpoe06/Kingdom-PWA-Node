# DR-2114: Bedrooms and bathrooms are changed by number, on the form the door is edited in

**Date:** 2026-12-20
**Status:** Accepted
**Tier:** A (one control on the manager's own edit form; it writes the room rows the Rooms tab already writes; no schema, no public copy)
**Type:** fix
**Area:** `app/src/modules/properties/RoomCount.jsx` (new); `rooms.js` (`COUNTED_ROOMS`, `countedRooms`, `addCountedRoom`, `lastCountedRoom`, `editRoom`); `DoorTabs.jsx` (`EditRental`); `RoomsTab.jsx` and `tab-kit.jsx` (new: the tab and its button, card and empty line moved out whole, `DoorTabs.jsx` being over its line ceiling; it still exports `RoomsTab`); `PropertiesApp.jsx` (room writes return their answer)
**Sent in by:** Darrell, 2026-12-20, with a screenshot of the edit form for 1508 Holly Hill: "Make sure we can edit the number of rooms and bathrooms etc!!!!!?!!!!!! DRs... we had these features already before!!!!! Where are they get them back!!!!!"
**Reserved:** `refs/heads/reserve/dr-2114` on origin.
**Pairs with:** DR-0971 (a bed is not a bedroom), DR-0952 (the shelf counts bedrooms), DR-0948 (a room made where the picture is), DR-0076, DR-0621

## Context

He opened a door to edit it and found the rent, the address, the utilities and no way to say how many bedrooms or bathrooms it has. He remembered being able to, and read it as a feature that had been taken away.

## What was measured

- **The records were read first.** Since 2026-08-27 a door's size is counted from its `property_rooms` rows (`rooms.js` `unitSize`; his words there: "we want users to be able to change a 2 bedroom to a 3"). There is no bedrooms column on purpose, so the listing cannot say 2 while the rooms say 3.
- **Nothing was removed.** `RoomsTab` still adds and archives rooms and states the size "counted from the rooms". It is one tab deep inside an opened door.
- **The form in his screenshot never held it.** `EditRental` in `DoorTabs.jsx` listed sixteen fields; none was a room. No commit in the last 200 on `main` takes one out.

## Impact

A feature that exists and cannot be found is, to the person looking, a feature that is gone. He spent his attention hunting for it, and a door goes on the shelf with the wrong size or none.

## Decision

- **Three counts on the edit form:** Bedrooms, Full bathrooms, Half bathrooms, each with a minus and a plus, under the line that states the size.
- **Same rows, no second number.** A plus adds "Bedroom 3" (or the next free name) as a room row; a minus archives the last one added. The Rooms tab, the board and the public listing read the same rows.
- **A minus archives and asks first.** A room is never deleted; pictures filed to it stay on the property's record.
- **It saves at once and says so.** A room is its own row, so it does not wait for "Save the change". After each press the door is read back and the form shows what the database now holds. A refused or unanswered write (15 seconds) is said in words and the count does not move.
- **One tap on the Rooms tab too.** Having found the tab he wrote: "edit should be able to be easier to understand". Its unit card now has `+ bedroom`, `+ bathroom` and `+ half bath`, already named.
- **A room can be changed after it is there.** Then: "Can't edit a room after its there... need that to work". The list offered Remove only. Each room now has Edit: its name and kind, Save and Cancel. `editRoom` writes only what changed, refuses a blank or taken name, and says what the door became when a kind changes its size. `{ ok: false }` from the write is said on the row, not read as a save.
- **Other rooms** (kitchens, basements, garages) are added on the Rooms tab; the form says where.
- **Only the owner takes a room away** (2026-12-30, joining main after #3532 made Remove the owner's). A manager adds and edits; the minus and Remove are the owner's.

## Verification

`room-count-on-the-door-form.test.jsx`, 23 cases. The form: the three counts apart and a half bath as a half; the next free name; a plus writing one row and showing the read-back; a minus archiving after the question; a refused write said with the count unmoved; an unreadable door offering no count; 44 px targets; `EditRental` carrying the control. The Rooms tab: one-tap adds; no Edit for a reader; Save writing only the changed field; a kind change stating the new size; a taken name refused with nothing written; Cancel writing nothing; a refused write said, never shown as saved (proven to catch: with the `ok === false` check removed, that case fails, 1 of 23).

## Not done, and why

- **Not seen on his phone or on the live database.** It was proven against a stand-in table in jsdom; the sandbox has no route to the NAS. `re-review: 2026-12-22`, on his first plus on a real door.
- **A failed add or remove on the Rooms tab is still silent** (only Edit reads the answer). `re-review: 2026-12-27`.
- **Square footage and the year built** are not on the form either. `re-review: 2027-01-06`.
