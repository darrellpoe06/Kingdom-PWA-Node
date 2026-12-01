// Darrell 2026-11-30, on L345 The Mirror (no cover picture yet): "Will not move... why would it not work
// nor play nor allow any buttons to work?" The empty stand-in for a missing cover is position:absolute;
// inset:0. Inside the Read page's hero, which was not a positioned box, it spread over the whole lesson
// and took every tap and scroll. Measured in a real browser: elementFromPoint at Read Aloud's centre
// returned div.le-read-hero-img.le-img--empty. These two rules are the fix; this test keeps both.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const CSS = readFileSync(join(process.cwd(), 'src/components/learn-studio/lesson-experience.css'), 'utf8');
const rule = (sel) => {
  const at = CSS.indexOf(`${sel} {`);
  return at < 0 ? '' : CSS.slice(at, CSS.indexOf('}', at));
};

describe('a lesson with no cover picture still takes every tap', () => {
  it('the empty cover stand-in never takes a tap', () => {
    expect(rule('.le-img--empty')).toMatch(/pointer-events:\s*none/);
  });
  it('the Read hero is the box the stand-in is measured against, so it cannot spread over the lesson', () => {
    expect(rule('.le-read-hero')).toMatch(/position:\s*relative/);
  });
});
