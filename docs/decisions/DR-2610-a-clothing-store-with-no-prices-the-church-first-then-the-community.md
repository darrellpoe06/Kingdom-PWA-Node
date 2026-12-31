# DR-2610 — A clothing store with no prices: the church first, then the community

- **Status:** Accepted
- **Date:** 2026-12-31
- **Declared by:** Darrell
- **Extends:** DR-2608 (people give clothes from the app), DR-2609 (a pickup has a day), DR-2586 (what came in and who it went to)

## Context

"I would like it to be where the people can just literally just shop, even in the church. So people in the church can shop from the people in the church who uploaded their own clothes in there that they want to get rid of... we can give to each other and also give to the community of anybody that's outside the church. So give to each other first and then give to the community."

## What was measured

What people gave from the app was seen by the clothes ministry alone. Nobody could look at it, choose, or have a thing kept for them.

## Decision

1. The Clothing store is on the Clothes Ministry. Pictures, who it is for, the size and how many are left. No prices.
2. **The church first.** For fourteen days only people of the church see a gift. After that, or when whoever runs the ministry opens it, anybody signed in may choose what is left.
3. One tap keeps it for that person. The last one goes to one person, never two, and it is not given away at the table.
4. The giver chooses: the church first and then the community, or the clothes ministry only. What was given before today stays with the ministry only, because that is what those givers were told.
5. Nobody in the store is told who gave a thing or who chose it. Whoever runs the ministry sees both, hands it over at the church, and says so.
6. If fewer come than were chosen, whoever chose first keeps theirs, and the others are told.

**Kept and changed.** DR-2586's `clothes_give` and `clothes_in_is_right` also count what is kept for somebody. DR-2608's `clothes_offer`, `clothes_gift_answer`, `clothes_i_gave` and `clothes_gifts`, and DR-2609's pickup time in the last two, keep every rule and add who may choose and how many were chosen. Who may read, answer and give is word for word as it was.

## Impact

People in the church can take care of one another without asking out loud, and the community still receives.

## Gaps

| Where | What | Next |
| --- | --- | --- |
| Every surface | The store, Give clothes, Chosen, What came in, How it is spread | done |
| Every person | A giver, a member, somebody outside the church, whoever runs it, a stranger | done |
| Not in the app yet | Clothes the ministry wrote down by hand are not in the store | open: the deacon says whether he wants them shown; re-review: 2027-01-14 |
| Not in the app yet | Somebody with no account cannot look | open: they are served at the table; re-review: 2027-01-14 |
| What was already there | Every part of the clothes tab and every count | kept |
| What could be lost | A thing kept for somebody who never comes | whoever runs it puts it back; re-review: 2027-01-14 |
| Every road in | The Ministries page and the ministry's space | done |
| When it fails | It says so and keeps nothing for anybody | done |
| Who watches it | `0479-the-church-shops-first-smoke.sql`, `the-church-shops-first.test.jsx` | done |
| Signed in as them | A real choice, handed over on a Sunday | open: Darrell; re-review: 2027-01-04 |

## Verification

In the database: of three coats two were chosen by one person and one by another; two came, so the first kept hers and the other was told; what was kept could not be given at the table; somebody outside the church saw nothing, nor the picture, until it was opened, and then the two that were left. In a phone-sized browser it fits, and every control is 44 px or more.
