// DR-2634 — what a month has held before, so people know what may be coming.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { describe, expect, it } from 'vitest';
import { comesAround, monthBefore, plainName } from '../lib/comes-around.js';
import { readThing } from '../lib/live-calendar.js';
import LiveCalendar from '../components/calendar/LiveCalendar.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const raw = (title, day, more) => ({
  kind: 'church-event',
  id: `${title}-${day}`,
  title,
  day,
  detail: '',
  repeats: 'none',
  skips: [],
  community: true,
  ...more,
});
const then = [
  raw("45th Annual Shepherd's Day", '2026-05-03', { picture: '/uploads/6/0/6/7/6067835/s.jpg' }),
  raw('GriefShare', '2026-05-06'),
  raw('GriefShare', '2026-05-13'),
  raw("Mother's Day", '2026-05-10'),
  raw('Guest speaker at Sunday Worship', '2026-05-24'),
];
const before = [raw("44th Annual Shepherd's Day", '2025-05-04'), raw('Memorial Day weekend worship', '2025-05-25')];

describe('what comes around', () => {
  it('one name for what is numbered anew each year', () => {
    expect(plainName("45th Annual Shepherd's Day")).toBe(plainName("44th Annual Shepherd's Day"));
    expect(plainName('Jump into School, 3rd annual')).toBe(plainName('Jump into School, 2nd annual'));
    expect(plainName('77th National Assembly: Positioned for Purpose')).toBe('national assembly');
  });
  it('each once, newest year’s day told, and nothing that is already on or does not come yearly', () => {
    const list = comesAround([...then, ...before].map(readThing), [readThing(raw("Mother's Day", '2027-05-09'))]);
    expect(list.map((o) => `${o.day} ${o.title}`)).toEqual([
      "2026-05-03 45th Annual Shepherd's Day",
      '2026-05-06 GriefShare',
      '2025-05-25 Memorial Day weekend worship',
    ]);
  });
  it('the same month, leap years too', () => {
    expect(monthBefore('2029-02-01', 1)).toEqual({ from: '2028-02-01', to: '2028-02-29' });
  });
  it('a visitor sees it under a month to come, and not under one that has passed', async () => {
    const box = document.body.appendChild(document.createElement('div'));
    const root = createRoot(box);
    const all = [...then, ...before];
    const io = {
      readCommunity: async (from, to) => ({ ok: true, things: all.filter((t) => t.day >= from && t.day <= to).map(readThing) }),
      whereIMayAdd: async () => [],
    };
    const show = (now) =>
      act(async () => root.render(<LiveCalendar key={now} id="church" title="Church calendar" community signedIn={false} now={now} io={io} />));
    await show('2027-05-01');
    const part = box.querySelector('[data-testid="comes-around"]');
    expect(part.textContent).toMatch(/What was done in May before.*None of it is planned again unless it is on the calendar above.*45th Annual Shepherd's Day.*It was Sunday, May 3, 2026/);
    await show('2026-05-20');
    expect(box.querySelector('[data-testid="comes-around"]').textContent).toContain('Memorial Day weekend worship');
    await act(async () => box.querySelector('[aria-label="Earlier"]').click());
    expect(box.querySelector('[data-testid="comes-around"]')).toBeNull();
    await act(async () => root.unmount());
    box.remove();
  });
});
