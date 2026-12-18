# DR-2036 — Repaying a wrong is taught plainly from the Word, never hedged

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Lesson builder (gates, rules)
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-0415, DR-0098, DR-0100, DR-0076

## Context

Darrell, 2026-12-17, reading L464: the lesson said the history "challenges
simplified narratives about reparations and justice" and calls for "a nuanced
understanding". He was sure the house had already said Yahweh commands
repaying and repair.

## What was measured

It had. DR-0415 records it: restitution is written and has a shape (Exodus
22:1, 4; Leviticus 6:2-5; Numbers 5:7; Luke 19:8). L464 printed the hedge in
four places and quoted none of those verses. No rule handed to the tower and
no gate named the subject, so nothing could catch it.

## Impact

A tower lesson that raises repaying a wrong must now teach what the Word
commands, or it does not land. L464 itself is still in the builder's open
pull request and is corrected when it lands.

## Decision

1. Every lesson's rules carry `RESTITUTION_RULE`: teach restitution plainly,
   quote one of the verses, never answer it with complexity or nuance.
2. `restitution_problems` fails a lesson that speaks of reparations or
   restitution and hedges it, or quotes no verse that commands it. A lesson
   that does not raise the subject is untouched.

## Verification

`test_PROVEN_TO_CATCH_repaying_a_wrong_is_never_hedged` holds L464's own two
sentences and fails them; a lesson quoting Leviticus 6:5 passes. No tower
lesson has yet been written under this rule.

re-review: 2026-12-19
