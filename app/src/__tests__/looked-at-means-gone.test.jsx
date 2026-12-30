// @vitest-environment jsdom
// =============================================================================
// A notification you looked at leaves, on every device (DR-2378)
// =============================================================================
// Darrell, 2026-12-25, his bell at 65: "Notifications dont leave after reviewing them",
// "After clicking on the notifications it keeps them at 65... why?!", "Even buried the
// tenants notifications". Names, words and ids below are made up.
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { startArrivalsWatch, clearShade } from '../lib/arrivals-watch.js';
import { feedbackArrivals, loadSeen, markArrivalsSeen } from '../lib/arrivals.js';
import { RING_GROUPS } from '../lib/arrival-choices.js';
import ArrivalsBell, { arrivalGroups } from '../components/ArrivalsBell.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const ALL = { rings: Object.fromEntries(RING_GROUPS.map((g) => [g.key, true])), quiet: [] };
const none = async () => async () => ({ ok: false });
const answered = (n) =>
  Array.from({ length: n }, (_, i) => ({ id: `f${i}`, text: `asked ${i}`, triageStatus: 'promoted', submittedAt: `2026-12-${10 + (i % 15)}T12:00:00Z` }));
let server;
let stops;
let root;
let box;
let feedbackReady;

function start({ rows = answered(65), applications = [], services = null, rpc, choice = ALL } = {}) {
  const query = {
    select: () => query,
    order: () => query,
    eq: () => query,
    in: () => Promise.resolve({ data: [] }),
    then: (f) => Promise.resolve({ data: [] }).then(f),
  };
  const channel = { on: () => channel, subscribe: () => channel };
  const stop = startArrivalsWatch(window, {
    supabase: {
      from: () => query,
      channel: () => channel,
      removeChannel: () => {},
      rpc:
        rpc ||
        (async (n, { p_ids }) => {
          if (n !== 'arrivals_look') return { data: null, error: { message: 'not asked here' } };
          server = [...new Set([...server, ...p_ids])];
          return { data: server, error: null };
        }),
    },
    onAuthChange: (f) => {
      f({ user: { id: 'u1' } });
      return () => {};
    },
    choice,
    loaders: {
      lessons: async () => async () => ({ ok: true, items: [] }),
      queue: none,
      jobs: none,
      tenantForms: none,
      graceHelp: async () => async () => null,
      homes: async () => ({}),
      applications: async () => async () => ({ ok: true, applications }),
      feedback: async () => async () => {
        await feedbackReady;
        return { ok: true, items: rows };
      },
      catalog: async () => () => [],
      services: async () => async () => services,
    },
  });
  stops.push(stop);
}
const settle = () =>
  act(async () => {
    for (let i = 0; i < 40; i += 1) await Promise.resolve();
    await new Promise((r) => {
      setTimeout(r, 0);
    });
  });
const show = async () => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(createElement(ArrivalsBell)));
};
const q = (id) => document.querySelector(`[data-testid="${id}"]`);
const all = (id) => [...document.querySelectorAll(`[data-testid="${id}"]`)];
beforeEach(() => {
  server = [];
  stops = [];
  feedbackReady = Promise.resolve();
  localStorage.clear();
  sessionStorage.clear();
  delete window.__ptArrivals;
  delete window.__pwaReg;
});
afterEach(() => {
  stops.forEach((s) => s());
  if (root) act(() => root.unmount());
  root = null;
  document.body.innerHTML = '';
});

