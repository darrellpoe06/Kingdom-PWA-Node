# 2026-12-08 -- two lessons landing never meet in the discover index

The narrative behind **DR-1825** (README rule 6: the record is a record; the
session note carries the story).

## Why

The discover index was one 2.8 MB line. Every lesson that landed on main put
every other open lesson PR into a conflict GitHub cannot resolve (its merge
runs no driver). Each re-merge restarted about an hour of CI, so #3041 (ll369)
and #3048 (ll371) were re-merged four times on 2026-12-08 and never found a
quiet hour. Darrell: "Split the discover index per line now", and, mid-build,
"Always testing beforehand standard operating procedures... Ways and
documentation". So every design below was tried on the real branches first.

## What each try measured

1. **Plain per-line split.** Merged sov110 against ll371: **17 conflicts.**
   Cause: each lesson's search words are ranked by rarity across the whole
   catalog, so one new lesson re-ranked ~750 other lines.
2. **Pinned rarity table + a stored place `o` per lesson.** Merged clean, and
   was WRONG: inserting a lesson shifts the place of every later sibling; two
   PRs making the same shift merge silently, and ll376 kept 368 where a fresh
   regeneration says 369. A clean merge is not a correct merge.
3. **Natural id order.** Wrong premise: catalog order is hand-curated (ll61
   comes before ll60) and the week is position+1 in every course (1091 of 1091
   measured), so neither is intrinsic to a lesson.
4. **v3 (shipped).** Rarity snapshot committed; no totals, no week, no place on
   a lesson line; catalog order in its own `order` section, one entry per line;
   lesson lines sorted by sha1(id); the reader rebuilds week, course `n` and
   `counts`.

## v3 evidence

- Restored index equals main's (sorted keys): 1091 lessons, order, weeks, course
  counts, totals. Short links 1091/1091 identical.
- Real PRs #3041, #3048, #3060 each change 2 index lines. Every pair merges with
  0 conflicts; all three together: 0 conflicts, and `--check` says current.
- The new test goes 5 red of 7 against main's one-line file (proven to catch).

## The Way this leaves

A change to how a shared generated file merges is tried on real branches, and
the merged result is compared to a fresh regeneration, before it is built.
