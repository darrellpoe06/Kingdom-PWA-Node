// @vitest-environment jsdom
// =============================================================================
// an area link hands over where it goes (DR-1741, finishing DR-1736)
// =============================================================================
// Darrell, 2026-12-01: "Fix all links!!!!!!!!!!!!!!!!!!!!!!!! Obviously!!!!!!!!!!!!"
//
// DR-1736 fixed the COURSE links and named what it had not fixed: the Learning
// Zone's Browse / Record / Downloads links, which open Learn and then POLL the
// DOM for Learn's own tool chip to click it -- 60 tries, 100ms apart, then
// silence. Those chips belong to ChurchLearn (its `onTool`), so there was no
// prop to hand a destination to.
//
// AND THE HINT ROAD CANNOT COVER THEM. `takeLearnAreaHint` is read in a useState
// INITIALIZER (ChurchLearn), so a Learn that is ALREADY MOUNTED behind the
// discovery page never reads it again -- which is exactly the journey a reader
// takes from the Learning Zone. Both roads fail on the same tap.
//
// PROVEN TO CATCH: the first case below posts the destination to a Learn that is
// already on screen. On the old code the area never changes and the assertion
// fails; the hint is deliberately NOT set in these cases, so nothing but the
// handed-over destination can move the reader.
// =============================================================================
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import ChurchLearn from '../components/ChurchLearn.jsx';
import LearnDiscoverEntry from '../components/learn-discover/LearnDiscoverEntry.jsx';
import { ACCESS } from '../components/learn-discover/LearnDiscover.jsx';
import { openLearnArea, AREA_ROUTES } from '../lib/learn-discover-nav.js';
import { requestLearnDestination, takeLearnDestination, resetLearnDestination } from '../lib/learn-destination.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const course = (key, title, n) => ({
  key,
  meta: { title, audience: 'everyone', tagline: '', format: '' },
  schedule: Array.from({ length: n }, (_, i) => ({
    id: `${key}-l${i + 1}`,
    week: i + 1,
    title: `${title} lesson ${i + 1}`,
    anchor: { ref: `John ${i + 1}:1`, theme: 'a theme' },
    bigIdea: 'the idea',
  })),
  sessionFlow: [],
});

describe('the store keeps the two takers apart', () => {
  beforeEach(() => resetLearnDestination());

  it('an area-only destination is NOT swallowed by the place taker', () => {
    // React runs a child's mount effect before its parent's: Learn Studio (the
    // child) looks first. An unfiltered take there would consume the parent's
    // area and the reader would land nowhere -- the very bug being closed.
    expect(requestLearnDestination({ area: 'record' })).toBe(true);
    expect(takeLearnDestination(undefined, { want: 'place' })).toBe(null);
    expect(takeLearnDestination(undefined, { want: 'area' })).toMatchObject({ area: 'record' });
  });

  it('a course destination is NOT taken by the area taker', () => {
    requestLearnDestination({ courseKey: 'healthy-living' });
    expect(takeLearnDestination(undefined, { want: 'area' })).toBe(null);
    expect(takeLearnDestination(undefined, { want: 'place' })).toMatchObject({ courseKey: 'healthy-living' });
  });

  it('an area nobody can land on is refused, not posted and dropped later', () => {
    expect(requestLearnDestination({ area: 'nowhere-specific' })).toBe(false);
    expect(requestLearnDestination({ area: '' })).toBe(false);
    expect(takeLearnDestination()).toBe(null);
  });

  it('every area the discovery page can ask for is one the store accepts', () => {
    for (const route of Object.values(AREA_ROUTES)) {
      resetLearnDestination();
      expect(requestLearnDestination({ area: route.hint })).toBe(true);
    }
  });

  it('the discovery page posts its area with NO document to hunt in', () => {
    resetLearnDestination();
    openLearnArea('record', { openLearn: () => {}, doc: null });
    expect(takeLearnDestination(undefined, { want: 'area' })).toMatchObject({ area: 'record' });
  });

  it('EVERY pill of "Everything in the Learning Zone" names a destination', () => {
    // The five pills in Darrell's screenshot. A pill whose id is not a route is a
    // dead link: openLearnArea posts nothing and the reader lands on Latest.
    expect(ACCESS.map((a) => a.id)).toEqual(['lessons', 'browse', 'record', 'tools', 'downloads']);
    for (const a of ACCESS) {
      resetLearnDestination();
      expect(AREA_ROUTES[a.id]).toBeTruthy();
      openLearnArea(a.id, { openLearn: () => {}, doc: null });
      expect(takeLearnDestination(undefined, { want: 'area' })).toBeTruthy();
    }
  });

});

