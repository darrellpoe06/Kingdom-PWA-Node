// @vitest-environment jsdom
// Darrell, 2026-12-01 and again 2026-12-28: a row of cards opens to show all of it. The first time it was built on one page and
// tested on one page, so a newer page was made without it and nothing said so. This looks at every page (DR-2490).
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { readdirSync, readFileSync } from 'node:fs';
import { CardRow } from '../components/OpenRow.jsx';
import { OPEN_ROWS_KEY } from '../lib/open-rows.js';
import { controlsIn, gone } from '../../../scripts/controls-kept.mjs';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
afterEach(() => {
  if (root) act(() => root.unmount());
  root = null;
  box?.remove();
  localStorage.clear();
});
const files = (dir, end) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((d) =>
    d.name === '__tests__' ? [] : d.isDirectory() ? files(`${dir}/${d.name}`, end) : d.name.endsWith(end) ? [`${dir}/${d.name}`] : []
  );

// These slide and are not rows of cards to choose from. Each says why.
const NOT_CARDS = {
  'le-levels': 'the reading levels, a control bar that fits',
  'le-bookbar': 'the reader’s own bar',
  'cc-grid': 'a calendar: seven days stay seven across',
  'ls-mini-list--shelf': 'has its own Show all',
};
const ROW_FILES = {
  'modules/properties/Storefront.jsx': 'the small pictures under the large one; every picture also opens full screen',
  'components/SpacePhotoConsole.jsx': 'the frames being worked on, one at a time',
  'components/ChromeDock.jsx': 'the reader’s own bar',
  'components/shared.jsx': 'the tabs, which carry ALL',
};

describe('every row of cards that slides also opens', () => {
  it('in every style sheet and on every page', () => {
    const sliding = new Set(
      files('src', '.css').flatMap((f) => [...readFileSync(f, 'utf8').matchAll(/\.([a-z][\w-]*)\s*\{[^{}]*overflow-x:\s*(?:auto|scroll)/g)].map((m) => m[1]))
    );
    expect(sliding.size, 'the reader finds them').toBeGreaterThan(3);
    const bad = [];
    for (const f of files('src', '.jsx')) {
      const s = readFileSync(f, 'utf8');
      const opens = /useOpenRow|<CardRow|<OpenRow|ld-tiles-all/.test(s);
      for (const c of sliding) if (!NOT_CARDS[c] && new RegExp(`className=[^>]*['"\`\\s]${c}['"\`\\s$]`).test(s) && !opens) bad.push(`${f}: .${c}`);
      if (/className=["{`][^"`]*\bflex\b[^"`]*overflow-x-auto/.test(s) && !opens && !ROW_FILES[f.slice(4)]) bad.push(`${f}: a flex row that slides`);
    }
    expect(bad, 'a row people have to slide, with no View all: use CardRow (components/OpenRow.jsx)').toEqual([]);
  });
  it('the page he reads lessons on has it, and holds none back', () => {
    const s = readFileSync('src/components/learn-studio/LearnStudio.jsx', 'utf8');
    expect(s).toMatch(/<OpenRow n=\{items\.length\}/);
    const home = readFileSync('src/lib/learn-presentation/presentation.js', 'utf8');
    const lists = home.slice(home.indexOf('const continueLearning'), home.indexOf('const shelves = SHELVES'));
    expect(lists, 'View all of 12 is not all').not.toContain('slice(0, 12)');
  });
  it('opens, says how many, opens the others with it, and is remembered', () => {
    box = document.createElement('div');
    document.body.append(box);
    root = createRoot(box);
    const cards = [1, 2, 3].map((n) => createElement('b', { key: n }, n));
    const row = (what) => createElement(CardRow, { key: what, what, slides: 'slides', wraps: 'wraps' }, cards);
    act(() => root.render(createElement('div', null, row('one'), row('two'))));
    expect(box.querySelectorAll('.slides')).toHaveLength(2);
    const b = box.querySelector('[data-testid="open-row"]');
    expect(b.textContent).toBe('View all 3');
    act(() => b.click());
    expect(box.querySelectorAll('.wraps')).toHaveLength(2);
    expect(localStorage.getItem(OPEN_ROWS_KEY)).toBe('1');
    act(() => b.click());
    expect(box.querySelectorAll('.slides'), 'and it slides again').toHaveLength(2);
  });
});

describe('what people can tap stays', () => {
  it('PROVEN TO CATCH: a control that is gone is named, unless it is written down', () => {
    const was = controlsIn('<b data-testid="view-all" /><i aria-label={`Name for ${x}`} />');
    const now = controlsIn('<b data-testid="see" />');
    expect(gone(was, now)).toEqual(['Name for …', 'view-all']);
    expect(
      gone(was, now, [
        { name: 'view-all', why: 'y', now: 'z' },
        { name: 'Name for …', why: '' },
      ])
    ).toEqual(['Name for …']);
  });
  it('is run on every change', () => {
    expect(readFileSync('../.github/workflows/ci.yml', 'utf8')).toContain('scripts/controls-kept.mjs');
  });
});
