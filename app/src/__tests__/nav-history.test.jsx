// nav-history — proof that real browser BACK/FORWARD returns to the prior view.
//
// Verification Doctrine (DR-0076): the claim "Back goes to the last page" is not
// accepted on the agent's word — it is proven here two ways.
//   1. The pure URL <-> location helpers round-trip deterministically (deep-link
//      correctness), including backward-compat with legacy ?view=engagement links.
//   2. A real render harness wires useBrowserHistoryNav to live state, NAVIGATES
//      (overview -> about -> church), then fires popstate (what the browser does
//      on Back) and asserts the view reverts to the EXACT prior view — and that
//      the detail-level primitives (useHistoryToggle / useHistoryValue) unwind a
//      level at a time.
// React 18 act() environment flag — silences the "not configured to support
// act(...)" warning and makes state flushes deterministic in the harness tests.
globalThis.IS_REACT_ACT_ENVIRONMENT = true;
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { createElement, useState } from 'react';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  serializeNav, parseNav, navKey, initialBooksView, VALID_BOOKS_SUBS, VALID_VIEWS,
  useBrowserHistoryNav, useHistoryToggle, useHistoryValue,
  initialChurchView, VALID_CHURCH_SUBS, PRESERVED_PARAMS,
} from '../lib/nav-history.js';

