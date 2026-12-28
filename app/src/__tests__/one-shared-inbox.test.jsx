// @vitest-environment jsdom
// Darrell, 2026-12-28: a group inbox and outbox; who sees it and since when; who texts, and when they did (DR-2487).
import { afterEach, describe, expect, it } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import EveryProperty from '../modules/properties/EveryProperty.jsx';
import { loadInbox, moments } from '../modules/properties/inbox-cloud.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box;
let root;
afterEach(() => {
  if (root) act(() => root.unmount());
  box?.remove();
  root = null;
});
const at = (id) => box.querySelector(`[data-testid="${id}"]`);
const press = (el) =>
  act(async () => {
    el.click();
  });
const type = (el, v) =>
  act(async () => {
    Object.getOwnPropertyDescriptor(Object.getPrototypeOf(el), 'value').set.call(el, v);
    el.dispatchEvent(new Event('input', { bubbles: true }));
  });
const open = async ({ role = 'owner', ...more } = {}) => {
  const did = [];
  const texts = [];
  const ok = (data) => ({ ok: true, data });
  const ops = {
    homesICanTell: async () =>
      ok([
        { tenancy_id: 't1', home: 'One', who: 'Dee', signed_in: true, phone: '2175550001' },
        { tenancy_id: 't2', home: 'Two', who: 'Eve', signed_in: false, phone: '2175550002' },
      ]),
    homesToPick: async () => ok([{ tenancy_id: 't1', why: 'rings' }]),
    teamICanTell: async () =>
      ok([
        { person: 'm', name: 'Mae', seat: 'manager', in_app: true },
        { person: 'n', name: 'Nell', seat: 'manager', in_app: false },
      ]),
    tellEveryone: async (_i, _b, h) => ok(h.length),
    tellTheTeam: async (_i, b, a) => (did.push(['team', b, a]), ok(1)),
    tellPeople: async (_i, b, p) => (did.push(['people', b, p]), ok(1)),
    startTexting: async (_i, body, homes, people, by) => {
      did.push(['texts', homes, people, by]);
      homes.forEach((h) =>
        texts.push({ id: `x${h}`, round: 'r', to_name: h === 't1' ? 'Dee' : 'Eve', phone: '2175550002', body, mine: !by, asked_name: 'Mae' })
      );
      return ok('r');
    },
    loadTexts: async () => ok(texts.map((t) => ({ ...t }))),
    itWasTexted: async (id, went) => {
      Object.assign(
        texts.find((t) => t.id === id),
        went ? { texted_at: '2026-12-28T18:00:00Z', texted_name: 'Mae', phone: null } : { texted_at: null }
      );
      return ok(null);
    },
    loadInbox: async () =>
      ok([
        { id: '1', way: 'in', from: 'Dee, One', to: '', body: 'The sink https://youtu.be/abcdefghijk', at: '2026-12-28T18:00:00Z' },
        { id: '2', way: 'out', from: 'Owner', to: 'Eve, Two', body: 'Water is off', at: '2026-12-27T18:00:00Z' },
      ]),
    whoSeesIt: async () => ok([{ person: 'm', name: 'Mae', seat: 'manager', how: null }]),
    letThemSee: async (...a) => (did.push(['see', ...a.slice(1)]), ok(null)),
    ...more,
  };
  box = document.createElement('div');
  document.body.append(box);
  root = createRoot(box);
  await act(async () => root.render(createElement(EveryProperty, { instanceId: 'i', role, ops })));
  return did;
};

