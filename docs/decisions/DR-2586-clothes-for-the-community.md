# DR-2586 — The clothes ministry knows what came in and who it went to

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell, for Deacon Clarence Smith
- **Extends:** DR-2455 (the owner opens one area for a person)

## Context

The church gives clothes to people in need. Many are homeless or at a shelter and cannot be called back. The deacon needs to write down what he receives, when, how, and with pictures, then who it went to, how we know them, when they came, what they were given and how often: so it is balanced, and not only a certain number of people. Nothing in the app or the records held any of it.

## What was measured

The app and the records were searched for clothes, clothing and pantry on 2026-12-31. There was no list of what came in, no record of anybody helped, and no private place for the pictures. The only near thing is Outreach, a name with no page.

## Decision

1. Clothes Ministry is a tab in the church app with four parts: Give something, What came in, People, and How it is spread.
2. A first name is enough. A last name, a way to reach them, where they stay, how we know them and their sizes are kept only when they are given.
3. Giving takes it off the shelf. More than is left cannot be given, even by two people at once. Something never written down can still be given and is written down then.
4. Whoever has waited longest is first. Before giving, it says when that person was last here and how much they had in 30 days. It informs; it never refuses anybody.
5. How it is spread shows what came in, what went out, how many different people, what is left for men, women, boys, girls and babies, and how much the three people given the most had.
6. It holds who was helped, so it opens for whoever is given that one area and for the church's owner and administrators. Staff, members and other churches read none of it, and the database is what refuses them.
7. Pictures are of the clothes, on a private shelf. The place and time a phone writes inside a picture are left out.
8. A person can ask not to be kept. Their name and everything about them goes, and only the count stays.
9. No outside AI reads any of it, and no name goes into the public code.

## Impact

One person with a phone can run the table, and the office can see how the people we serve are doing.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The tab, the phone's sheet, Access, help, what each area opens; the Ministries page said "no page yet" on the first day and now opens it (Darrell, 2026-12-31) | done |
| Every person | Whoever runs it, the office, a member, staff, another church | done |
| Not in the app yet | Writing it down with no signal, at a shelter or on the street | open; re-review: 2027-01-07 |
| Not in the app yet | A list the community sees of what is needed most | open: the deacon says whether he wants it; re-review: 2027-01-14 |
| What was already there | Nothing for clothes; Outreach stays as it was | kept |
| What could be lost | What was chosen, when it does not go through | kept on the screen |
| Every road in | Phone, tablet, computer; a picture from the camera or the phone's photos | done |
| When it fails | It says why in plain words, and nothing is half saved | done |
| Who watches it | `0467-…-smoke.sql`, `clothes-for-the-community.test.jsx` | done |
| Signed in as them | The deacon on his phone, once the owner opens Clothes ministry for him under Access | open: Darrell; re-review: 2027-01-04 |

## Verification

The database smoke signs in as the deacon, the owner, a member and another church's owner. The screens were photographed at phone size.
