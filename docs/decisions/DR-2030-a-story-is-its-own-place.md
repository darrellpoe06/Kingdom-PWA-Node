# DR-2030 — A story is its own place, and says each thing once

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Lesson builder (tower stories)
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-1893, DR-2010, DR-2023, DR-1234, DR-0076

## Context

Darrell, 2026-12-17, reading L468 on his phone: the stories say the same
things over and over, the first story too, and the story does not keep its
own setting. How can they be in Lagos, Nigeria, and talk as the lesson talks.

## What was measured

L468's second story stood students of an American university in a Lagos
market, quoting the theologian the lesson quotes. Its first story named the
lesson's own people and book. Both retold the lesson's argument. Three tower
lessons carry "a market in Lagos" (L409, L449, L468). The cause is in
`story_prompt`: it handed the tower the whole outline, and asked every second
story for "a scene in another country ... a market". No check read a story for
a repeated phrase or a name the lesson carries.

## Impact

A parable that retells the lesson pictures nothing, and a setting the story
does not keep reads as false. The reader hears the lesson three times.

## Decision

1. The place is chosen in code from a list, by the lesson's title, so lessons
   do not all get the same one and a rebuild gets the same one.
2. The story is handed one verse to picture and its place. It is never handed
   the outline, so it cannot retell the lesson's people or argument.
3. The rules say plainly: everything belongs to that one place, nobody in the
   story talks about a lesson, a debate, a book or a teacher, and each thing
   is said once.
4. A story is read for a name the lesson carries, a phrase said twice, and
   the other story's words. A fault is named back to the tower once.
5. The join then takes out, as whole sentences, any sentence said twice and
   any that still carries a name from the lesson. A story left under the
   app's floor is no story, as before.

## Verification

`AStoryIsItsOwnPlace` (five tests) proves each rule on L468's own words; the
builder suite passes, 363 tests. Not yet measured: a story the tower writes
under this record. The landed stories are not rewritten by this change.

re-review: 2026-12-19 — read the first tower stories written under it.
