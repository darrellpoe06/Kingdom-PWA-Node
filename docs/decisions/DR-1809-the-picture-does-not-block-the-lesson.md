# DR-1809: The picture does not block the lesson

**Date:** 2026-12-08
**Status:** Accepted
**Tier:** A (the Learn reader on this device; no schema, no door, no money)
**Type:** surface
**Area:** `app/src/components/learn-studio/LessonExperience.jsx`, `lesson-experience.css`
**Sent in by:** Darrell, 2026-12-08, with a screenshot: "Fix this issue... the picture blocks the lessons now!!!!!!!!!!!!!"
**Pairs with:** DR-1729 (the picture with the words), DR-1808

## Context

DR-1729 pinned the lesson's picture under the header while Read Aloud reads, so a child sees the
picture and the sentence together. It turned itself on for the Child and Youth readings.

## What was measured

- His screenshot (a Child reading, the voice playing, 1916 by 1932): the pinned picture is 575
  pixels tall, 30% of the screen. Under the header above it and the reading controls below it, six
  lines of the lesson are left, the last one cut by the controls.
- `LessonExperience.jsx`: `PIN_BY_DEFAULT = ['child', 'youth']` pinned it with no choice made.
- The one switch for it, "Picture on", sits in the lower book bar, below the reading controls. It is
  not on his screen while the voice reads.

## Impact

A reader with the voice on could not see enough of the lesson to follow it, and could not see how
to move the picture out of the way.

## Decision

1. The picture pins only when the reader turns it on. No reading turns it on by itself.
2. A **Picture** chip sits beside Auto-scroll in the reading controls, where the reader's eyes are.
   The choice is kept on the device, as before.
3. When pinned, the picture is at most a fifth of the screen tall (it was 30%).

## Verification

- `app/src/__tests__/the-picture-does-not-block-the-lesson.test.jsx`: three cases. All three fail on
  the components before this change and pass after it.
- Not done: seen on his device. `re-review: 2026-12-10`, read a Child lesson aloud on the phone and
  the tablet, picture off and on.
- A reader who had already tapped "Picture on" keeps it on, now at the smaller size.
