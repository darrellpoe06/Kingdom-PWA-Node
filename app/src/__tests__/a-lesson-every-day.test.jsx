// A day without a lesson, added up where the whole family sees it (DR-2655).
import { describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
vi.mock('../lib/supabase.js', () => ({ default: { rpc: vi.fn(async () => ({ data: null })) }, supabase: {} }));
import client from '../lib/supabase.js';
import LessonDays from '../components/LessonDays.jsx';
import { byMonth, dollars, tally } from '../lib/lesson-days.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const kid = (more = {}) => ({ user_id: 'k', name: 'Kid Test', starts: '2026-12-28', cents: 500, done: ['2026-12-28', '2026-12-30'], settled: [], ...more });
const show = async (data) => {
  const box = document.createElement('div');
  document.body.appendChild(box);
  const root = createRoot(box);
  await act(async () => root.render(<LessonDays load={async () => ({ data })} />));
  return { box, done: () => act(async () => root.unmount()) };
};

describe('what is owed', () => {
  it('counts each day that is over without a lesson, and never today', () => {
    const t = tally(kid(), '2027-01-01');
    expect(t.days.map((d) => d.state)).toEqual(['done', 'missed', 'done', 'missed', 'open']);
    expect([t.done, t.missed, t.owed]).toEqual([2, 2, 1000]);
  });
  it('a day given as grace or mercy, or paid, is not owed, and the record still says it was missed', () => {
    const t = tally(
      kid({
        settled: [
          { id: '1', kind: 'grace', day: '2026-12-29' },
          { id: '2', kind: 'mercy', day: '2026-12-31' },
        ],
      }),
      '2027-01-01'
    );
    expect([t.owed, t.missed, t.cost, t.sum.grace, t.sum.mercy]).toEqual([0, 2, 1000, 500, 500]);
    expect(t.days.map((d) => [d.state, d.kind, d.total])).toEqual([
      ['done', '', 0],
      ['settled', 'grace', 0],
      ['done', '', 0],
      ['settled', 'mercy', 0],
      ['open', '', 0],
    ]);
  });
  it('the total at the end of every day stays there, and an amount comes off on its own day', () => {
    const t = tally(kid({ settled: [{ id: '1', kind: 'paid', cents: 600, at: '2026-12-30T18:00:00Z' }] }), '2027-01-01');
    expect(t.days.map((d) => d.total)).toEqual([0, 500, -100, 400, 400]);
    expect(t.owed).toBe(400);
    expect(tally(kid({ settled: [{ id: '1', kind: 'paid', cents: 1500, at: '2026-12-31T18:00:00Z' }] }), '2027-01-01')).toMatchObject({ owed: 0, ahead: 500 });
  });
  it('says this week and this month by themselves', () => {
    expect(tally(kid({ starts: '2026-12-25', done: [] }), '2027-01-02')).toMatchObject({ owed: 4000, week: 3000, month: 500 });
  });
  it('says the days in a row, and a year’s turn and a clock change lose no day', () => {
    expect(tally(kid({ done: ['2026-12-30', '2026-12-31', '2027-01-01'] }), '2027-01-01').row).toBe(3);
    expect(tally(kid({ starts: '2027-03-01', done: [] }), '2027-03-31').days.length).toBe(31);
    expect(byMonth(tally(kid(), '2027-01-01').days).map((m) => m.label)).toEqual(['January 2027', 'December 2026']);
  });
  it('dollars read as dollars', () => expect([500, 1000, 1250, 123400].map(dollars)).toEqual(['$5', '$10', '$12.50', '$1,234']));
});

describe('on the screen', () => {
  it('a child sees their own balance, every day and its total, and can change nothing', async () => {
    const { box, done } = await show({ today: '2027-01-01', me: 'k', can_change: false, family: null, people: [kid()] });
    expect(box.querySelector('h3').textContent).toBe('Your balance');
    expect(box.querySelector('[data-testid="lesson-days-owed"]').textContent).toBe('$10');
    expect(box.querySelectorAll('[data-testid="lesson-day"]').length).toBe(5);
    expect(box.querySelectorAll('[data-testid="lesson-days-ledger"] li').length).toBe(5);
    await act(async () => box.querySelector('[aria-label^="Tue, Dec 29"]').click());
    expect(box.querySelector('[data-testid="lesson-one-day"]').textContent).toMatch(/Tue, Dec 29: no lesson, \$5/);
    expect(box.querySelectorAll('[data-testid="lesson-one-day"] button, input').length).toBe(0);
    await done();
  });
  it('a balance of nothing says perfect, and the past that was given still shows', async () => {
    const settled = ['2026-12-29', '2026-12-31'].map((d, i) => ({ id: String(i), kind: 'grace and mercy', day: d }));
    const { box, done } = await show({ today: '2027-01-01', me: 'k', can_change: false, family: null, people: [kid({ settled })] });
    expect(box.textContent).toMatch(/\$0Perfect\. Nothing is owed/);
    expect(box.querySelector('[data-testid="lesson-days-history"]').textContent).toMatch(
      /2 days with a lesson and 2 without, which comes to \$10\. Grace and mercy: \$10/
    );
    await done();
  });
  it('the owner marks one day as mercy, and takes a mistake back', async () => {
    client.rpc.mockClear();
    const { box, done } = await show({
      today: '2027-01-01',
      me: 'd',
      can_change: true,
      family: [],
      people: [kid({ settled: [{ id: 's1', kind: 'grace', day: '2026-12-31' }] })],
    });
    const tap = async (words) =>
      act(async () => [...box.querySelectorAll('[data-testid="lesson-one-day"] button')].find((b) => words.test(b.textContent)).click());
    await act(async () => box.querySelector('[aria-label^="Tue, Dec 29"]').click());
    await tap(/^Mercy$/);
    expect(client.rpc.mock.calls[0]).toEqual(['family_lesson_days_settle', { p_user: 'k', p_kind: 'mercy', p_day: '2026-12-29', p_cents: null, p_undo: null }]);
    await act(async () => box.querySelector('[aria-label^="Thu, Dec 31"]').click());
    await tap(/Take that back/);
    expect(client.rpc.mock.calls[1][1].p_undo).toBe('s1');
    await done();
  });
  it('the owner can add another child, from the day chosen', async () => {
    client.rpc.mockClear();
    const { box, done } = await show({
      today: '2027-01-01',
      can_change: true,
      people: [],
      family: [
        { user_id: 'd', name: 'Dad Test', child: false },
        { user_id: 'k', name: 'Kid Test', child: true },
      ],
    });
    await act(async () => [...box.querySelectorAll('button')].find((b) => /start counting/i.test(b.textContent)).click());
    expect(client.rpc.mock.calls).toEqual([['family_lesson_days_set', { p_user: 'k', p_on: true, p_starts: '2027-01-01', p_cents: 500 }]]);
    await done();
  });
  it('PROVEN TO CATCH: changing the dollars never moves the day a child began', async () => {
    client.rpc.mockClear();
    const two = [kid(), kid({ user_id: 'j', name: 'Other Test', starts: '2026-11-07' })];
    const { box, done } = await show({
      today: '2027-01-01',
      can_change: true,
      people: two,
      family: two.map((p) => ({ user_id: p.user_id, name: p.name, child: true })),
    });
    await act(async () => [...box.querySelectorAll('button')].find((b) => b.textContent === 'Save').click());
    expect(client.rpc.mock.calls.map((c) => c[1].p_starts)).toEqual(['2026-12-28', '2026-11-07']);
    await done();
  });
  it('PROVEN TO CATCH: nobody outside a family, and nobody in a family that has not begun, sees it', async () => {
    for (const d of [null, { today: '2027-01-01', can_change: false, people: [], family: null }]) {
      const { box, done } = await show(d);
      expect(box.textContent).toBe('');
      await done();
    }
  });
});
