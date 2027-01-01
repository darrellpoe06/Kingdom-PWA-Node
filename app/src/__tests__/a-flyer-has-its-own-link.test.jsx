// DR-2638 — a link that opens one flyer in the Love Corner app, on its day, with no sign-in.
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { flyerCode, flyerLanding, flyerUrl, readFlyerCode } from '../lib/flyer-link.js';
import { readThing } from '../lib/live-calendar.js';
import { flyerPage } from '../../functions/_lib/flyer-page.js';
import LiveCalendar from '../components/calendar/LiveCalendar.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const ID = 'ab12cd34-1111-4222-8333-444455556666';
const PIC = '/uploads/6/0/6/7/6067835/free-haircuts.jpg';
const RAW = {
  kind: 'church-event',
  id: ID,
  title: 'Free Back to School Haircuts',
  detail: 'Time: 12:30 PM – 2:30 PM\nAfter service.',
  day: '2027-01-03',
  repeats: 'none',
  skips: [],
  picture: PIC,
  community: true,
};
const CODE = '270103-ab12cd';
const ctx = (path, env = { SUPABASE_URL: 'https://house', SUPABASE_ANON_KEY: 'k' }) => ({ request: new Request(`https://poetech.us${path}`), env });
const answers = (list) => vi.fn(async () => new Response(JSON.stringify(list), { status: 200 }));

describe('the code', () => {
  it('goes out and comes back, and lands on the church calendar', () => {
    const o = { ...readThing(RAW), on: '2027-01-03' };
    expect(flyerCode(o)).toBe(CODE);
    expect(readFlyerCode(CODE)).toEqual({ day: '2027-01-03', id6: 'ab12cd' });
    expect(flyerUrl(o, 'https://poetech.us')).toBe(`https://poetech.us/lovecorner/flyer/${CODE}`);
    expect(flyerLanding(CODE)).toBe(`/lovecorner/app/?view=church&sub=calendar&flyer=${CODE}`);
  });
  it('only what is for the whole community has one', () => {
    const o = { ...readThing(RAW), on: '2027-01-03' };
    expect(flyerCode({ ...o, community: false })).toBe('');
    expect(flyerCode({ ...o, off: true })).toBe('');
    for (const bad of ['270230-ab12cd', '270103', 'x', '', null, '270103-ab12cd"><script>']) expect(readFlyerCode(bad)).toBeNull();
  });
});

describe('the page the text shows', () => {
  it('carries the flyer’s picture, name and day, and opens the app', async () => {
    const go = answers([{ ...RAW, id: 'ffffffff-1111-4222-8333-444455556666', title: 'Another' }, RAW]);
    const html = await (await flyerPage(ctx(`/lovecorner/flyer/${CODE}`), go)).text();
    expect(html).toContain('<meta property="og:title" content="Free Back to School Haircuts" />');
    expect(html).toContain(`<meta property="og:image" content="https://poetech.us/api/church-site?asset=${encodeURIComponent(PIC)}" />`);
    expect(html).toContain('Sunday, January 3, 2027');
    expect(html).toContain(`url=/lovecorner/app/?view=church&amp;sub=calendar&amp;flyer=${CODE}`);
    expect(JSON.parse(go.mock.calls[0][1].body)).toEqual({ p_slug: 'colg', p_from: '2027-01-03', p_to: '2027-01-03' });
  });
  it('still opens the day when the house cannot be asked, or the flyer is gone', async () => {
    const down = vi.fn(async () => {
      throw new Error('down');
    });
    for (const c of [
      flyerPage(ctx(`/lovecorner/flyer/${CODE}`), down),
      flyerPage(ctx(`/lovecorner/flyer/${CODE}`), answers([])),
      flyerPage(ctx(`/lovecorner/flyer/${CODE}`, {}), down),
    ]) {
      const r = await c;
      expect(r.status).toBe(200);
      const html = await r.text();
      expect(html).toContain(`flyer=${CODE}`);
      expect(html).toContain('lovecorner-icon-512.png');
    }
  });
  it('a link that is not one of ours goes to the calendar', async () => {
    const r = await flyerPage(ctx('/lovecorner/flyer/nothing'), answers([]));
    expect(r.status).toBe(302);
    expect(r.headers.get('location')).toBe('https://poetech.us/lovecorner/app/?view=church&sub=calendar');
  });
  it('a title cannot write into the page', async () => {
    const html = await (await flyerPage(ctx(`/lovecorner/flyer/${CODE}`), answers([{ ...RAW, title: '<img src=x onerror=1>' }]))).text();
    expect(html).not.toContain('<img');
  });
});

describe('in the app', () => {
  let box, root;
  const io = (things) => ({
    readCommunity: async () => ({ ok: true, things: things.map(readThing) }),
    readCalendar: async () => ({ ok: true, things: [], notRead: [] }),
    whereIMayAdd: async () => [],
  });
  const show = async (things, search) => {
    window.history.replaceState(null, '', `/lovecorner/app/${search}`);
    await act(async () => {
      root.render(<LiveCalendar id="church" title="Church calendar" community signedIn={false} now="2026-12-20" io={io(things)} />);
    });
  };
  beforeEach(() => {
    localStorage.clear();
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });
  afterEach(() => {
    act(() => root.unmount());
    box.remove();
    window.history.replaceState(null, '', '/');
    delete navigator.share;
  });

  it('opens the flyer with its picture, in another month, with no sign-in, and the calendar is all around it', async () => {
    await show([RAW], `?view=church&sub=calendar&flyer=${CODE}`);
    const thing = box.querySelector('[data-testid="calendar-thing"]');
    expect(thing.textContent).toContain('Free Back to School Haircuts');
    expect(thing.querySelector('img').src).toContain(encodeURIComponent(PIC));
    expect(box.textContent).toContain('Jan 2027');
    expect(thing.textContent).toContain('Everybody sees it, signed in or not.');
  });
  it('a flyer that was taken off says so and shows its day', async () => {
    await show([], `?view=church&sub=calendar&flyer=${CODE}`);
    expect(box.querySelector('[role="status"]').textContent).toMatch(/no longer on the calendar/);
  });
  it('"Send this flyer" hands the phone the name, the day, the time and the link', async () => {
    const share = vi.fn(async () => {});
    Object.defineProperty(navigator, 'share', { value: share, configurable: true });
    await show([RAW], `?view=church&sub=calendar&flyer=${CODE}`);
    const b = [...box.querySelectorAll('button')].find((x) => x.textContent === 'Send this flyer');
    await act(async () => b.click());
    expect(share.mock.calls[0][0].text).toMatch(
      new RegExp(`^Free Back to School Haircuts\\nSunday, January 3, 2027, 12:30 PM to 2:30 PM\\nhttp.*/lovecorner/flyer/${CODE}$`)
    );
  });
  it('with no flyer in the address it opens as it always did', async () => {
    await show([RAW], '?view=church&sub=calendar');
    expect(box.querySelector('[data-testid="calendar-thing"]')).toBeNull();
  });
});
