# DR-1823: The census says why a house writer is silent

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A (one more pair of fixed words on a receipt that already publishes; no automation added)
**Type:** receipt vocabulary, four layers
**Area:** `lesson_writer.py`, `lesson_builder.py`, `lesson-queue-census.py`, migration 0353, `scripts/served-lesson-queue.py`
**Sent in by:** Darrell, 2026-12-08: make the census carry the reason, so he never has to paste it.
**Pairs with:** DR-1524 (which writer, by kind), DR-1818 (every writer's reach, every time), DR-1819 (the vendor hold), DR-1552, DR-0076

## Context

The towers were asked to write lessons and none has. The census could say only that three house writers
were set up and not answering. Each probe's reason is a sentence that carries an address, so it stays on
the NAS by rule, and the next step was a person signing in to read a file.

## What was measured

- Census, 3:12 PM Central 2026-12-08 (run 48159542082): 120 rows waiting; answering: cli-local; set up
  and not answering: ollama x3 (both towers and the NAS's own model). No reason on the receipt.
- The Research page the same afternoon, from a separate probe on the NAS: no AI tower was answering.
  Two independent probes agree the towers are not reachable from the NAS; neither says why.
- 0353 run on PostgreSQL 16 against a hostile row: `refused` and `tower-left` rode; a cause reading
  "refused by Mary Smith", a made-up seat, the probe sentence and the writer's name did not; a hold
  reading "hold for Mary" was dropped while `state` still rode.

## Impact

One census read now names each house machine and its reason. Nothing is pasted and no one signs in.

## Decision

1. The builder turns each probe's sentence into ONE WORD from a fixed list of twelve (`PROBE_CAUSES`:
   answering, not-set-up, stream-hold, busy, no-model, refused, timed-out, unreachable, name-not-found,
   no-answer, probe-crashed, other) and names the machine from a fixed list of three (`SEATS`:
   tower-left, tower-right, house-model). Both are written beside `why` in its status file.
2. The NAS census and the database receipt each carry the two words by identity against their own copy
   of the lists, as `kind` already rides. The sentence and the writer's name still never leave the NAS.
3. The receipt also publishes the builder's hold at a vendor's limit (DR-1819), one of two words.
4. The reader prints a sentence a person can act on for each word, by machine. A census older than
   this record prints what it printed before.
5. Tests hold the three copies of each list equal, so a word added on one side fails until all agree.

## Verification

- Builder 220 tests, census 168 (one sandbox-only case on the interpreter's exception list, unchanged),
  app pins on the receipt 18, all run 2026-12-08. Proven to catch: hostile cause, seat and hold values
  are refused at the census and again at the receipt.
- Not yet observed live: the words appear after this merges, the NAS takes main, and 0353 applies.
  `re-review: 2026-12-09`: dispatch the census and act on the reason it names for each tower.
