// Who serves when, across every ministry (DR-2606). Darrell 2026-12-31: "if you did the bus, you'd be done by a certain time. You can
// actually do certain other things in another ministry."
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';

const db = vi.hoisted(() => ({ calls: [], rows: [], put: { ok: true } }));
vi.mock('../lib/supabase.js', () => ({
  default: {
    rpc: async (fn, args) => {
      if (fn === 'serving_board') return { data: db.rows, error: null };
      db.calls.push([fn, args]);
      if (fn === 'shift_put') return { data: args.p_anyway ? { ok: true } : db.put, error: null };
      return { data: fn === 'shift_make' ? args.p_weeks : fn === 'shift_drop' ? 1 : true, error: null };
    },
  },
}));
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church' }));
import ServingBoard from '../components/ministry/ServingBoard.jsx';
import { couldAlso, hoursOf, myDays, overlaps, stillNeeds } from '../lib/serving.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
// Central time in January is six hours behind.
const at = (h, m = 0, d = 10) => new Date(Date.UTC(2027, 0, d, h + 6, m)).toISOString();
const time = (id, ministry, from, to, more = {}) => ({
  id,
  ministry,
  what: '',
  starts_at: from,
  ends_at: to,
  needs: 1,
  from: 'here',
  runs: false,
  on_team: true,
  people: [],
  ...more,
});
const me = (answer = 'yes', id = 'r1') => ({ id, name: 'Me', answer, me: true });
const bus = time('b', 'bus', at(9), at(10, 30), { from: 'bus', people: [me('yes', null)] });

describe('stacking a day', () => {
  it('done driving at 10:30 is free at 10:30, and not at 10:00', () => {
    expect(overlaps(bus, time('x', 'security', at(10, 30), at(13)))).toBe(false);
    expect(overlaps(bus, time('x', 'security', at(10), at(11)))).toBe(true);
    expect(hoursOf(bus)).toBe('9:00 AM to 10:30 AM');
  });
  it('puts a person’s places in order with the time between, and says when two want the same minutes', () => {
    const [d] = myDays([time('s', 'security', at(11), at(13), { people: [me()] }), bus, time('c', 'children', at(12), at(12, 30), { people: [me()] })]);
    expect(d.stops.map((s) => [s.ministry, s.free, s.clashes])).toEqual([
      ['bus', null, false],
      ['security', 30, false],
      ['children', -60, true],
    ]);
  });
  it('a place somebody said no to is not theirs', () => {
    expect(myDays([time('s', 'security', at(11), at(13), { people: [me('no')] })])).toEqual([]);
  });
  it('offers only open places, on their own teams, that fit around what they do', () => {
    const rows = [
      bus,
      time('fits', 'security', at(10, 30), at(13)),
      time('clashes', 'security', at(10), at(11)),
      time('full', 'children', at(11), at(12), { people: [{ id: 'o', name: 'Other', answer: 'asked' }] }),
      time('not-my-team', 'ushers', at(11), at(12), { on_team: false }),
      time('another-day', 'children', at(9, 0, 5), at(10, 0, 5)),
    ];
    expect(couldAlso(rows).map((s) => s.id)).toEqual(['fits', 'another-day']);
    expect(stillNeeds({ needs: 2, people: [{ answer: 'no' }, { answer: 'asked' }] })).toBe(1);
  });
});

describe('the board', () => {
  let el;
  let root;
  beforeEach(() => {
    Object.assign(db, { calls: [], rows: [], put: { ok: true } });
    el = document.body.appendChild(document.createElement('div'));
    root = createRoot(el);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    el.remove();
  });
  const NAMES = { bus: 'Bus / Van Ministry', security: 'Security' };
  const show = (props = {}) => act(async () => root.render(<ServingBoard nameOf={(id) => NAMES[id] || id} {...props} />));
  const button = (re) => [...el.querySelectorAll('button')].find((b) => re.test(b.textContent));
  const tap = (b) => act(async () => b.click());

  it('says where a person is and what fits after it, and one tap takes it', async () => {
    db.rows = [bus, time('fits', 'security', at(10, 30), at(13), { what: 'Front door' })];
    await show();
    expect(el.querySelector('[data-testid=my-serving]').textContent).toContain('9:00 AM to 10:30 AM Bus / Van Ministry');
    expect(el.querySelector('[data-testid=could-also]').textContent).toContain('Security · Front door');
    await tap(button(/I can serve/));
    expect(db.calls).toEqual([['shift_put', { p_shift: 'fits', p_who: null, p_anyway: false }]]);
  });
  it('tells whoever is planning that the person is somewhere else, and still lets them', async () => {
    db.rows = [time('door', 'security', at(10), at(11), { runs: true })];
    db.put = { clash: [{ ministry: 'bus', starts_at: at(9), ends_at: at(10, 30) }] };
    await show({ teams: { security: [{ id: 'm1', name: 'Pat Example' }] }, plans: [['security', 'Security']] });
    await tap(button(/Everybody/));
    const pick = el.querySelector('select[aria-label^="Put somebody on"]');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(pick, 'm1');
      pick.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(el.querySelector('[role=alert]').textContent).toContain(
      'Pat Example is already on Bus / Van Ministry, 9:00 AM to 10:30 AM. This one is 10:00 AM to 11:00 AM.'
    );
    await tap(button(/on both anyway/));
    expect(db.calls.at(-1)[1]).toEqual({ p_shift: 'door', p_who: 'm1', p_anyway: true });
    expect(el.querySelector('[role=status]').textContent).toBe('Pat Example is asked.');
  });
  it('shows nothing where there is nothing planned and nobody here plans', async () => {
    await show();
    expect(el.textContent).toBe('');
    await show({ plans: [['security', 'Security']] });
    await tap(button(/Plan a time/));
    await act(async () => el.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    expect(el.querySelector('form [role=status]').textContent).toContain('Choose the day');
    expect(db.calls).toEqual([]);
  });
});
