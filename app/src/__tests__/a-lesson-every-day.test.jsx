// A day without a lesson, added up where the whole family sees it (DR-2655).
import { describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
vi.mock('../lib/supabase.js', () => ({ default: { rpc: vi.fn(async () => ({ data: null })) }, supabase: {} }));
import client from '../lib/supabase.js';
import LessonDays from '../components/LessonDays.jsx';
import { bestRun, byMonth, dollars, periods, sawIt, tally } from '../lib/lesson-days.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const kid = (more = {}) => ({ user_id: 'k', name: 'Kid Test', starts: '2026-12-28', cents: 500, done: ['2026-12-28', '2026-12-30'], settled: [], ...more });
const show = async (data, view = 'calendar', props = {}) => {
  localStorage.setItem('poe-lesson-days-view', view);
  const box = document.createElement('div');
  document.body.appendChild(box);
  const root = createRoot(box);
  await act(async () => root.render(<LessonDays load={async () => ({ data })} {...props} />));
  return { box, done: () => act(async () => root.unmount()) };
};

const saw = { kind: 'owned', missed: 2, cents: 1000, at: '2027-01-01T18:00:00Z', self: true };
const press = (box, words) => act(async () => [...box.querySelectorAll('button')].find((b) => words.test(b.textContent)).click());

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
    await act(async () => box.querySelector('[aria-label^="Tue, Dec 29"]').click());
    expect(box.querySelector('[data-testid="lesson-one-day"]').textContent).toMatch(/Tue, Dec 29: no lesson, \$5/);
    expect(box.querySelectorAll('[data-testid="lesson-one-day"] button, input').length).toBe(0);
    await press(box, /^Every day$/);
    expect(box.querySelectorAll('[data-testid="lesson-days-ledger"] tbody tr').length).toBe(5);
    await done();
  });
  it('PROVEN TO CATCH: forgiven is never called perfect, and the past that was given still shows', async () => {
    const settled = ['2026-12-29', '2026-12-31'].map((d, i) => ({ id: String(i), kind: 'grace and mercy', day: d }));
    const { box, done } = await show({ today: '2027-01-01', me: 'k', can_change: false, family: null, people: [kid({ settled })] });
    expect(box.textContent).toMatch(/\$0Nothing is owed now/);
    expect(box.textContent).not.toMatch(/perfect/i);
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
      people: [kid({ seen: [saw], settled: [{ id: 's1', kind: 'grace', day: '2026-12-31' }] })],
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

  it('PROVEN TO CATCH: grace and mercy wait until it was seen or owned; being paid does not', async () => {
    client.rpc.mockClear();
    const home = (seen) => ({ today: '2027-01-01', me: 'd', can_change: true, family: [], people: [kid({ seen })] });
    const forgive = (box) => [...box.querySelectorAll('button')].find((b) => /forgive \$10/.test(b.textContent));
    let s = await show(home([])); // one person in it: open at once
    expect(forgive(s.box).disabled).toBe(true);
    await s.done();
    const two = (seen) => ({ ...home(seen), others: [{ user_id: 'd', name: 'Dad Test', starts: null, cents: 0, done: [], settled: [] }] });
    s = await show(two([]));
    await press(s.box, /^Kid Test$/);
    expect(forgive(s.box).disabled).toBe(true);
    expect([...s.box.querySelectorAll('button')].find((b) => b.textContent === 'Paid').disabled).toBe(false);
    await press(s.box, /looked at this together/);
    expect(client.rpc.mock.calls[0]).toEqual(['family_lesson_days_say', { p_kind: 'seen', p_user: 'k' }]);
    await s.done();
    s = await show(two([saw]));
    await press(s.box, /^Kid Test$/);
    expect(s.box.textContent).toMatch(/Kid Test said it was so on Jan 1, 2027: 2 days missed, \$10/);
    await act(async () => forgive(s.box).click());
    expect(client.rpc.mock.calls[1][1]).toMatchObject({ p_user: 'k', p_kind: 'grace and mercy', p_cents: 1000 });
    await s.done();
  });
  it('a child who opens their own page has seen it, and can say it was so', async () => {
    client.rpc.mockClear();
    const { box, done } = await show({ today: '2027-01-01', me: 'k', can_change: false, family: null, people: [kid()] });
    expect(client.rpc.mock.calls[0]).toEqual(['family_lesson_days_say', { p_kind: 'seen', p_user: null }]);
    await press(box, /I missed these 2 days\. It comes to \$10/);
    expect(client.rpc.mock.calls[1]).toEqual(['family_lesson_days_say', { p_kind: 'owned', p_user: null }]);
    await done();
  });
  it('the line on top: a name opens that record, and says what was missed', async () => {
    const onOpen = vi.fn();
    const { box, done } = await show({ today: '2027-01-01', me: 'd', can_change: true, people: [kid()] }, 'calendar', { brief: true, onOpen });
    expect(box.textContent).toMatch(/Kid Test \$10 \(2 days missed\)/);
    await press(box, /^Kid Test$/);
    expect([onOpen.mock.calls.length, sessionStorage.getItem('poe-lesson-days-who')]).toEqual([1, 'k']);
    await done();
  });
  it('everybody in the home has a record, and every way to look at it has something in it', async () => {
    sessionStorage.clear();
    const dad = { user_id: 'd', name: 'Dad Test', starts: '2026-12-30', cents: 0, done: ['2026-12-30'], settled: [], proof: [] };
    const k = kid({ proof: [{ day: '2026-12-30', lesson: 'll17', how: ['test'], copied: true }] });
    const { box, done } = await show({ today: '2027-01-01', me: 'd', can_change: true, family: [], people: [k], others: [dad] });
    expect(box.querySelectorAll('[data-testid="lesson-days-everyone"] tbody tr').length).toBe(2);
    await press(box, /^Kid Test$/);
    for (const [name, id] of [
      [/^By week$/, 'week'],
      [/^By month$/, 'month'],
      [/^Every day$/, 'ledger'],
      [/^Money$/, 'money'],
      [/^Lessons$/, 'lessons'],
    ]) {
      await press(box, name);
      expect(box.querySelector(`[data-testid="lesson-days-${id}"]`), id).toBeTruthy();
    }
    expect(box.textContent).toMatch(/took the test.*another person’s phone/);
    await press(box, /^Dad Test \(you\)$/);
    expect(box.textContent).toMatch(/Your record/);
    expect(box.querySelector('[data-testid="lesson-days-owed"]')).toBeNull();
    await done();
  });
});

describe('the other ways to count it', () => {
  it('weeks and months add up to the whole, and an amount covers the oldest days first', () => {
    const p = kid({ starts: '2026-12-25', settled: [{ id: '1', kind: 'grace', cents: 1000, at: '2026-12-31T18:00:00Z' }] });
    const t = tally(p, '2027-01-02');
    for (const by of ['week', 'month']) {
      const list = periods(t.days, 500, by);
      expect([list.reduce((n, x) => n + x.done, 0), list.reduce((n, x) => n + x.cost, 0), list.reduce((n, x) => n + x.forgiven, 0)]).toEqual([
        t.done,
        t.cost,
        1000,
      ]);
      expect(list[0].total).toBe(t.owed);
    }
    expect(t.days.filter((d) => d.covered).map((d) => d.day)).toEqual(['2026-12-25', '2026-12-26']);
    expect(bestRun(t.days)).toBe(1);
  });
  it('seeing it before the last day missed is not seeing it', () => {
    const t = tally(kid(), '2027-01-01');
    expect(sawIt({ seen: [{ ...saw, at: '2026-12-30T18:00:00Z' }] }, t.days)).toBeNull();
    expect(sawIt({ seen: [saw] }, t.days)).toBe(saw);
  });
});
