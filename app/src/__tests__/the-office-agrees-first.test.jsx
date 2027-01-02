// A flyer is a plan; it is an event when the church office agrees to it (DR-2698). And a swipe turns the calendar.
import { afterEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
vi.mock('../lib/supabase.js', () => ({ default: { rpc: vi.fn(async () => ({ data: null })) }, supabase: {} }));
import LiveCalendar from '../components/calendar/LiveCalendar.jsx';
import { comesAround } from '../lib/comes-around.js';
import { readThing } from '../lib/live-calendar.js';
import { slidesItself, swipeOf } from '../lib/swipe.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const PLAN = { id: 'p1', title: 'Chess Night', day: '2027-01-22', time: '6:00 PM', place: '', note: '', why: 'It comes from a flyer.', may: true };
const OFFICE = { instance: 'c', name: 'The church', kind: 'church', all: true, oversees: true, areas: [] };
let root;
let box;
const show = async ({ plans = [PLAN], place = OFFICE, things = [], signedIn = true } = {}) => {
  const io = {
    readCalendar: vi.fn(async () => ({ ok: true, things: things.map(readThing), notRead: [] })),
    readCommunity: vi.fn(async () => ({ ok: true, things: [] })),
    whereIMayAdd: vi.fn(async () => (place ? [place] : [])),
    readPlans: vi.fn(async () => ({ ok: true, rows: plans })),
    answerPlan: vi.fn(async () => ({ ok: true })),
    howWeKnow: vi.fn(async () => 'Olive Owner agreed to it for the church office, January 2, 2027.'),
    readRecord: vi.fn(async () => ({ ok: true, rows: [] })),
  };
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(<LiveCalendar id="church" community signedIn={signedIn} now="2027-01-02" io={io} />));
  return io;
};
const q = (id) => box.querySelector(`[data-testid="${id}"]`);
const press = (words) => act(async () => [...box.querySelectorAll('button')].find((b) => words.test(b.textContent)).click());
afterEach(async () => {
  await act(async () => root?.unmount());
  box?.remove();
  localStorage.clear();
});

describe('a plan waits for the office', () => {
  it('the office sees it, apart from the calendar, and says yes, another day, or no', async () => {
    const io = await show();
    expect(q('calendar-plans').textContent).toMatch(
      /Nobody in the church or the public sees these.*Chess Night.*Friday, January 22, 2027, 6:00 PM.*It comes from a flyer/
    );
    expect(q('calendar-month').textContent).not.toMatch(/Chess/);
    await press(/^Yes, we are doing this$/);
    expect(io.answerPlan).toHaveBeenLastCalledWith('p1', true, null);
    await press(/^It is not happening$/);
    expect(io.answerPlan).toHaveBeenLastCalledWith('p1', false, null);
    await press(/^Yes, on another day$/);
    expect(box.querySelector('input[type="date"]').getAttribute('min')).toBe('2027-01-02');
    await press(/^Put it on that day$/);
    expect(io.answerPlan).toHaveBeenLastCalledWith('p1', true, '2027-01-22');
  });
  it('somebody who oversees the calendar and is not the office sees that it waits, and has no yes to give', async () => {
    await show({ plans: [{ ...PLAN, may: false }], place: { ...OFFICE, all: false } });
    expect(q('calendar-plan').textContent).toMatch(/waits for the church office to agree/);
    expect(q('calendar-plan').querySelectorAll('button').length).toBe(0);
  });
  it('PROVEN TO CATCH: a member and a visitor are never shown a plan, nor is one asked for', async () => {
    for (const who of [{ place: null }, { signedIn: false }, { place: { ...OFFICE, oversees: false, all: false } }]) {
      const io = await show(who);
      expect(io.readPlans).not.toHaveBeenCalled();
      expect(box.textContent).not.toMatch(/Chess Night/);
      await act(async () => root.unmount());
      box.remove();
    }
    root = null;
  });
  it('an event says how we know it is on, to whoever oversees it', async () => {
    await show({ plans: [], things: [{ kind: 'church-event', id: 'e', title: 'Haircuts', day: '2027-01-03' }] });
    await act(async () => box.querySelector('[aria-label^="Sunday, January 3, 2027"]').click());
    await act(async () => box.querySelector('[data-testid="day-cards"] li button').click());
    expect(q('calendar-how').textContent).toMatch(/agreed to it for the church office/);
  });
});

describe('the past is the past', () => {
  it('a guest, a closed office and a one-off are not listed as what the month has held', () => {
    const was = (title, more = {}) => readThing({ kind: 'church-event', id: title, title, day: '2026-02-08', ...more });
    const list = [was('Guest speaker at Sunday Worship'), was('Office closed'), was('Love Unlimited', { once: true }), was('Men’s Day')];
    expect(comesAround(list, []).map((o) => o.title)).toEqual(['Men’s Day']);
  });
});

describe('a swipe turns it', () => {
  const swipe = async (on, from, to) => {
    const ev = (type, list) => Object.assign(new Event(type, { bubbles: true }), list);
    await act(async () => {
      on.dispatchEvent(ev('touchstart', { touches: [{ clientX: from[0], clientY: from[1] }] }));
      on.dispatchEvent(ev('touchend', { touches: [], changedTouches: [{ clientX: to[0], clientY: to[1] }] }));
    });
  };
  it('left is the next month, right is the one before, and down is only a scroll', async () => {
    await show({ plans: [] });
    const month = () => box.querySelector('strong[aria-live]').textContent;
    await swipe(q('calendar-month'), [300, 200], [120, 210]);
    expect(month()).toMatch(/Feb 2027/);
    await swipe(q('calendar-month'), [100, 200], [290, 190]);
    await swipe(q('calendar-month'), [100, 200], [290, 190]);
    expect(month()).toMatch(/Dec 2026/);
    await swipe(q('calendar-month'), [200, 100], [260, 500]);
    await swipe(q('calendar-month'), [200, 100], [170, 100]);
    expect(month()).toMatch(/Dec 2026/);
  });
  it('is across, and far enough; and a row that slides by itself keeps its own swipe', () => {
    expect([swipeOf(-80, 5), swipeOf(80, 5), swipeOf(-30, 0), swipeOf(-80, 70)]).toEqual([1, -1, 0, 0]);
    const strip = document.createElement('div');
    strip.style.overflowX = 'auto';
    Object.defineProperties(strip, { scrollWidth: { value: 900 }, clientWidth: { value: 300 } });
    const card = strip.appendChild(document.createElement('button'));
    const all = document.createElement('div');
    all.append(strip);
    expect(slidesItself(card, all)).toBe(true);
    expect(slidesItself(all.appendChild(document.createElement('p')), all)).toBe(false);
  });
});

describe('Events opens on the calendar', () => {
  it('the church’s own calendar is first, and everything that stood there is under it', () => {
    const src = readFileSync('src/components/ChurchHome.jsx', 'utf8');
    const times = src.slice(src.indexOf("id: 'times'"), src.indexOf("id: 'about'"));
    const at = (w) => times.indexOf(w);
    expect(at('<LiveCalendar')).toBeGreaterThan(0);
    for (const w of [
      'church-calendar-more',
      '<ChurchCalendar\n',
      '<ChurchCalendarTools',
      '<ChurchCalendarOffice',
      '<ChurchCalendarPlanning',
      '<ChurchArchive',
      '<ChurchOfficeBoard',
      'svc-h',
    ])
      expect(at(w), w).toBeGreaterThan(at('<LiveCalendar'));
  });
});
