// @vitest-environment jsdom
// =============================================================================
// Each person picks what rings (DR-2387)
// =============================================================================
// Darrell 2026-12-25: "the main one will only be for the sermons... the sermons on Sunday and
// the Wednesday night Bible studies", "let the users pick which notifications they want".
import { describe, it, expect, afterEach, beforeEach } from 'vitest';
import { createElement, act } from 'react';
import { createRoot } from 'react-dom/client';
import { startArrivalsWatch } from '../lib/arrivals-watch.js';
import { ARRIVAL_KINDS } from '../lib/arrivals.js';
import { RING_GROUPS, START, isSermon, groupOf } from '../lib/arrival-choices.js';
import ArrivalsBell from '../components/ArrivalsBell.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const soon = new Date().toISOString();
let saved;
let stop;
let root;
let box;
const none = async () => async () => ({ ok: false });
const begin = () => {
  const query = {
    select: () => query,
    order: () => query,
    eq: () => query,
    in: () => Promise.resolve({ data: [] }),
    then: (f) => Promise.resolve({ data: [] }).then(f),
  };
  const channel = { on: () => channel, subscribe: () => channel };
  stop = startArrivalsWatch(window, {
    supabase: {
      from: () => query,
      channel: () => channel,
      removeChannel: () => {},
      rpc: async (n, a) => {
        if (n !== 'my_rings') return { data: [], error: null };
        if (a.p_rings) saved = { rings: { ...(saved && saved.rings), ...a.p_rings }, quiet: a.p_quiet };
        return { data: saved, error: null };
      },
    },
    onAuthChange: (f) => {
      f({ user: { id: 'u1' } });
      return () => {};
    },
    loaders: {
      lessons: async () => async () => ({ ok: true, items: [] }),
      queue: none,
      jobs: none,
      tenantForms: none,
      applications: none,
      graceHelp: async () => async () => null,
      homes: async () => ({}),
      feedback: async () => async () => ({ ok: true, items: [{ id: 'f1', text: 'asked', triageStatus: 'promoted', submittedAt: soon }] }),
      catalog: async () => () => [],
      services: async () => async () => [{ videoId: 'v1', title: 'Bishop Lloyd E. Gwin Wednesday Bible Study', published: soon }],
    },
  });
};
const settle = () =>
  act(async () => {
    for (let i = 0; i < 40; i += 1) await Promise.resolve();
    await new Promise((r) => {
      setTimeout(r, 0);
    });
  });
const q = (id) => document.querySelector(`[data-testid="${id}"]`);
beforeEach(async () => {
  saved = null;
  localStorage.clear();
  sessionStorage.clear();
  delete window.__ptArrivals;
  begin();
  await settle();
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(createElement(ArrivalsBell)));
});
afterEach(() => {
  stop();
  act(() => root.unmount());
  document.body.innerHTML = '';
});

describe('what rings', () => {
  it('a new person hears the sermon; an answer waits in the list, and is not hidden', async () => {
    expect(q('arrivals-count').textContent).toBe('1');
    await act(async () => q('arrivals-bell').click());
    expect(q('arrivals-list').textContent).toContain('Bible Study');
    expect(q('arrivals-quiet').textContent).toContain('kept quiet (1)');
    expect(saved.rings).toEqual(START.rings);
  });
  it('one switch makes the answers ring, another keeps the sermons quiet, and both are kept for every device', async () => {
    await act(async () => q('arrivals-bell').click());
    await act(async () => q('ring-answers').click());
    await settle();
    expect(q('ring-answers').getAttribute('aria-checked')).toBe('true');
    await act(async () => q('ring-sermons').click());
    await settle();
    expect(saved.rings).toMatchObject({ answers: true, sermons: false, people: true });
    stop();
    localStorage.clear();
    begin();
    await settle();
    expect(window.__ptArrivals.choice.rings.answers).toBe(true);
  });
  it('a quiet day is one tap, and still counts what came', async () => {
    await act(async () => q('arrivals-bell').click());
    const today = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'][new Date().getDay()];
    await act(async () => q(`quiet-${today}`).click());
    await settle();
    expect(window.__ptArrivals.quietDay).toBe(true);
    expect(saved.quiet).toEqual([new Date().getDay()]);
  });
  it('every kind the app can send belongs to a group a person can choose', () => {
    const held = RING_GROUPS.flatMap((g) => g.kinds);
    expect(ARRIVAL_KINDS.filter((k) => !held.includes(k))).toEqual([]);
  });
});

describe('which recordings are the sermons', () => {
  const v = (title, at) => ({ kind: 'service-new', title: `New service to watch: ${title}`, at });
  it('his four from the screen, by who taught or what it was', () => {
    for (const t of [
      '12 - 23 - 26 PASTOR KEN McCRAY "GOD\'S PLAN, GOD\'S TIMING - TRUST ME, SAITH THE LORD"!~',
      '"If Not Now - When?" - Bishop Lloyd E. Gwin',
      '12-16-26 Bishop Lloyd E. Gwin Wednesday Bible Study "IF NOT NOW - WHEN?"',
    ])
      expect(isSermon(v(t, '2026-12-18T18:00:00Z'))).toBe(true);
  });
  it('with no name in the title the day decides, and a late Sunday upload is still Sunday', () => {
    expect(isSermon(v('Trust Me', '2026-12-21T06:43:00Z'))).toBe(true); // Monday 12:43 AM in Champaign
    expect(isSermon(v('Trust Me', '2026-12-18T18:00:00Z'))).toBe(false); // a Friday
    expect(groupOf(v('Choir song', '2026-12-20T18:00:00Z'))).toBe('other-videos');
  });
});
