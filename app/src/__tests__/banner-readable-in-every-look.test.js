import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

// Two words on the turning banner were painted in one fixed color, so in the two dark looks
// they could not be read (2.16 and 2.55 to 1). A color named as a class is changed by each look.
const src = readFileSync(resolve(process.cwd(), 'src/components/PromoBanners.jsx'), 'utf8');
const css = readFileSync(resolve(process.cwd(), 'src/lib/theme-css.js'), 'utf8');

describe('the turning banner can be read in every look', () => {
  it('paints no word in a color the look cannot change', () => {
    expect(src).not.toMatch(/style=\{\{\s*color:/);
  });
  it('uses only text colors that the dark looks change', () => {
    const inks = [...new Set([...src.matchAll(/ink: 'text-\[(#[0-9A-F]{6})\]'/g)].map((m) => m[1]))];
    expect(inks.length).toBeGreaterThan(0);
    for (const look of ['night', 'midnight'])
      for (const ink of inks) expect(css, `${look} ${ink}`).toContain(`[data-theme="${look}"] .text-\\\\[\\\\${ink}\\\\]{color:`);
  });
});
