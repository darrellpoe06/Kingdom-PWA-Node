# 2026-11-30: the Learning Zone photographs made sharp (DR-1711)

Darrell: "Some of the photos including the new header photo is blurry... fix it."

## Measured before (main `dc75040`)

`node scripts/photo-sharpness-probe.mjs --report` on the built dist. Upscale = rendered box x pixel ratio / the true width of the file chosen.

| Picture | Phone 390 @3x | Tablet 750 @2.6x | Laptop 1280 @1x |
|---|---|---|---|
| Banner (306x107) | 4.96x | 4.06x | 2.33x |
| Open Bible (311x175) | 1.37x | ok | ok |
| Topic tiles (311x175) | ok | 1.36x | ok |
| Series (311x175, 262x175) | 1.26x | 1.31x | ok |
| Learn Studio topic tiles (640 file chosen) | ok | 3.00x | ok |
| Learn Studio carousel (1280, largest shipped) | 1.42x | 2.45x | ok |
| Learn Studio course cover (1280, largest shipped) | ok | 1.53x | ok |

## After

Learning Zone: no picture above 1.25x at any width (largest: the banner on a tablet, 0.88x). Learn Studio topic tiles: 1.50x (source-limited; was 3.00x). The three source-limited cases are in `scripts/photo-sharpness-known.json` with ceilings and `re-review: 2027-01-15`.

## Screenshots (rendered at the device's own pixel ratio)

- Banner: `docs/design/learn-discover/sharpness/phone-banner-before-after.jpg`, `tablet-banner-before-after.jpg`, `desktop-banner-before-after.jpg`
- Topic tiles: `phone-tiles-before-after.jpg`, `tablet-tiles-before-after.jpg`, `desktop-tiles-before-after.jpg`

## Judgment calls

- **Stand-ins by subject.** Each slot's cover was chosen by eye from the 982 approved covers against the mockup photograph's subject (README table). The open Bible has no still-life cover in the library; Today's Word is a crop of L188's open Bible and hands, so it now shows hands on the page, not a desk still life. Darrell's original replaces it by name.
- **The Learn Studio carousel stays square on a phone (DR-1686).** It needs covers larger than 1280; only the generator's 1920x1088 renders (on the NAS) or new art can fix it, so it is ledgered, not hidden.
