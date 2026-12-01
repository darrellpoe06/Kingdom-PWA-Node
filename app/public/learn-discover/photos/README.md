# Learning Zone photography: replacing a picture

Each picture is named for the slot it fills. Each slot has two files: `<slot>.webp` (the full picture) and `<slot>-w640.webp` (the same picture, 640 wide, for small tiles on a phone). To put in your full-resolution original:

1. Save it **with the same name and the `.webp` extension** in this folder, at least the size below.
2. Make the 640 copy from it: `cwebp -q 86 -resize 640 0 <slot>.webp -o <slot>-w640.webp`
3. Commit both. No code changes.

CI checks that each full file is at least as wide as listed and that the 640 copy is the same picture (`scripts/photo-sharpness-probe.mjs`, `learn-discover-photos.test.js`, DR-1711).

## What is in each slot now (stand-ins, 2026-11-30)

The first package was cropped from the 1024-pixel mockup (311 x 175; the banner 306 x 107) and showed blurry, up to 4.96 times its pixels on a phone. Until your originals arrive, each slot holds an approved lesson cover from `public/learn-thumbs` (its `w1280` and `w640` files, copied byte for byte) whose subject matches the mockup photograph. No new art, no upscaling.

| Slot file | Where it shows | Mockup subject | Stand-in now (lesson cover) | Your original, at least |
|---|---|---|---|---|
| `welcome-banner` | the banner | family outdoors | a 908 x 720 crop of `who-he-is/whohe14-for-ever` (three generations outdoors with an open Bible, every face whole), not resampled up (DR-1747) | 2400 x 840, or any photo cut to about 1.26 : 1 with everyone inside |
| `todays-word` | the open Bible on Today's Word and over the banner | open Bible on a desk | a 704 x 440 crop of `living-lessons/ll188-the-acceptable-year-and-the-whole-counsel` (the open Bible and hands), not resampled up | 1280 x 800 |
| `topic-bible-study-scripture` | Bible Study tile | open Bible on a desk | `living-lessons/ll188-the-acceptable-year-and-the-whole-counsel` (two women at an open Bible) | 1280 x 720 |
| `topic-faith-spiritual-growth` | Faith tile | older man with a Bible on a porch | `made-in-time/mit5-those-who-know-their-god` (man with a Bible on a porch) | 1280 x 720 |
| `topic-mental-emotional-wellness` | Emotional Wellness tile | woman at rest by a lake | `eternal-gospels/ea-gh-stand-on-word` (woman by a lake) | 1280 x 720 |
| `topic-marriage-relationships` | Marriage tile and the marriage series | smiling couple | `living-lessons/ll122-does-she-feel-like-your-favorite-person-...` (smiling couple) | 1280 x 720 |
| `topic-parenting-family` | Parenting tile | father studying with his children | `living-lessons/ll333-heavenly-cheat-codes-life-his-way` (father and daughter with a Bible) | 1280 x 720 |
| `topic-purpose-personal-growth` | Personal Growth tile | man hiking in the mountains | `living-lessons/ll332-give-me-this-mountain` (hiker pointing to a mountain) | 1280 x 720 |
| `topic-money-financial-stewardship` | Money tile | woman at a desk with a budget | `topics/finance` (the finance topic cover) | 1280 x 720 |
| `topic-business-entrepreneurship` | Career & Business tile | shop owners in aprons | `topics/business` (shop owner in an apron) | 1280 x 720 |
| `topic-real-estate-homeownership` | Real Estate tile | family with keys at their house | `topics/realestate` (family at their house) | 1280 x 720 |
| `topic-leadership-ministry` | Leadership tile | pastor with a group | `living-lessons/ll169-pour-it-out-every-seat-...` (elder with a group, Bible in hand) | 1280 x 720 |
| `topic-history-understanding-world` | History tile | group around a map | `topics/history-math` (teacher with children and a globe) | 1280 x 720 |
| `series-overcoming-anxiety` | Overcoming Anxiety series | silver-haired woman, calm | `living-lessons/ll287-spoken-in-the-break-heard-in-the-light` (silver-haired woman) | 1280 x 720 |
| `series-biblical-money-management` | Biblical Money series | woman writing at home | `financing-debt/fin1-the-head-and-the-tail` (woman writing at a desk) | 1280 x 720 |
| `series-identity-purpose` | Identity & Purpose series | woman smiling, thinking | `eternal-torah/ea-gh-made-in-his-image` (woman smiling) | 1280 x 720 |
| `series-walking-in-gods-plan` | the Walking in God's Plan series (its title) | walker on a mountain trail | `eternal-torah/ea-gh-obedience-blessing` (walker on a hillside path) | 1280 x 720 |

Technology uses an existing lesson cover; the Building a Stronger Marriage series shares `topic-marriage-relationships`. Lesson, course and Continue Learning pictures are never in this folder. Converting a JPG or PNG: `cwebp -q 88 original.jpg -o topic-faith-spiritual-growth.webp`. Keep each file under about 400 KB.
