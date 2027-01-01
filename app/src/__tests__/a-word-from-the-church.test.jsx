// DR-2640 — a short word from Bishop Gwin or the office, with a flyer, to everybody in the church's app. Everybody here is made up.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { firstWay, flyersToSend, sentAbout, startWords } from '../lib/church-word.js';
import { arrivalLanding, arrivalsAtDoor, combineArrivals, churchWordArrivals } from '../lib/arrivals.js';
import { groupOf, ringsFor } from '../lib/arrival-choices.js';
import SendToEverybody from '../components/calendar/SendToEverybody.jsx';
import ChurchWords from '../components/lovecorner/ChurchWords.jsx';
import { RINGS, messageWords, onRequestPost } from '../../functions/api/rental-alert.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const ID = 'ab12cd34-1111-4222-8333-444455556666';
const O = { id: ID, title: 'Free Back to School Haircuts', on: '2027-01-03', clock: '12:30', community: true, picture: '/x.jpg' };
let box, root;
beforeEach(() => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(async () => {
  await act(async () => root.unmount());
  box.remove();
  vi.unstubAllGlobals();
});
const show = (el) => act(async () => root.render(el));
const button = (re) => [...box.querySelectorAll('button')].find((b) => re.test(b.textContent));
const press = (re) => act(async () => button(re).click());

describe('the words start the way the church’s own do', () => {
  it('join us, don’t miss, don’t forget, with the day and the time', () => {
    expect(startWords(O, 'join', '2026-12-28')).toBe('PTL! Join us for Free Back to School Haircuts, Sunday, January 3 at 12:30 PM!');
    expect(startWords(O, 'miss', '2026-12-28')).toMatch(/^PTL! Don’t miss Free/);
    expect(startWords(O, 'forget', '2027-01-02')).toBe('PTL! Don’t forget Free Back to School Haircuts tomorrow, Sunday, January 3 at 12:30 PM!');
    expect([firstWay(O, '2026-12-28'), firstWay(O, '2026-12-28', [{}]), firstWay(O, '2027-01-03')]).toEqual(['join', 'miss', 'forget']);
  });
  it('only flyers for everybody, still to come, each once', () => {
    const list = [
      { ...O, on: '2027-01-10' },
      O,
      { ...O, id: 'b', community: false },
      { ...O, id: 'c', on: '2026-12-01' },
      { ...O, id: 'd', picture: '' },
      { ...O, id: 'e', off: true },
    ];
    expect(flyersToSend(list, '2027-01-01').map((o) => o.id)).toEqual([ID]);
    expect(
      sentAbout(
        [
          { event: ID, day: '2027-01-03' },
          { event: 'x', day: '2027-01-03' },
        ],
        O
      )
    ).toHaveLength(1);
  });
});

describe('the office sends it', () => {
  const io = (over = {}) => ({
    officeWords: async () => ({ ok: true, bySelf: false, sent: [] }),
    sendWord: vi.fn(async () => ({ ok: true })),
    takeWordBack: vi.fn(async () => true),
    goByThemselves: vi.fn(async () => true),
    ...over,
  });
  it('nothing goes until send is pressed; then the very words go, from the office', async () => {
    const it_ = io();
    await show(<SendToEverybody instance="c" flyers={[O]} today="2027-01-01" io={it_} />);
    expect(box.textContent).toContain('1 not sent yet');
    await press(/^Send it to everybody$/);
    expect(it_.sendWord).not.toHaveBeenCalled();
    await act(async () => box.querySelector('form button[type="submit"]').click());
    expect(it_.sendWord).toHaveBeenCalledWith('c', O, 'PTL! Join us for Free Back to School Haircuts, Sunday, January 3 at 12:30 PM!', 'office');
    expect(box.querySelector('[role="status"]').textContent).toMatch(/went to everybody/);
  });
  it('in Bishop Gwin’s name only when he has said yes', async () => {
    const it_ = io();
    await show(<SendToEverybody instance="c" flyers={[O]} today="2027-01-01" io={it_} />);
    await press(/^Send it to everybody$/);
    const [, bishop] = box.querySelectorAll('input[type="radio"]');
    await act(async () => bishop.click());
    const send = () => box.querySelector('form button[type="submit"]');
    expect(send().disabled).toBe(true);
    await act(async () => [...box.querySelectorAll('form input[type="checkbox"]')][0].click());
    await act(async () => send().click());
    expect(it_.sendWord.mock.calls[0][3]).toBe('bishop');
  });
  it('says what was sent and takes it back; anybody who is not the office sees none of it', async () => {
    const it_ = io({
      officeWords: async () => ({
        ok: true,
        bySelf: true,
        sent: [{ id: 'w', event: ID, day: O.on, words: 'PTL! Come!', from: 'bishop', at: '2027-01-01T18:00:00Z' }],
      }),
    });
    await show(<SendToEverybody instance="c" flyers={[O]} today="2027-01-01" io={it_} />);
    expect(box.textContent).toContain('Sent Jan 1, 12:00 PM, from Bishop Gwin: PTL! Come!');
    await press(/^Take it back$/);
    expect(it_.takeWordBack).toHaveBeenCalledWith('w');
    await show(<SendToEverybody key="2" instance="c" flyers={[O]} today="2027-01-01" io={io({ officeWords: async () => ({ ok: false, sent: [] }) })} />);
    expect(box.textContent).toBe('');
  });
});

const ROW = {
  id: 'w1',
  words: 'PTL! Don’t miss it!',
  from: 'bishop',
  at: '2027-01-01T18:00:00Z',
  day: '2027-01-03',
  event: ID,
  title: O.title,
  picture: '/uploads/6/0/6/7/6067835/a.jpg',
};
describe('everybody gets it', () => {
  it('on the church’s home, with the flyer one tap away, signed in or not', async () => {
    await show(<ChurchWords read={async () => [ROW, { ...ROW, id: 'w2', event: null, picture: null, from: 'office' }]} />);
    expect(box.textContent).toContain('Bishop Lloyd E. Gwin');
    expect(box.querySelector('a').getAttribute('href')).toBe('/lovecorner/app/?view=church&sub=calendar&flyer=270103-ab12cd');
    expect(box.querySelectorAll('a')).toHaveLength(1);
  });
  it('in the bell of the church’s app and no other, and a person may turn it off', () => {
    const [a] = churchWordArrivals([ROW]);
    expect(combineArrivals({ churchWords: [a] })).toEqual([a]);
    expect(a).toMatchObject({ kind: 'church-word', title: 'Bishop Lloyd E. Gwin', detail: ROW.words });
    expect(arrivalLanding({ item: a })).toBe('/lovecorner/app/?view=church&sub=calendar&flyer=270103-ab12cd');
    expect(arrivalsAtDoor([a], { pathname: '/lovecorner/app/' }).here).toHaveLength(1);
    for (const pathname of ['/poetech-app/', '/properties/app/', '/moore/app/']) expect(arrivalsAtDoor([a], { pathname }).here).toHaveLength(0);
    expect(groupOf(a)).toBe('church');
    expect([ringsFor(a, null), ringsFor(a, { rings: { church: false } })]).toEqual([true, false]);
  });
  it('the phone says the words themselves, and a message between people still never does', () => {
    expect(RINGS['church-word']).toBe('church_word_to_ring');
    expect(messageWords({ side: 'churchword', title: 'Bishop Lloyd E. Gwin', body: ROW.words, url: '/x' })).toEqual({
      title: 'Bishop Lloyd E. Gwin',
      body: ROW.words,
      url: '/x',
    });
    expect(messageWords({ side: 'team', title: 'secret', body: 'secret' }).body).not.toContain('secret');
  });
  it('a church of 150 people is asked about some at a time, and nobody is left out', async () => {
    const ids = Array.from({ length: 150 }, (_, i) => `00000000-0000-4000-8000-${String(i).padStart(12, '0')}`);
    const asked = [];
    vi.stubGlobal('fetch', async (url, init) => {
      const u = decodeURIComponent(String(url));
      if (u.includes('church_word_to_ring'))
        return Response.json([{ instance_id: 'c', once: 'church-word:w1', side: 'churchword', user_ids: ids, title: 'T', body: 'B', url: '/x' }]);
      if (u.includes('push_sends') && init.method === 'POST') return Response.json([{ dedupe_key: 'church-word:w1', id: 's' }]);
      if (u.includes('push_subscriptions')) asked.push(...u.match(/user_id=in\.\(([^)]*)\)/)[1].split(','));
      return Response.json([]);
    });
    const env = { SUPABASE_URL: 'https://h', SUPABASE_SERVICE_KEY: 'k', VAPID_SUBJECT: 's', VAPID_PUBLIC_KEY: 'p', VAPID_PRIVATE_KEY: 'q' };
    const r = await onRequestPost({ request: new Request('https://x/', { method: 'POST', body: JSON.stringify({ kind: 'church-word', key: ID }) }), env });
    expect(r.status).toBe(200);
    expect(new Set(asked)).toEqual(new Set(ids));
  });
});