describe('"Browse All Lessons" goes where it says', () => {
  let host;
  let root;
  beforeEach(() => {
    resetLearnDestination();
    host = document.createElement('div');
    document.body.appendChild(host);
    root = createRoot(host);
  });
  afterEach(() => {
    act(() => root.unmount());
    host.remove();
    resetLearnDestination();
  });

  it('PROVEN TO CATCH: the real button on the real page posts the Browse area', async () => {
    // It used to call toLearn() with no destination at all, so a button naming a
    // place landed the reader on Learn's ordinary first screen (Latest).
    const kjv = { name: 'Matthew', chapters: Array.from({ length: 30 }, () => Array.from({ length: 60 }, (_, i) => `verse ${i + 1}`)) };
    await act(async () => {
      root.render(
        createElement(LearnDiscoverEntry, {
          renderLearn: () => createElement('div', { 'data-testid': 'the-learn' }, 'Learn'),
          search: '',
          richLists: false,
          getBook: async () => kjv,
          places: [],
          now: new Date(2026, 10, 26),
        })
      );
    });
    const btn = host.querySelector('[data-testid="ld-browse-all"]');
    expect(btn).toBeTruthy();
    await act(async () => {
      btn.click();
    });
    expect(takeLearnDestination(undefined, { want: 'area' })).toMatchObject({ area: 'browse' });
  });
});

describe('Learn lands on the area the link named', () => {
  let container;
  let root;
  beforeEach(() => {
    resetLearnDestination();
    window.localStorage.clear();
    window.sessionStorage.clear();
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });
  afterEach(() => {
    act(() => root.unmount());
    container.remove();
    window.localStorage.clear();
    window.sessionStorage.clear();
    resetLearnDestination();
  });
  const mount = () =>
    act(() =>
      root.render(
        createElement(ChurchLearn, {
          course: course('a', 'Learning A.I. The Way', 8),
          extraCourses: [course('b', 'Living Lessons from the Word', 12)],
        })
      )
    );
  const selected = () => container.querySelector('[data-testid="learn-areas"] [aria-selected="true"]');

  it('THE REPORTED CASE: a Learn ALREADY on screen goes to the named area', () => {
    mount();
    expect(selected().id).toBe('learn-area-tab-latest'); // the ordinary landing (DR-1606)
    act(() => {
      requestLearnDestination({ area: 'record' });
    });
    expect(selected().id).toBe('learn-area-tab-record');
  });

  it('a destination waiting before Learn exists is taken on mount', () => {
    requestLearnDestination({ area: 'browse' });
    mount();
    expect(selected().id).toBe('learn-area-tab-browse');
  });

  it('every area the Learning Zone links to actually lands', () => {
    mount();
    for (const route of Object.values(AREA_ROUTES)) {
      act(() => {
        requestLearnDestination({ area: route.hint });
      });
      expect(selected().id).toBe(`learn-area-tab-${route.hint}`);
    }
  });

  it('an ordinary visit is untouched: no destination, no move off Latest', () => {
    mount();
    expect(selected().id).toBe('learn-area-tab-latest');
  });
});
