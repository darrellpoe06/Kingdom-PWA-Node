# DR-2031 — The Learn home opens on its tools, with Latest showing

- **Date:** 2026-12-17
- **Status:** Accepted
- **Tier:** A
- **Type:** Decision
- **Area:** Learn (new look home)
- **Sent in by:** Darrell, 2026-12-17
- **Pairs with:** DR-1606, DR-1674, DR-1686, DR-0076

## Context

Darrell, 2026-12-17, with a screenshot of Every Learn Tool open on Latest:
every Lessons door should open on this, the newest lessons in order.

## What was measured

DR-1606 already opens Learn on the Latest tool, and its test passes. But on
the new look's home the tools sat in one panel, shut, at the foot of the
page, under the shelves, the record and the topics
(`LearnStudio.jsx`, `ToolsPanel`). A reader arriving saw none of it without
scrolling down and opening the panel.

## Impact

The decided landing was true in state and hidden on the screen.

## Decision

On the Learn home the tools panel is first and open, so every door to Learn
lands on Latest in view, with each lesson's Continue and Play. A course page
keeps its own tools panel shut under its lessons, as before. DR-1606 stands
unchanged: each visit opens on Latest; a link may still ask for one tool once.
A reader's last lesson is kept where it was: the Continue tool and the
Continue button on its row.

## Verification

`learn-functions-in-new-look.test.jsx` proves the home panel is open and
comes before the record, and that a course page's panel is shut.

re-review: 2026-12-19 — see it on a phone on the live site.
