// DR-2423: a lesson opened without pressing play says how long it takes, and a bar moves as the page slides.
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readMinutes, readFraction, readBarWords, readTimeWords } from '../lib/read-time.js';
import ReadBar, { ReadTime } from '../components/learn-studio/ReadBar.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const words = (n) => Array.from({ length: n }, () => 'word').join(' ');

describe('the time and the place, in words', () => {
  it('counts the words at the reader’s level', () => {
    expect(readMinutes([words(2000), words(380)], 'adult')).toBeCloseTo(10);
    expect(readMinutes([words(300)], 'child')).toBeCloseTo(3);
    expect(readTimeWords(10)).toBe('about 10 min to read');
    expect(readTimeWords(0)).toBe('');
  });
  it('is 0 at the top, 1 with the last line in view, and moves between', () => {
    const at = (top) => readFraction({ top, height: 3000, line: 120, viewBottom: 720 });
    expect(at(400)).toBe(0);
    expect(at(120)).toBe(0);
    expect(at(120 - 1200)).toBeCloseTo(0.5);
    expect(at(720 - 3000)).toBe(1);
    expect(at(-9000)).toBe(1);
  });
  it('says the whole time first, then how far and what is left, then the end', () => {
    expect(readBarWords(0, 10)).toBe('about 10 min to read');
    expect(readBarWords(0.4, 10)).toBe('40% · about 6 min left');
    expect(readBarWords(0.96, 10)).toBe('96% · under a minute left');
    expect(readBarWords(1, 10)).toBe('You reached the end');
  });
});

describe('the bar on the page', () => {
  let host;
  let root;
  beforeEach(() => {
    vi.stubGlobal('requestAnimationFrame', (f) => {
      f();
      return 0;
    });
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    vi.unstubAllGlobals();
  });
  it('moves when the page slides, with nothing playing', () => {
    let top = 120;
    const text = { scrollHeight: 0, clientHeight: 0, getBoundingClientRect: () => ({ top, height: 3000 }) };
    act(() => root.render(<ReadBar paragraphs={[words(2380)]} level="adult" textRef={{ current: text }} line={120} />));
    const bar = () => host.querySelector('[role="progressbar"]');
    expect(host.textContent).toBe('about 10 min to read');
    top = 120 - (3000 - (window.innerHeight - 120)) / 2;
    act(() => window.dispatchEvent(new Event('scroll')));
    expect(bar().getAttribute('aria-valuenow')).toBe('50');
    expect(host.textContent).toBe('50% · about 5 min left');
  });
  it('says both times under the title', () => {
    act(() => root.render(<ReadTime paragraphs={[words(2380)]} level="adult" aloud="~17:00" />));
    expect(host.textContent).toBe('About 10 min to read · ~17:00 read aloud');
  });
});

describe('the children’s bar stays in view', () => {
  // A parent with overflow:hidden stops a sticky bar from staying; clip keeps the round corners and lets it.
  it('the kids’ page clips, on every box around the bar', async () => {
    const { readFileSync } = await import('node:fs');
    const css = readFileSync('src/components/kids/kids-zone.css', 'utf8');
    for (const box of ['.kz', '.tz', '.kz-rd']) {
      const rule = css.slice(css.indexOf(`\n${box}{`)).split('}')[0];
      expect(rule, box).toContain('overflow:hidden;overflow:clip');
    }
  });
});
