// @vitest-environment node
// =============================================================================
// Selected text is readable on every theme (Darrell 2026-12-19, accessibility)
// =============================================================================
// On the 1 Enoch reader a selected verse showed pale text on a pale lavender
// wash, MEASURED 1.13:1 against the 4.5:1 WCAG AA floor, because the app set no
// ::selection and the phone browser painted its own over the page's pale
// Midnight text. Selection now sets both background and text colour per theme.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const css = readFileSync(join(process.cwd(), 'src/index.css'), 'utf8');

const lum = (hex) => {
  const h = hex.replace('#', '');
  const [r, g, b] = [0, 2, 4].map((i) => parseInt(h.slice(i, i + 2), 16) / 255)
    .map((c) => (c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4));
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
export const contrast = (a, b) => {
  const [hi, lo] = [lum(a), lum(b)].sort((x, y) => y - x);
  return (hi + 0.05) / (lo + 0.05);
};
const pair = (selector) => {
  const re = new RegExp(`${selector.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}[^{]*\\{([^}]*)\\}`);
  const body = (css.match(re) || [])[1] || '';
  return {
    bg: (body.match(/background-color:\s*(#[0-9A-Fa-f]{6})/) || [])[1],
    fg: (body.match(/(?:^|[\s;])color:\s*(#[0-9A-Fa-f]{6})/) || [])[1],
  };
};

describe('selected text clears WCAG AA on every theme', () => {
  const light = pair('::selection {');
  const dark = pair('[data-theme="night"] ::selection');
  it('light themes set BOTH colours and clear 4.5:1', () => {
    expect(light.bg && light.fg).toBeTruthy();
    expect(contrast(light.bg, light.fg)).toBeGreaterThanOrEqual(4.5);
  });
  it('Midnight and Night set BOTH colours and clear 4.5:1', () => {
    expect(dark.bg && dark.fg).toBeTruthy();
    expect(contrast(dark.bg, dark.fg)).toBeGreaterThanOrEqual(4.5);
  });
  it('selection is never true red (the Blood, DR-0099)', () => {
    for (const c of [light.bg, dark.bg]) {
      const [r, g, b] = [1, 3, 5].map((i) => parseInt(c.slice(i, i + 2), 16));
      expect(r > 170 && g < 60 && b < 60).toBe(false);
    }
  });
  it('PROVEN TO CATCH: the pale-lavender pair that was shown is under the floor', () => {
    expect(contrast('#DAD0F2', '#E6E1D8')).toBeLessThan(4.5);
  });
});
