// The marker pens read in every look, and coloring a verse never erases a word highlight (DR-2427).
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { HIGHLIGHT_STYLES, addSpan, emptyHighlights, getSpans, setMark, cycleMark, getMark } from '../lib/scripture-highlights.js';

const css = readFileSync(resolve(process.cwd(), 'src/lib/theme-css.js'), 'utf8');
const vars = (re) => Object.fromEntries([...css.match(re)[1].matchAll(/(--[\w-]+):(#[0-9A-Fa-f]{6})/g)].map((m) => [m[1], m[2]]));
const DARK = { ...vars(/\[data-theme="midnight"\],\[data-theme="night"\]\{(--hl-on[^}]*)\}/), ...vars(/\[data-theme="midnight"\]\{(--voice-red[^}]*)\}/) };
const VOICES = {
  '--voice-red': '#B01E1E',
  '--voice-prophet': '#1F5AA6',
  '--voice-wisdom': '#2F6B33',
  '--voice-mary': '#6B21A8',
  '--voice-woman': '#9D174D',
  '--voice-cold': '#5A5570',
};
const lum = (h) => {
  const c = [1, 3, 5].map((i) => parseInt(h.slice(i, i + 2), 16) / 255).map((v) => (v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4));
  return 0.2126 * c[0] + 0.7152 * c[1] + 0.0722 * c[2];
};
const ratio = (a, b) => {
  const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p);
  return (x + 0.05) / (y + 0.05);
};
const say = (v, dark) => {
  const m = String(v).match(/var\((--[\w-]+), (#[0-9A-Fa-f]{6})\)/);
  return m ? (dark ? DARK[m[1]] || m[2] : m[2]) : v;
};
const pens = HIGHLIGHT_STYLES.filter((s) => s.kind === 'highlighter');

describe('the word highlights stay', () => {
  it('coloring, cycling or clearing a whole verse keeps every word highlight', () => {
    let s = addSpan(emptyHighlights(), 'Ruth 1:16', 0, 7, 'gold');
    s = setMark(s, 'John 1:1', 'mint');
    s = cycleMark(s, 'John 1:2');
    s = setMark(s, 'John 1:1', 'none');
    expect(getSpans(s, 'Ruth 1:16')).toEqual([{ start: 0, end: 7, style: 'gold' }]);
    expect(getMark(s, 'John 1:1')).toBe('none');
  });
});

describe('the marker', () => {
  it('every pen it had is here, and the red one', () => {
    expect(pens.map((p) => p.key)).toEqual(['gold', 'rose', 'mint', 'aqua', 'lilac', 'blood']);
    for (const p of pens) expect(p.css.boxDecorationBreak).toBe('clone');
  });
  for (const dark of [false, true]) {
    const page = dark ? ['#000000', '#1E1213'] : ['#FFFFFF', '#FAF8F4'];
    it(`reads in ${dark ? 'the dark' : 'the light'} looks: words on every pen, and every ink on the page`, () => {
      for (const p of pens) {
        const bg = say(p.css.backgroundColor, dark);
        expect(ratio(say(p.css.color, dark), bg), `${p.key} words`).toBeGreaterThanOrEqual(7);
        for (const [v, day] of Object.entries(VOICES))
          expect(ratio(dark ? DARK[v] : day, bg), `${v} on ${p.key}`).toBeGreaterThanOrEqual(v === '--voice-red' ? 1 : 4);
        expect(ratio(say(p.css['--voice-red'], dark), bg), `His words on ${p.key}`).toBeGreaterThanOrEqual(4.5);
      }
      for (const s of HIGHLIGHT_STYLES.filter((x) => x.kind !== 'highlighter' && x.key !== 'crimson'))
        for (const bg of page) expect(ratio(say(s.css.color, dark), bg), `${s.key} on ${bg}`).toBeGreaterThanOrEqual(4.5);
    });
  }
});