// ── the two-lists guard (DR-0296's remainder, closed) ───────────────────────
// VALID_VIEWS says it "mirrors getInitialView()'s VALID list in the shell." It
// did not: 15 of the shell's 30 views were missing from it, so parseNav dropped
// half the app's tabs to `overview`, the seed's sameUrl check disagreed with the
// booted view, and the URL was rewritten on arrival — taking every query param
// that is not view/sub/PRESERVED_PARAMS with it.
//
// A comment claiming two lists match is not a mechanism. This derives the
// shell's list from source and fails on any future drift, in either direction.
describe('VALID_VIEWS really does mirror the shell', () => {
  const shell = readFileSync(
    join(dirname(fileURLToPath(import.meta.url)), '..', 'poe-financial-mvp-v28.jsx'), 'utf8');
  // The shell's views are its RENDER BRANCHES (`view === 'x'`), not a list it
  // keeps: since 2026-11-05 (DR-1330 D1) the shell reads VALID_VIEWS from this
  // module instead of holding a second copy — the two copies had drifted and
  // ?view=study / ?view=moore fell through to the Overview on every deep link.
  const shellViews = [...new Set([...shell.matchAll(/view === '([a-z-]+)'/g)].map((m) => m[1]))];

  it('found the shell’s render branches to compare against, and the shell keeps no second list', () => {
    expect(shellViews.length).toBeGreaterThan(20);
    expect(shellViews).toContain('overview');
    expect(shell).not.toMatch(/const VALID = \[/);
    expect(shell).toMatch(/return parseNav\(window\.location\.search\)\.view;/);
  });

  it('every view the shell routes is known to parseNav', () => {
    const missing = shellViews.filter((v) => !VALID_VIEWS.includes(v));
    expect(missing, `parseNav would drop these to overview: ${missing.join(', ')}`).toEqual([]);
  });

  it('and parseNav claims no view the shell cannot render', () => {
    const extra = VALID_VIEWS.filter((v) => !shellViews.includes(v));
    expect(extra, `parseNav routes these nowhere: ${extra.join(', ')}`).toEqual([]);
  });

  it('so the seed leaves a plain ?view= URL alone for EVERY tab', () => {
    // This is the seed's own sameUrl expression. Before the fix it failed for
    // half the tabs, which is what caused the arrival-time param strip.
    for (const v of shellViews) {
      if (v === 'church' || v === 'books') continue; // sub-carrying; covered above
      const s = `?view=${v}`;
      expect(navKey(parseNav(s)), `seed would rewrite ?view=${v}`).toBe(navKey({ view: v }));
    }
  });
});

// ── Books deep-link resolver (the "blank Books tab" regression guard) ────────
// Proven-to-catch (DR-0076): the shell used to boot booksView hard-coded to
// 'calendar', ignoring ?sub=, so ?view=books&sub=imported opened Calendar and
// the history seed dropped the sub — the deep-link "didn't work." initialBooksView
// is what the shell now boots from; these cases fail if that regresses OR if an
// unknown sub is ever allowed to route to a dead (blank) branch.
describe('initialBooksView — Books deep-links resolve, unknown subs stay safe', () => {
  it('opens the deep-linked Books sub-tab (the exact reported ?sub=imported case)', () => {
    expect(initialBooksView('?view=books&sub=imported')).toBe('imported');
  });
  it('resolves every real Books sub-tab from its deep-link', () => {
    for (const sub of VALID_BOOKS_SUBS) {
      expect(initialBooksView(`?view=books&sub=${sub}`)).toBe(sub);
    }
  });
  it('an unknown ?sub= falls back to the default, never a dead branch', () => {
    expect(initialBooksView('?view=books&sub=bogus')).toBe('overview');
    expect(initialBooksView('?view=books')).toBe('overview');
  });
  it('a ?sub= only counts when the view is actually books', () => {
    // church also writes ?sub=; it must not leak into booksView.
    expect(initialBooksView('?view=church&sub=engagement')).toBe('overview');
    expect(initialBooksView('')).toBe('overview');
  });
});

// ── pure helpers (no DOM) ───────────────────────────────────────────────────

describe('nav-history pure helpers', () => {
  it('serializes the default view to a clean (empty) query', () => {
    expect(serializeNav({ view: 'overview', booksView: 'overview', churchView: 'home' })).toBe('');
  });

  it('serializes a top-level view', () => {
    expect(serializeNav({ view: 'rentals' })).toBe('?view=rentals');
  });

  it('serializes the ACTIVE view sub only (church)', () => {
    // booksView is non-default but we are on church -> it must not leak into the URL
    expect(serializeNav({ view: 'church', churchView: 'choir', booksView: 'transactions' })).toBe('?view=church&sub=choir');
  });

  it('serializes a books sub-view', () => {
    expect(serializeNav({ view: 'books', booksView: 'transactions' })).toBe('?view=books&sub=transactions');
  });

  it('parses an unknown view back to overview (no dead-end)', () => {
    expect(parseNav('?view=does-not-exist')).toEqual({ view: 'overview', booksView: 'overview', churchView: 'home' });
  });

  // ?tab= IS AN ALIAS (2026-09-16, DR-0444). Every message notification this
  // app ever sent landed on `/poetech-app/?tab=messages` -- a param nothing
  // read -- so the tap opened the default view and the person met the welcome
  // screen instead of their message ("the open the app to the welcome instead
  // of the text message"). The landings are fixed; the notifications already
  // delivered are not, and they must still work.
  it('honors ?tab= as an alias for ?view= (notifications already on phones)', () => {
    expect(parseNav('?tab=messages').view).toBe('messages');
    expect(parseNav('?tab=church').view).toBe('church');
  });

  it('prefers ?view= when a URL carries both', () => {
    expect(parseNav('?view=books&tab=messages').view).toBe('books');
  });

  it('honors legacy church deep-links (?view=engagement)', () => {
    expect(parseNav('?view=engagement')).toEqual({ view: 'church', booksView: 'overview', churchView: 'engagement' });
  });

  it('parses the canonical church form (?view=church&sub=choir)', () => {
    expect(parseNav('?view=church&sub=choir')).toEqual({ view: 'church', booksView: 'overview', churchView: 'choir' });
  });

  it('round-trips every known location through serialize -> parse', () => {
    const cases = [
      { view: 'overview' },
      { view: 'rentals' },
      { view: 'church', churchView: 'choir' },
      { view: 'church', churchView: 'pulpit' },
      { view: 'books', booksView: 'transactions' },
      { view: 'crm' },
      { view: 'admin' },
    ];
    for (const loc of cases) {
      const round = parseNav(serializeNav(loc));
      expect(navKey(round)).toBe(navKey(loc));
    }
  });

  it('navKey ignores an inactive tab\'s retained sub-state', () => {
    // Same active view+sub, different (irrelevant) inactive sub -> equal keys
    const a = { view: 'church', churchView: 'choir', booksView: 'overview' };
    const b = { view: 'church', churchView: 'choir', booksView: 'transactions' };
    expect(navKey(a)).toBe(navKey(b));
    // Different active sub -> different keys
    expect(navKey({ view: 'church', churchView: 'choir' })).not.toBe(navKey({ view: 'church', churchView: 'pulpit' }));
  });
});

// ── render harness: real history integration ────────────────────────────────

// A minimal shell stand-in: the same three nav state holders the monolith owns,
// wired to the real hook. Buttons drive navigation; the rendered text reports
// the current view/sub so the test can assert what's shown.
function NavHarness() {
  const [view, setView] = useState('overview');
  const [booksView, setBooksView] = useState('overview');
  const [churchView, setChurchView] = useState('home');
  const nav = useBrowserHistoryNav({ view, setView, booksView, setBooksView, churchView, setChurchView });
  return createElement('div', null,
    createElement('span', { className: 'cur' }, navKey({ view, booksView, churchView })),
    createElement('span', { className: 'can-back' }, nav.canGoBack ? 'back' : 'no-back'),
    createElement('button', { className: 'go-about', onClick: () => setView('about') }, 'about'),
    createElement('button', { className: 'go-choir', onClick: () => { setView('church'); setChurchView('choir'); } }, 'choir'),
    createElement('button', { className: 'go-back', onClick: nav.goBack }, 'back'),
  );
}

let container, root;

beforeEach(() => {
  // Reset the session history to a known single entry before each test.
  try { window.history.replaceState(null, '', '/'); } catch (e) {}
  container = document.createElement('div');
  document.body.appendChild(container);
});

afterEach(() => {
  if (root) act(() => root.unmount());
  if (container) container.remove();
  root = null;
});

const cur = () => container.querySelector('.cur').textContent;

describe('useBrowserHistoryNav — Back returns to the exact prior view', () => {
  it('reverts overview -> about -> back to overview via popstate', async () => {
    await act(async () => { root = createRoot(container); root.render(createElement(NavHarness)); });
    expect(cur()).toBe('overview|');

    // The seed wrote the overview entry; capture its state so we can replay the
    // exact popstate the browser delivers when you press Back from /about.
    const overviewState = window.history.state;
    expect(overviewState && overviewState.nav.view).toBe('overview');

    // Navigate forward to About — this pushes a new history entry.
    await act(async () => { container.querySelector('.go-about').click(); });
    expect(cur()).toBe('about|');
    expect(window.history.state.nav.view).toBe('about');

    // Press Back: the browser restores the previous entry and fires popstate
    // carrying that entry's state. Assert we land back on the prior view.
    await act(async () => { window.dispatchEvent(new PopStateEvent('popstate', { state: overviewState })); });
    expect(cur()).toBe('overview|');
  });

  it('handles a two-level forward then two Backs (multi-level)', async () => {
    await act(async () => { root = createRoot(container); root.render(createElement(NavHarness)); });
    const s0 = window.history.state; // overview

    await act(async () => { container.querySelector('.go-about').click(); });
    const s1 = window.history.state; // about
    expect(cur()).toBe('about|');

    await act(async () => { container.querySelector('.go-choir').click(); });
    expect(cur()).toBe('church|choir');

    // Back once -> about
    await act(async () => { window.dispatchEvent(new PopStateEvent('popstate', { state: s1 })); });
    expect(cur()).toBe('about|');

    // Back again -> overview
    await act(async () => { window.dispatchEvent(new PopStateEvent('popstate', { state: s0 })); });
    expect(cur()).toBe('overview|');
  });

  it('exposes canGoBack once the user has navigated', async () => {
    await act(async () => { root = createRoot(container); root.render(createElement(NavHarness)); });
    expect(container.querySelector('.can-back').textContent).toBe('no-back');
    await act(async () => { container.querySelector('.go-about').click(); });
    expect(container.querySelector('.can-back').textContent).toBe('back');
  });

  it('uses real window.history.back() when jsdom dispatches popstate', async () => {
    // Best-effort end-to-end: drive the actual browser Back. jsdom 25 dispatches
    // popstate asynchronously; if it does, this proves the device Back button
    // path. If a given environment doesn't, the synthetic-popstate tests above
    // already prove the handler — so we only assert when the event actually fired.
    await act(async () => { root = createRoot(container); root.render(createElement(NavHarness)); });
    await act(async () => { container.querySelector('.go-about').click(); });
    expect(cur()).toBe('about|');
    let fired = false;
    const mark = () => { fired = true; };
    window.addEventListener('popstate', mark);
    await act(async () => {
      window.history.back();
      await new Promise((r) => setTimeout(r, 20));
    });
    window.removeEventListener('popstate', mark);
    if (fired) expect(cur()).toBe('overview|');
  });
});

// ── detail-level primitives ─────────────────────────────────────────────────

function ToggleHarness() {
  const [open, setOpen] = useState(false);
  useHistoryToggle(open, () => setOpen(false), 'modal');
  return createElement('div', null,
    createElement('span', { className: 'state' }, open ? 'open' : 'closed'),
    createElement('button', { className: 'open', onClick: () => setOpen(true) }, 'open'),
  );
}

describe('useHistoryToggle — Back closes an overlay instead of leaving', () => {
  it('opening pushes an entry; popstate closes', async () => {
    await act(async () => { root = createRoot(container); root.render(createElement(ToggleHarness)); });
    expect(container.querySelector('.state').textContent).toBe('closed');
    await act(async () => { container.querySelector('.open').click(); });
    expect(container.querySelector('.state').textContent).toBe('open');
    // Browser Back -> the overlay's pushed entry is popped -> it closes.
    await act(async () => { window.dispatchEvent(new PopStateEvent('popstate', { state: null })); });
    expect(container.querySelector('.state').textContent).toBe('closed');
  });
});

function ValueHarness() {
  const [v, setV] = useState('list');
  useHistoryValue(v, setV, { base: 'list', key: 'projects-sub' });
  return createElement('div', null,
    createElement('span', { className: 'v' }, v),
    createElement('button', { className: 'to-scopes', onClick: () => setV('scopes') }, 'scopes'),
  );
}

describe('useHistoryValue — Back reverts a sub-view to its base', () => {
  it('list -> scopes -> Back -> list', async () => {
    await act(async () => { root = createRoot(container); root.render(createElement(ValueHarness)); });
    expect(container.querySelector('.v').textContent).toBe('list');
    await act(async () => { container.querySelector('.to-scopes').click(); });
    expect(container.querySelector('.v').textContent).toBe('scopes');
    // Back steps off the 'scopes' entry (state has no matching hvKey) -> base.
    await act(async () => { window.dispatchEvent(new PopStateEvent('popstate', { state: null })); });
    expect(container.querySelector('.v').textContent).toBe('list');
  });
});

// =============================================================================
// DR-0293 — a shared lesson link must survive the URL seed
// =============================================================================
// Darrell 2026-08-12, from his phone, with the address bar as evidence: he
// pasted
//   /poetech-app/?view=church&sub=learn&course=kingdom-economics&lesson=econ1-soul-first
// and the bar afterward read
//   /poetech-app/?view=church
// — "it takes me to the Love Corner App... no lesson... just the app."
//
// Two independent defects produced that one symptom, and fixing either alone
// leaves it broken:
//   1. the shell's getInitialChurchView read only `?view=`, so `sub=learn`
//      never selected Learn and the seed then wrote a URL with no sub at all;
//   2. course/lesson were absent from PRESERVED_PARAMS, so the seed stripped
//      them before ChurchLearn's one-time read could see them.
//
// The build stamp on his screen was 832775A · LATEST, which ruled out a stale
// cache and is why this is a routing bug rather than a delivery one.

const SHARED = '?view=church&sub=learn&course=kingdom-economics&lesson=econ1-soul-first';

describe('DR-0293 — the shared lesson link', () => {
  it('THE BUG: ?view=church&sub=learn selects Learn, not the church home', () => {
    expect(initialChurchView(SHARED)).toBe('learn');
  });

  it('keeps the alias form working too (?view=learn)', () => {
    expect(initialChurchView('?view=learn')).toBe('learn');
  });

  it('THE OTHER HALF: course and lesson survive the URL seed', () => {
    expect(PRESERVED_PARAMS).toContain('course');
    expect(PRESERVED_PARAMS).toContain('lesson');
  });

  it('round-trips: parse then re-serialize keeps sub=learn in the URL', () => {
    const loc = parseNav(SHARED);
    expect(loc.view).toBe('church');
    expect(loc.churchView).toBe('learn');
    // This is the exact step that dropped it: state said "home", so the seed
    // wrote no sub. With the sub parsed, it must be written back.
    expect(serializeNav(loc)).toContain('sub=learn');
  });

  it('every church sub-tab the shell can render is a valid deep-link target', () => {
    for (const sub of ['learn', 'engagement', 'choir', 'pulpit', 'events', 'scripture']) {
      expect(VALID_CHURCH_SUBS, `${sub} must be deep-linkable`).toContain(sub);
      expect(initialChurchView(`?view=church&sub=${sub}`)).toBe(sub);
    }
  });

  it('an unknown sub falls back to home rather than a branch that renders nothing', () => {
    expect(initialChurchView('?view=church&sub=not-a-real-tab')).toBe('home');
  });

  it('a non-church view is unaffected', () => {
    expect(initialChurchView('?view=books&sub=imported')).toBe('home');
  });

  it('malformed input never throws', () => {
    for (const bad of ['', '?%%%', undefined]) {
      expect(() => initialChurchView(bad)).not.toThrow();
    }
  });
});