describe('text them too', () => {
  it('by itself, only the ones the app will not reach, and it is said who sent it', async () => {
    const did = await open();
    await type(at('every-body'), 'Water is off');
    expect(at('text-too').textContent).toContain('will not reach (1)');
    await press(at('every-send'));
    expect(did).toEqual([['texts', ['t2'], [], '']]);
    const link = at('texts').querySelector('a');
    expect(link.getAttribute('href')).toBe('sms:2175550002?&body=Water%20is%20off');
    await press(link);
    await press(at('went-xt2'));
    expect(at('texts').textContent).toContain('1 of 1 texted');
    expect(at('texts').textContent).toContain('Eve: texted by Mae');
  });
  it('we text everyone, and the managers are told', async () => {
    const did = await open();
    await type(at('every-body'), 'Water is off');
    await press(at('text-to-all'));
    await press(at('text-tell'));
    await press(at('every-send'));
    expect(did[0]).toEqual(['texts', ['t1', 't2'], [], '']);
    expect(did[1]).toEqual(['team', 'We are texting 2 people: “Water is off”', 'managers']);
  });
  it('a manager texts them: she is asked by name, and only one who has opened the app can be', async () => {
    const did = await open();
    await type(at('every-body'), 'Water is off');
    expect(at('text-by-n'), 'PROVEN TO CATCH: Nell has not opened it').toBeNull();
    await press(at('text-by-m'));
    await press(at('every-send'));
    expect(did[0]).toEqual(['texts', ['t2'], [], 'm']);
    expect(did[1][2]).toEqual(['m']);
    expect(at('texts').textContent).toContain('Mae is texting this one');
  });
  it('no texts means none', async () => {
    const did = await open();
    await type(at('every-body'), 'Hello');
    await press(at('text-to-none'));
    await press(at('every-send'));
    expect(did).toEqual([]);
    expect(at('texts') || at('every-text-them')).toBeNull();
  });
  it('a database that has not taken it yet still gives the plain buttons', async () => {
    await open({ startTexting: async () => ({ ok: false, reason: 'the database is still being updated for this; try again in a few minutes' }) });
    await type(at('every-body'), 'Hello');
    await press(at('every-send'));
    expect(at('every-text-them').textContent).toContain('Text Eve');
  });
});

describe('the inbox', () => {
  it('what came in and what went out, and a video link plays', async () => {
    await open();
    await press(at('every-tab-inbox'));
    expect(at('inbox').textContent).toContain('Went out · Owner to Eve, Two');
    expect(at('message-play')).not.toBeNull();
    await press(at('inbox-out'));
    expect(at('inbox').textContent).not.toContain('Dee, One');
  });
  it('an owner chooses who sees it; a manager is not shown that part', async () => {
    const did = await open();
    await press(at('every-tab-inbox'));
    expect(at('sees-save').disabled).toBe(true);
    await press(at('pick-sees-m'));
    await press(at('how-season'));
    expect(at('sees-save').textContent).toBe('Choose the days');
    await type(at('sees-from'), '2026-12-01');
    await type(at('sees-until'), '2026-12-28');
    await press(at('sees-save'));
    expect(did[0].slice(0, 3)).toEqual(['see', 'm', 'season']);
    act(() => root.unmount());
    root = null;
    box.remove();
    await open({ role: 'manager' });
    await press(at('every-tab-inbox'));
    expect(at('who-sees')).toBeNull();
  });
  it('a season holds all of its last day', () => {
    const m = moments('season', '2026-12-01', '2026-12-28');
    expect(new Date(m.until).getTime()).toBe(new Date('2026-12-29T00:00:00').getTime());
    expect(moments('all', '2026-12-01', '')).toEqual({ from: null, until: null });
  });
  it('puts tenants and team in one list, latest first, and says when a part is missing', async () => {
    const q = (rows, error = null) => {
      const p = { select: () => p, eq: () => p, order: () => p, limit: async () => ({ data: rows, error }) };
      return p;
    };
    const c = {
      rpc: async () => ({ data: [{ tenancy_id: 't1', home: 'One', who: 'Dee' }], error: null }),
      from: (t) =>
        t === 'tenant_messages'
          ? q([{ id: 'a', tenancy_id: 't1', from_role: 'tenant', body: 'Hi', sent_at: '2026-12-02' }])
          : q([{ id: 'b', audience: 'team', from_role: 'landlord', sender_name: 'Amos', body: 'All', sent_at: '2026-12-03' }]),
    };
    const r = await loadInbox('i', 100, c);
    expect(r.data.map((m) => [m.way, m.from, m.to])).toEqual([
      ['out', 'Amos', 'the whole team'],
      ['in', 'Dee, One', ''],
    ]);
    c.from = (t) => (t === 'tenant_messages' ? q([]) : q(null, { message: 'down' }));
    expect((await loadInbox('i', 100, c)).part).toBe(true);
  });
});
