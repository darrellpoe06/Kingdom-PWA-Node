# DR-2286: The only capital Spirit is the Holy Spirit

- **Date:** 2026-12-23
- **Status:** Accepted
- **Type:** binding typography
- **Extends:** Typographic Theology (CLAUDE.md), DR-0532

## Context

Darrell, on a quiz answer in L596 that opened "Spirits are real, and He is stronger": the only spirit that should be capital is the Holy Spirit, and nothing evil is ever capitalized.

## What was measured

The adversary's names were guarded. The word "spirits" was not, so a sentence's opening capital and title case both slipped past. In our own voice: 20 files, among them the titles "Spirits Seek a House", "Rule Your Spirit" and "the Devil", and "the Antichrist" in two lessons.

## Impact

A reader met a capital on an evil thing in the place that says He is stronger.

## Decision

1. In our voice, spirits, demons, devils, principalities and antichrist are lower case everywhere, and a sentence or a title is reworded so that none of them takes a capital.
2. A man's own spirit is lower case, titles included: "Rule Your spirit."
3. The Holy Spirit, His Spirit and the Spirit of Yahweh keep the capital.
4. Quotations are never altered ("the seven Spirits of God", Revelation 5:6), nor is a title someone else gave their own work.

## Verification

`adversary-is-never-capitalized.test.js` scans every source file for it, and is proven to catch the line he read.
