# DR-1871: The per-file Living Lessons ride their own chunk

**Date:** 2026-12-15
**Status:** Accepted
**Tier:** B (a build-chunk boundary on the deploy path; DR-0107 asks the deploy be proven, and the proof is below)
**Type:** decision
**Area:** `app/vite.config.js` (manualChunks: one line routed to a new chunk name)
**Pairs with:** DR-0595 (the 25 MiB Pages cap and the asset-size guard), DR-0675 (Who He Is in its own file), DR-1214 (the manifests held once), DR-1462 (a new Living Lesson is its own file), DR-0107 (prove the deploy)

## Context

`asset-size-guard` failed on lesson PR #3073 (L388): `dist/assets/living-lessons-*.js` measured 24.03 MiB against a 24.00 MiB guard line (Cloudflare Pages refuses files over 25.00 MiB). The one `living-lessons` chunk carried both `living-lessons-class.js` (21 MB of source) and the 79 per-file lessons (4.3 MB). Every new lesson grows it, so the next lesson after L388 would have hit the same wall.

## Decision

The per-file lessons (`living-lessons-per-file.js` and `living-lessons/ll*.js`) now land in their own chunk, `living-lessons-files`. The class file keeps `living-lessons`. Load order is unchanged: both chunks are modulepreloaded from `index.html`, and the import runs one way only (the class imports the per-file module; no lesson file imports back), so the split adds no cycle.

## What was measured

| what | before (CI run 49419489379) | after (local `vite build`) |
| --- | --- | --- |
| `living-lessons` chunk | 24.03 MiB, FAIL | 20.07 MiB |
| `living-lessons-files` chunk | n/a | 3.96 MiB |
| `asset-size-guard dist` | FAIL | PASS |

The built app was served with `vite preview` and opened in Chromium. Both chunks returned HTTP 200, the page rendered with no page error, the new chunk imported cleanly in the browser, and its text carries L388. The first local run had no Supabase settings and stopped at `supabaseUrl is required`, the same on any build without them; the second used placeholder values.

## Impact

Lesson PRs stop failing the size guard, and the per-file chunk grows by about 50 KB per lesson, leaving about 20 MiB of headroom. A reader downloads the same bytes in two files instead of one.

## Verification

`node scripts/asset-size-guard.mjs dist`: FAIL in CI, PASS after. The deploy proof (DR-0107) is a real deploy run on the merge SHA. `re-review: 2027-03-15` for the class chunk, which still grows only if `living-lessons-class.js` is edited.
