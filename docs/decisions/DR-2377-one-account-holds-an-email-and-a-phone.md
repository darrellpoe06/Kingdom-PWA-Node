# DR-2377 — One account holds an email and a cell phone

- **Status:** Accepted
- **Date:** 2026-12-25
- **Declared by:** Darrell (11:08 to 11:10 CT, from his phone)

## Context

"I have an email address and a cell phone, and I have to have 2 separate accounts. I think that's ridiculous... all of our data to be able to be in one user account." "We prefer both, and we prefer to... get in touch with people with both." "Make sure... I do not get locked out of my own stuff." This is the road DR-1043 named and left open.

## What was measured

- The sign-in service holds one password per account. The phone's PIN was stored as that password on a made-up address, so a PIN and a password could never share an account.
- On the house server at 11:25: 34 accounts, 23 by email, 11 by phone, none with both.
- "Add email" on a phone account replaced the phone address. The PIN would have stopped working (DR-0253).
- Of Darrell's two accounts, the phone one is the one in daily use: 322 lesson records, 1,923 pieces of feedback and 29 private messages sent, against 0, 135 and 1.

## Impact

Everyone who signs in to PoeTech, Poe Properties or The Love Corner.

## Decision

1. A phone and its PIN are kept beside the account, hashed. The email and its password stay where they are. Either opens the same account. A phone alone is still enough.
2. The way in that worked before is tried first. The new way answers only when the old one does not. Nobody is signed out, and no PIN or password is changed by this release.
3. The other one is added in the account window, My Profile, or on opening Poe Properties. A number or email that already opens another account of the same person needs its own PIN or password, and then the two become one.
4. When two accounts become one, the one signed in is kept. Every row that names the other moves, nothing is deleted, and each move is written down so it can be put back.
5. Refused, with nothing changed: two emails, or two sealed password vaults.
6. A number is collected, not proven by text, as DR-0172 decided. Wrong PINs are counted per number and place, so a stranger's guesses do not lock the owner out at home.
7. Darrell's own two accounts were not joined by the release. That was its own step, after a clean rehearsal on a copy of the live records in the same run.
8. **A road that costs money never stops one that works** (Darrell 2026-12-25: "Cost money roads can't stop what works"). A text may add trust to a number. No sign-in may wait on one, and if the texts stop, every way in still opens.
9. **Both ways** (Darrell 2026-12-25). A phone or an email opens with the PIN or the password. The old two are asked first and are untouched. The new two trust a Wi-Fi this account has been open on (8 tries in 15 minutes); everywhere else shares 20 tries a day, 3 at a time. Kept as a hash, for 90 days.

## Gaps

| Where | Before | After |
|---|---|---|
| Email and phone | two accounts | one account |
| Add email on a phone account | the PIN stopped working | both work |
| Old private messages after a join | could not be read | read on the devices that held them |
| Darrell's two accounts | two | one, since 2026-12-25 17:57 CT, on his yes: 22,511 rows moved, 28 left beside the kept account's own copy, join c5e24e4a (account_unjoin puts it back) |
| The app's unlock PIN, when both accounts had one | the kept account's only (found 2026-12-25 16:05, before anyone was joined) | either one, until a new PIN is set (0399) |
| The same note saved under both accounts | either copy could show | the newest shows; the other stays on record |
| The people lists, once an account holds both | the email only, and the half that moved in still counted as a person (Darrell 2026-12-25: "Phone number should also be available in the user info") | the phone beside the email, one row for one person (0403) |
| Signing in after a join | tested against a stand-in | real sign-ins, both directions, and the undo (`one-account-e2e`) |
| Signing in with Google after a join | not tested | open: asked of Darrell 2026-12-29, only his phone can show it; the device moves home as any signed-in device does, not yet tried with a real Google account; re-review: 2027-01-05 |
| The PIN with an email, the password with a phone | no | both, on an account that holds both (0400) |
| A number proven by text | no | no: it costs money, and Darrell said "Whatever is free" (2026-12-25 16:57). What proves a person is free: the PIN or password, a Wi-Fi the account has used, a device already signed in, Google |

## Verification

`0393-one-account-smoke.sql` runs on the whole database, 355 tables. Rows for two made-up accounts go into the 232 of 262 account tables that accept one, the accounts are joined, checked, taken apart and compared byte for byte. `one-account-email-and-phone.test.jsx` drives the sign-in, the server door and the screen. `one-account-e2e.yml` signs in for real, at the house's own version of the sign-in service, on every migration: 37 checks. `0399-either-unlock-pin-smoke.sql` fails without 0399. The join needs the database owner's rights; the old hosted copy has no such login, so there the two join smokes say SKIPPED, and the house and CI run them whole.
