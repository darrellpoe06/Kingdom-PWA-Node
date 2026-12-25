// How the Bible came to us, on the timeline (DR-2355): in order, every line with
// its weight AND its limit, every reference real, reachable from Learn and the Bible.
import { describe, it, expect, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import HowTheBibleCame from '../components/HowTheBibleCame.jsx';
import BiblicalTimeline from '../components/BiblicalTimeline.jsx';
import { BIBLE_CAME, WITNESS_KINDS, AS_HISTORY, thousandYears } from '../lib/how-the-bible-came.js';
import { corpusText } from './helpers/living-lesson-gate.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
afterEach(() => {
  act(() => root && root.unmount());
  if (box) box.remove();
  root = null;
});
const mount = (el) => {
  box = document.createElement('div');
  document.body.appendChild(box);
  root = createRoot(box);
  act(() => root.render(el));
};
const tap = (el) => act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const button = (re) => [...box.querySelectorAll('button')].find((b) => re.test(b.textContent));

describe('how the Bible came to us', () => {
  it('runs in order and no line leaves off its weight or its limit', () => {
    const years = BIBLE_CAME.map((e) => e.sort);
    expect(years).toEqual([...years].sort((a, b) => a - b));
    for (const e of BIBLE_CAME) {
      for (const f of ['name', 'when', 'found', 'what', 'weight', 'limit', 'source']) expect(String(e[f]).length, `${e.id}.${f}`).toBeGreaterThan(3);
      expect(WITNESS_KINDS.map((k) => k.id)).toContain(e.kind);
      for (const r of e.refs) expect(corpusText(r), `${e.id} ${r}`).toBeTruthy();
    }
  });
  it('the thousand years are worked out from the dates', () => {
    expect(thousandYears()).toEqual({ toAleppo: 1054, toLeningrad: 1132 });
  });
  it('does not claim that a stone proves the resurrection, and is fair to historians', () => {
    expect(AS_HISTORY.join(' ')).toMatch(/cannot prove the resurrection/);
    expect(AS_HISTORY[0]).toMatch(/Many historians use the Bible/);
    expect(BIBLE_CAME.find((e) => e.id === 'pilate').limit).toMatch(/resurrection/);
  });
  it('opens, narrows to one kind and shows a line whole', () => {
    mount(createElement(HowTheBibleCame));
    expect(box.querySelectorAll('[data-line]')).toHaveLength(0);
    tap(button(/How the Bible came to us/));
    expect(box.querySelectorAll('[data-line]')).toHaveLength(BIBLE_CAME.length);
    tap(button(/^A stone that agrees$/));
    expect(box.querySelectorAll('[data-line]')).toHaveLength(BIBLE_CAME.filter((e) => e.kind === 'stone').length);
    tap(button(/^All of them$/));
    tap(button(/Great Isaiah Scroll/));
    expect(box.textContent).toContain('Why it counts:');
    expect(box.textContent).toContain('What it cannot settle:');
    expect(box.textContent).toContain('2,600');
  });
  it('is on The Whole Story and in the Bible itself', () => {
    mount(createElement(BiblicalTimeline));
    expect(box.querySelector('[data-testid="how-the-bible-came"]')).toBeTruthy();
    expect(readFileSync(join(__dirname, '../components/BibleReader.jsx'), 'utf8')).toMatch(/<HowTheBibleCame \/>/);
  });
});
