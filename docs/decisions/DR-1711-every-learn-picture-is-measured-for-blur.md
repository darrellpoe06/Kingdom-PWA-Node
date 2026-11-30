# DR-1711: Every Learn picture is measured for blur

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** A (pictures and their `sizes`/`srcset` on the Learning Zone and Learn Studio; no schema, no lesson, no layout change)
**Type:** fix + gate
**Area:** `app/public/learn-discover/photos/` (17 slots + 17 `-w640` copies, README), `app/src/lib/learn-discover-photos.js`, `app/src/components/learn-discover/LearnDiscover.jsx`, `app/src/components/learn-studio/LearnStudio.jsx` (one `sizes`), `scripts/photo-sharpness-probe.mjs` (new), `scripts/photo-sharpness-known.json` (new), `scripts/fixtures/photo-sharpness-311.webp` (new), `app/src/__tests__/learn-discover-photos.test.js`, `.github/workflows/ci.yml` (layout leg), `app/src/lib/learn-discover-index.json` (re-derived)
**Sent in by:** Darrell, 2026-11-30: "Some of the photos including the new header photo is blurry... fix it."
**Pairs with:** DR-1699 (the Learning Zone and its temporary photography), DR-1686 (the square carousel on a phone), DR-0076 (measure, don't claim; proven to catch), DR-0075 (a why and a re-review date), DR-0323 (coverage is counted)

## Context

DR-1699 shipped the Learning Zone with a photography package cropped from the 1024-pixel mockup and called those files temporary until full-resolution originals arrive. No gate could see blur: jsdom has no pixels, and a small picture passes lint, the tests and the build.

## What was measured

`scripts/photo-sharpness-probe.mjs` on the built dist, at 390 px @3x, 750 px @2.6x and 1280 px @1x: the Learning Zone, Learn home, a course page and a lesson. It measures the rendered box (object-fit applied) times the pixel ratio against the true width of the file the browser chose. It measured 1,485 pictures at each width (1,484 on the tablet).

Before (main, `dc75040`), 34 pictures above 1.25x:

- The banner (`welcome-banner.webp`, 306x107): 4.96x on a phone, 4.06x on a tablet, 2.33x on a laptop.
- Every topic and series slot (311x175): 1.26x to 1.37x on a phone and a tablet. The open Bible was 1.37x on a phone.
- Learn Studio, tablet: the Explore-by-Topic tiles chose the 640 file (`sizes="240px"` for a 4:5 tile that crops a 16:9 cover): 3.0x.
- Learn Studio, source-limited (the 1280 file was already chosen and is the largest the house ships): the square carousel 1.42x (phone) and 2.45x (tablet), a course cover 1.53x (tablet).

The premise "the Learning Zone `sizes` undersizes tablet cards" did not hold when measured. Lesson cards are 166x93 CSS px at 750 px; `280px` over-sized them and downloaded the 1280 file where 640 is sharp (0.67x). It is corrected to what they measure.

## Impact

- Members see sharp Learning Zone photographs at every width: none of its 76 pictures (75 on the tablet) is above 1.25x.
- Phones download less: tiles and cards now take the 640 file, where the old srcset took the 1280 file.
- The Learning Zone shows lesson covers in place of the mockup photographs until Darrell's originals arrive. Each subject is kept where a cover matches it; the README maps each slot.

## Decision

1. **The 17 slots hold the sharpest approved pictures the house has.** Each is a shipped lesson cover (its w1280 and w640, byte for byte) whose subject matches the mockup photograph. `STAND_INS` in the library and the folder README map each one. Today's Word is a 704x440 crop of the open Bible in L188, not resampled up. No new art, no upscaling. Darrell's originals drop in by name: README steps, no code change.
2. **Each slot ships two widths.** `<slot>-w640.webp` and `<slot>.webp`, with a srcset that gives each file's real width. The open Bible over the banner is now the Today's Word picture (`BIBLE_PHOTO = WORD_PHOTO`); the Bible-study tile shows people studying.
3. **`sizes` says what is really drawn** (`PHOTO_SIZES`). It covers the banner, the Bible, the tiles, the series, the lesson cards and the side pictures, and Learn Studio's topic tiles (`(max-width: 760px) 100vw, 330px`).
4. **The probe is a CI gate (layout leg, selftest first).** It fails on any Learning Zone picture above 1.25x. It fails on any picture anywhere where a larger shipped file was offered and not chosen (a sizes mistake). It fails on a srcset that claims more pixels than its file has, and on a `-w640` copy that is not the same picture. A picture outside the Learning Zone drawn above 1.25x, while showing the largest file the house ships, may stand only as an entry in `photo-sharpness-known.json`. Each entry has a ceiling, a why and a re-review date. It fails if one grows or a new one appears.
5. **The banner is Darrell's own family.** He asked to keep a Black family in the header, just sharp ("We like the black family in the header.... just not blurry"), then "Use my family as a foundation". The house holds his family's photo (`games/heritage/family-today.jpg`, 1080 x 856, the Heritage story). It is the banner as it is, not redrawn. Two Canva redraws came back as near copies of the same photo, and he chose the real photo ("A"). Five people sit side by side, more than the mockup's four, so the banner's photo widens. Its fade and the red light move right, and the title column narrows on a phone, so every face stays clear of the title at 390, 750 and 1280. Measured: 0.62x on a phone, 0.98x on a tablet, 0.49x on a laptop. My first phone framing cut his oldest daughter at the left and faded him at the right ("I and my daughter are not fully in the image"). Now, on a phone and a tablet, the photo box takes the photo's own shape and is never cropped at the sides. On a laptop, cover crops only top and bottom. The photo sits above the red light, and the open Bible moves clear of the title. The probe asserts it at each width: the photo's full width is drawn and it ends before the title. Proven to catch: `PROBE_BREAK_CSS` with the earlier framing fails it 3 times.
6. **Stale index re-derived.** `learn-discover-index.json` had drifted from the catalog (`--check` failed on main, so the Relationships-shelf test failed on main). It was re-derived with its own script: 1,040 lessons.

## Verification

- After: the probe exits 0. No Learning Zone picture is above 1.25x at any width; the largest is the banner on a tablet, 0.98x. Four of the six ledger keys hold the 9 source-limited Learn Studio pictures (the two interim-cover keys were not seen this run): the carousel 1.42x and 2.45x, the topic tiles 1.50x (was 3.0x), a course cover 1.53x. All 17 `-w640` copies match their full files.
- Proven to catch: `--selftest-break` serves the 311px file that shipped (`scripts/fixtures/photo-sharpness-311.webp`) for every slot. It reports 82 findings and exits 0 only because they were caught; the run takes 20 s.
- `learn-discover-photos.test.js` (5 cases) reads each WebP header. Every full file is at least its srcset width and every copy is 640. The planted 311px file is below the floor. Each stand-in matches its cover byte for byte. `learn-discover.test.js` 45 of 45 after the re-derive (44 of 45 on main).
- Before/after screenshots at the three widths: the session note.

`re-review: 2027-01-15` (the six ledger keys: ship w1920 covers from the generator's 1920x1088 renders, or Darrell's originals, and delete each entry the probe stops seeing; Darrell's 17 originals replace the stand-ins whenever they arrive).
