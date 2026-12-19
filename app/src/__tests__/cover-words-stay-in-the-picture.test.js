// =============================================================================
// The words painted on a lesson's picture stay in the picture at every text size
// =============================================================================
// Darrell 2026-12-19, at Big Print on the Fold: "Big print makes the titles
// leave their habits!!!!" The cover headline (Learn Studio's .ls-headline) is
// painted on the photograph; the lesson's readable title sits under the card
// and grows with the text size. Sized in rem, the painted words grew too while
// the picture kept its width, and their lines do not wrap, so they ran out of
// the frame (measured in Chromium, 820px cards: 0px over at Normal, 20px at Big
// Print). Every headline size is written in --ts-fixed (one rem as it is at
// Normal, DR-1011): identical at Normal, and fixed at every other size.
// jsdom cannot lay out, so this pins the unit; the geometry was measured.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const CSS = readFileSync(join(process.cwd(), 'src/components/learn-studio/learn-studio.css'), 'utf8');

// Every rule whose selector names an .ls-headline size, with its font-size.
function headlineSizes(css) {
  const out = [];
  const re = /([^{}]*\.ls-headline--[a-z]+[^{}]*)\{([^{}]*)\}/g;
  let m;
  while ((m = re.exec(css))) {
    const fs = /font-size:\s*([^;]+);/.exec(m[2]);
    if (fs) out.push({ selector: m[1].trim().split('\n').pop().trim(), size: fs[1].trim() });
  }
  return out;
}

describe('PROVEN TO CATCH: the cover words hold their size while the reading text grows', () => {
  it('finds the card, cover and hero headline sizes (desktop and phone)', () => {
    const sizes = headlineSizes(CSS);
    for (const k of ['card', 'cover', 'hero']) expect(sizes.filter((s) => s.selector.includes(`ls-headline--${k}`)).length, k).toBeGreaterThanOrEqual(2);
  });

  it('no headline size is written in plain rem (rem grows with the text size)', () => {
    for (const { selector, size } of headlineSizes(CSS)) {
      // A rem inside var(--ts-fixed, 1rem) is the fallback, not the size.
      const bare = size.replace(/var\(--ts-fixed,\s*1rem\)/g, '');
      expect(bare, `${selector}: ${size}`).not.toMatch(/\d(\.\d+)?rem/);
      expect(size, selector).toMatch(/--ts-fixed/);
    }
  });
});
