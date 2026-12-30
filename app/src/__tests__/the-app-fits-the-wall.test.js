// The app on the church's wall (DR-2535): the whole picture shows, the words are big enough, and nobody else's screen moves.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { bigScreenScale, screenScaleHere, BIG_SCALE } from '../lib/big-screen.js';

const at = (innerWidth, innerHeight, pathname, search = '') => screenScaleHere({ innerWidth, innerHeight, location: { pathname, search } });
const css = (f) => readFileSync(new URL(f, import.meta.url), 'utf8');

describe('how big the words are', () => {
  it('grows on the wall, in the church app', () => {
    expect(at(2560, 1440, '/lovecorner/app/')).toBe(BIG_SCALE);
    expect(at(2560, 1300, '/lovecorner/app/')).toBe(BIG_SCALE); // the browser's own bars take some of the height
  });
  it('moves no phone, laptop or everyday desktop screen', () => {
    for (const [w, h] of [
      [412, 915],
      [820, 1180],
      [1280, 720],
      [1920, 1080],
      [2560, 1000],
    ])
      expect(at(w, h, '/lovecorner/app/')).toBe(1);
  });
  it('moves no other app, on any screen', () => {
    for (const p of ['/poetech-app/', '/properties/app/', '/moore/app/', '/tlc/app/']) expect(at(2560, 1440, p)).toBe(1);
  });
  it('says 1 where there is nothing to measure', () => {
    expect(screenScaleHere(null)).toBe(1);
    expect(bigScreenScale()).toBe(1);
  });
});

describe('the pictures', () => {
  it("the Bishop's picture is sized by the height of the screen on a big one", () => {
    expect(css('../index.css')).toMatch(/\.is-leader-ph\{width:auto;height:clamp\([^}]*100svh/);
  });
  it('the Kids Zone picture is never a strip of eyes', () => {
    expect(css('../components/kids/kids-zone.css')).toMatch(/min-width:720px\)\{\.kz-heroimg\{width:auto[^}]*aspect-ratio:1400\/776/);
  });
});