describe('looked at means gone', () => {
  it('one look: the number goes as the list opens, the 65 stay in view, and are there to go back to', async () => {
    start();
    await settle();
    await show();
    expect(q('arrivals-count').textContent).toBe('65');
    await act(async () => q('arrivals-bell').click());
    await settle();
    expect(q('arrivals-count')).toBeNull();
    expect(q('arrivals-heading').textContent).toBe('65 new');
    expect(all('arrivals-row').length).toBeGreaterThan(0);
    await act(async () => q('arrivals-done').click());
    await act(async () => q('arrivals-bell').click());
    expect(q('arrivals-heading').textContent).toBe('Nothing new');
    expect(q('arrivals-looked').textContent).toMatch(/Already looked at \(65\)/);
    expect(q('arrivals-looked').open, 'they are folded away where nobody would find them').toBe(true);
  });
  it('looking and leaving by tapping one clears them all, and it is written down before the page can leave', async () => {
    start();
    await settle();
    await show();
    await act(async () => q('arrivals-bell').click());
    await settle();
    await act(async () => all('arrivals-row')[0].click());
    expect(q('arrivals-count')).toBeNull();
    expect(loadSeen(localStorage, 'u1').ids).toHaveLength(65);
  });
  it('in the bottom bar the bell stays to go back to, with no number on it', async () => {
    start();
    await settle();
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
    await act(async () => root.render(createElement(ArrivalsBell, { variant: 'dock' })));
    await settle(); // the bar opens the list by itself once, and that is a look
    await act(async () => q('arrivals-done').click());
    expect(q('dock-arrivals-count')).toBeNull();
    await act(async () => q('dock-arrivals').click());
    expect(q('arrivals-looked').textContent).toMatch(/\(65\)/);
  });
  it('PROVEN TO CATCH: a screen that opens before the rows are read still clears them', async () => {
    let ready;
    feedbackReady = new Promise((go) => {
      ready = go;
    });
    start();
    await settle();
    markArrivalsSeen('feedback');
    ready();
    await settle();
    expect(window.__ptArrivals.count).toBe(0);
  });
  it('a second device does not ring what the first one looked at, and a dark server changes nothing here', async () => {
    server = answered(65).map((f) => `feedback:${f.id}`);
    start();
    await settle();
    expect(window.__ptArrivals.count).toBe(0);
    stops.pop()();
    localStorage.clear();
    start({
      rpc: async () => {
        throw new Error('dark');
      },
    });
    await settle();
    expect(window.__ptArrivals.count).toBe(65);
  });
  it('the phone’s own shade is cleared too, and an unread message stays in it', async () => {
    const note = (tag, url) => ({ tag, data: { url }, close: vi.fn() });
    const seen = note('poetech-arrival:feedback:f1', '/x');
    const other = note('poetech-arrival:feedback:f2', '/x');
    const dm = note('poetech-dm', '/poetech-app/?view=messages');
    const win = { __pwaReg: { getNotifications: async () => [seen, other, dm] } };
    expect(await clearShade(win, { seenIds: ['feedback:f1'], count: 2, messages: 1 })).toBe(1);
    expect(seen.close).toHaveBeenCalled();
    expect(other.close).not.toHaveBeenCalled();
    expect(dm.close).not.toHaveBeenCalled();
    expect(await clearShade(win, { count: 0, messages: 0 })).toBe(3);
    expect(await clearShade({}, {})).toBe(0);
  });
});

describe('five new services (Darrell, 12:51 CT: "5 notifications will not leave now")', () => {
  const five = Array.from({ length: 5 }, (_, i) => ({ videoId: `v${i}`, title: `Service ${i}`, published: new Date(Date.now() + i * 1000).toISOString() }));
  it('leave when the list is closed, and stay gone after the page loads again', async () => {
    start({ rows: [], services: five });
    await settle();
    await show();
    expect(q('arrivals-count').textContent).toBe('5');
    await act(async () => q('arrivals-bell').click());
    await settle();
    expect(q('arrivals-count')).toBeNull();
    expect(all('arrivals-row').length).toBeGreaterThan(0);
    stops.pop()();
    delete window.__ptArrivals;
    start({ rows: [], services: five });
    await settle();
    expect(window.__ptArrivals.count).toBe(0);
  });
});

describe('people are never buried', () => {
  const app = { id: 'a1', status: 'submitted', applicant_name: 'Ada Sample', created_at: '2026-01-01T12:00:00Z' };
  it('an old application is above 65 newer answers, and stays listed after a look until it is answered', async () => {
    window.history.replaceState({}, '', '/properties/app/');
    start({ applications: [app] });
    await settle();
    await show();
    await act(async () => q('arrivals-bell').click());
    expect(all('arrivals-row')[0].dataset.kind).toBe('application-new');
    await act(async () => q('arrivals-done').click());
    expect(q('arrivals-count')).toBeNull();
    await act(async () => q('arrivals-bell').click());
    expect(q('arrivals-waiting').textContent).toMatch(/Ada Sample/);
    window.history.replaceState({}, '', '/');
  });
  it('on the church door the Poe Properties line is above the whole list, with no name', async () => {
    window.history.replaceState({}, '', '/lovecorner/app/');
    start({ applications: [app] });
    await settle();
    await show();
    await act(async () => q('arrivals-bell').click());
    expect(q('arrivals-rentals').compareDocumentPosition(q('arrivals-list')) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(document.body.textContent).not.toContain('Ada');
    await act(async () => q('arrivals-done').click());
    await act(async () => q('arrivals-bell').click());
    expect(q('arrivals-rentals').textContent).toMatch(/1 waiting/);
    window.history.replaceState({}, '', '/');
  });
  it('a kind lists its newest three and offers the rest', async () => {
    start();
    await settle();
    await show();
    await act(async () => q('arrivals-bell').click());
    expect(all('arrivals-row')).toHaveLength(3);
    await act(async () => q('arrivals-rest').click());
    expect(all('arrivals-row')).toHaveLength(65);
    expect(
      arrivalGroups([
        { kind: 'feedback', id: 1 },
        { kind: 'message', id: 2 },
      ]).map((g) => g.key)
    ).toEqual(['people', 'Feedback']);
  });
  it('an answer to your feedback says what you asked, in words and with no record number', () => {
    const [a] = feedbackArrivals([
      { id: 'x', text: 'Bigger buttons', triageStatus: 'promoted', triageNotes: 'An owner asked for it; the asking is the yes (DR-2339).' },
    ]);
    expect(a.asked).toBe('Bigger buttons');
    expect(a.detail).toBe('Yes. It is on the list to be done.');
  });
});
