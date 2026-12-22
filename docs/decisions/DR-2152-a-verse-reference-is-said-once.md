# DR-2152: A verse reference is said once, never "(Judges 7:7) (Judges 7:7)"

**Date:** 2026-12-22
**Status:** Accepted
**Tier:** A (lesson text only: a repeated reference removed; no verse, no teaching and no layout changed; a new gate)
**Type:** gate
**Area:** `app/src/lib/living-lessons/` (19 lessons), `app/src/lib/living-lessons-class.js`, `app/src/__tests__/a-citation-is-not-doubled.test.js`
**Pairs with:** DR-2084, DR-0075, DR-0076

## Context

Reading lesson train 13 (#3317) before it landed, the intake session saw L398 print "By the three hundred men that lapped will I save you" (Judges 7:7) (Judges 7:7). It was not the train's doing: the same text is on main. The fill scripts expand a `{{kjv:Ref}}` token to the verse and its reference, and the writer had already typed the reference after the token, so the reader saw it twice. No gate looked for it.

## What was measured

| what | measured |
| --- | --- |
| doubled pairs on main | 392, in 20 files: L398 202, L396 75, L339 38, L368 35, L344 18, L347 4, two in the class file, one to three in L453, L455, L457, L459, L461, L462, L463, L465, L509-L513 |
| only identical pairs | "(John 1:1) (John 1:14)" names two verses and is left alone; the gate's self-test pins it |
| after the fix | 0 pairs; 74 lines changed, each one only losing the second copy |
| proven to catch | with L398 put back as it was, the gate fails: "ll398…: 202 (first: Micah 6:8)"; its self-test also caught the gate's own first pattern missing "Song of Solomon", which was widened before it shipped |

## Decision

1. Every identical adjacent pair "(Ref) (Ref)" under `app/src/lib` is reduced to one "(Ref)". Nothing else in the text changes: no verse, no quote, no sentence.
2. A gate, `a-citation-is-not-doubled.test.js`, scans every `.js` file under `app/src/lib` and fails on any identical pair, so neither the house builder nor the cloud lane can bring one back.

## Impact

Twenty lessons read cleanly; L398 and L396, which a reader meets with dozens of doubled references, read as their writers meant them. Any new lesson with the fault is stopped at the merge.

## Verification

`app/src/__tests__/a-citation-is-not-doubled.test.js` (2 tests, proven to catch as above); the living-lessons, repetition, anchor and title gates run green on this branch; `node scripts/legibility-guard.mjs --health` unchanged.
