# DR-2465 — The Academy has an administration screen on real records

- **Status:** Accepted
- **Date:** 2026-12-28
- **Declared by:** Darrell (Phase 2 brief: administration on real data with little daily manual work)
- **Extends:** DR-2463

## Context

Lessons could not be loaded and access could not be given: the administration page showed made-up numbers. Lesson text must never go into the public repository.

## What was measured

- Rendered and unit tests with a stubbed client: an administrator sees the students; an account the server does not call an administrator sees nothing; a quiz whose answers fail to save stays a draft; a file whose record fails is removed.
- Gates and lint.

## Decision

1. The administration page reads and writes the Academy's own tables as the signed-in administrator. No new database permission is added.
2. Draft lessons can be made from the book's section headings. Text, files and quizzes are entered there and go to the database and the private bucket only.
3. It gives and removes course access and withdraws certificates, each removal after a confirmation.
4. It shows counts from real records and no sales figures until payments exist.

## Impact

One screen changes, for stewards only. No database change.

## Verification after merge

Confirm the deploy ran on the merged commit and site-health is green.

## Gaps

| Gap | Owner | Next |
| --- | --- | --- |
| Not walked against the live server, including a large file upload | owner | open: load one lesson and one audio file; re-review: 2027-01-11 |
| Prices, products, orders, refunds, discount codes and email are not on the screen | agent | open: with the bookstore and Square; re-review: 2027-01-11 |
