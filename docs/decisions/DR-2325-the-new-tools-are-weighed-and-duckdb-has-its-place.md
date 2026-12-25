# DR-2325 — New tools are weighed by five questions, and DuckDB has its place

- **Status:** Accepted
- **Date:** 2026-12-24
- **Declared by:** Darrell
- **Extends:** DR-2172 (the lesson from the same video), DR-2190 (do we use Rust), DR-2326 (the request that was lost)

## Context

Darrell sent a video about DuckDB, a small database that runs inside a program or a browser, and checked that it should also be built into the app. The lesson was built. Asked again: "How do we build, and do we build using the new technologies that are more beneficial and more security rich?"

## What was measured

| What a phone would download | On disk | Sent, compressed (gzip) |
| --- | --- | --- |
| DuckDB for the browser, 1.32.0 | 34.2 MB | 7.6 MB |
| SQLite for the browser, 3.55.0 | 0.9 MB | 0.4 MB |

- The app already keeps data in the browser, in IndexedDB, and runs WebAssembly for voice.
- No DuckDB and no SQLite is in the app or on the NAS code today.

## Impact

A tool chosen because it is new costs every phone. A good tool never weighed costs us too.

## Decision

1. **Five questions before a new tool goes in:** does the work stay on the person's device or our NAS; is it free and open, and kept by more than one company; what does it weigh on a phone, measured; what does it let us remove or do that we cannot now; can we take it out again.
2. **DuckDB belongs on the NAS first,** for the heavy counting: years of bank lines, every property at once, usage. Nothing is added to a phone and no data leaves the house.
3. **In the browser, only when somebody opens a report that needs it,** never in the app's first load.
4. **It does not replace the live database.** Who may see what is decided there, and neither tool does that for many people at once.
5. **Neither is a lock.** A database on a phone is as private as the phone. What must be locked stays in the app's own encrypted store.

## Verification

Sizes from the published packages. First build: the NAS money report, side by side with today's numbers to the cent before anything reads it. Re-review 2027-01-07.
