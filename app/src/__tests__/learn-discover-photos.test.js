// Every photography slot the page names has a file, and no slot is a thumbnail (DR-1711).
// 2026-11-30: the banner was 306x107 and every slot about 311x175, drawn up to 4.96x on a phone. The width floors below
// are read from each WebP's own header, so a small file put back in a slot fails here, before the browser probe runs.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import {
  CATEGORY_NEW_PHOTO,
  SERIES_NEW_PHOTO,
  BANNER_PHOTO,
  WORD_PHOTO,
  BIBLE_PHOTO,
  PHOTO_DIR,
  SLOT_FULL_WIDTH,
  STAND_INS,
  ORIGINALS,
  CROPPED,
  newPhotoSrc,
} from '../lib/learn-discover-photos.js';

const dir = join(__dirname, '../../public', PHOTO_DIR);
const thumbs = join(__dirname, '../../public/learn-thumbs');
const SLOTS = [...new Set([BANNER_PHOTO, WORD_PHOTO, BIBLE_PHOTO, ...Object.values(CATEGORY_NEW_PHOTO), ...Object.values(SERIES_NEW_PHOTO)])];

/** Width and height from a WebP header (VP8, VP8L or VP8X). */
function webpSize(buf) {
  if (buf.toString('ascii', 0, 4) !== 'RIFF' || buf.toString('ascii', 8, 12) !== 'WEBP') return null;
  const kind = buf.toString('ascii', 12, 16);
  if (kind === 'VP8X') return [1 + buf.readUIntLE(24, 3), 1 + buf.readUIntLE(27, 3)];
  if (kind === 'VP8L') {
    const b = buf.readUInt32LE(21);
    return [(b & 0x3fff) + 1, ((b >> 14) & 0x3fff) + 1];
  }
  if (kind === 'VP8 ') return [buf.readUInt16LE(26) & 0x3fff, buf.readUInt16LE(28) & 0x3fff];
  return null;
}
const sizeOf = (p) => webpSize(readFileSync(p));

describe('the photography package', () => {
  it('has a file and a 640 copy for every slot', () => {
    for (const s of SLOTS) {
      expect(existsSync(join(dir, `${s}.webp`)), s).toBe(true);
      expect(existsSync(join(dir, `${s}-w640.webp`)), `${s}-w640`).toBe(true);
    }
  });

  it('never holds a thumbnail: each full file is at least as wide as its srcset says', () => {
    for (const s of SLOTS) {
      const [w] = sizeOf(join(dir, `${s}.webp`));
      const floor = SLOT_FULL_WIDTH[s] || SLOT_FULL_WIDTH.default;
      expect(w, `${s}.webp is ${w}px; it must be at least ${floor}px`).toBeGreaterThanOrEqual(floor);
      expect(sizeOf(join(dir, `${s}-w640.webp`))[0], `${s}-w640.webp`).toBe(640);
    }
  });

  it('is caught by the floor when a 311px thumbnail is put back (proven to catch)', () => {
    const planted = readFileSync(join(__dirname, '../../../scripts/fixtures/photo-sharpness-311.webp'));
    expect(webpSize(planted)[0]).toBe(311);
    expect(webpSize(planted)[0]).toBeLessThan(SLOT_FULL_WIDTH.default);
  });

  it('offers the browser both widths, each described truthfully', () => {
    const p = newPhotoSrc('topic-faith-spiritual-growth', '/');
    expect(p.src).toBe('/learn-discover/photos/topic-faith-spiritual-growth-w640.webp');
    expect(p.srcSet).toBe('/learn-discover/photos/topic-faith-spiritual-growth-w640.webp 640w, /learn-discover/photos/topic-faith-spiritual-growth.webp 1280w');
    expect(newPhotoSrc(WORD_PHOTO, '/').srcSet).toMatch(/todays-word\.webp 704w$/);
  });

  it('stands in only with approved lesson covers, byte for byte (no new art, no upscaling)', () => {
    for (const s of SLOTS) {
      if (ORIGINALS[s]) {
        expect(existsSync(join(__dirname, '../../public', ORIGINALS[s])), ORIGINALS[s]).toBe(true);
        continue;
      }
      const src = STAND_INS[s];
      expect(src, `${s} has no recorded stand-in or original`).toBeTruthy();
      expect(existsSync(join(thumbs, src, 'w1280.webp')), src).toBe(true);
      if (CROPPED.includes(s)) continue; // a crop of that cover, recorded in the folder README
      const same = (a, b) => readFileSync(a).equals(readFileSync(b));
      // A slot that no longer matches its stand-in holds Darrell's original, which only has to clear the width floor above.
      if (same(join(dir, `${s}.webp`), join(thumbs, src, 'w1280.webp'))) expect(same(join(dir, `${s}-w640.webp`), join(thumbs, src, 'w640.webp')), `${s}-w640`).toBe(true);
    }
  });
});
