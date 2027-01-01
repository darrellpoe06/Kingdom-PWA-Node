// @vitest-environment jsdom
// Darrell, 2027-01-01: "put nuggets in, and then that needs to just be able to push play and go through and go next as we see fit...
// anything from videos to images in a sequence" (DR-2636). Made-up service.
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { STEADY, addToShow, byName, filmsOf, moveWhole, paceOf, setPace, withoutPart } from '../lib/wall-show.js';
import { dueNext, partsFrom, sceneAt, stepFrom, timed } from '../lib/church-wall-plan.js';
import { videoOnWall } from '../lib/church-wall.js';
import { PIECE, sendFilm } from '../lib/wall-films.js';
import ShowInPart from '../components/wall/ShowInPart.jsx';

const rpc = vi.hoisted(() => vi.fn());
vi.mock('../lib/supabase.js', () => ({ supabase: { rpc }, default: { rpc } }));
globalThis.IS_REACT_ACT_ENVIRONMENT = true;

const START = '2027-01-03T17:00:00.000Z';
const base = [
  { id: 'praise', line: 'l1', title: 'Praise', minutes: 20, goes: 'press', scene: null },
  { id: 'word', line: 'l2', title: 'The message', minutes: 30, goes: 'time', scene: { kind: 'words', title: 'Word' } },
];
const pic = (title) => ({ kind: 'picture', piece: title, title });
const film = (title, seconds, more = {}) => ({ kind: 'film', piece: title, title, seconds, ...more });
const show = (pace) => addToShow(base, 'praise', [pic('One'), film('Snow', 42), pic('Two')], pace);

describe('a show inside one part', () => {
  it('goes after the part it is in, in order, and Next walks through it into the next part', () => {
    const parts = show(STEADY);
    expect(parts.map((p) => p.title)).toEqual(['Praise', 'One', 'Snow', 'Two', 'The message']);
    const walked = [];
    for (let at = 'praise'; at; at = stepFrom({ parts }, at, 1)) walked.push(at);
    expect(walked).toHaveLength(5);
    expect(parts.slice(1, 4).every((p) => p.goes === 'press')).toBe(true);
    expect(addToShow(parts, 'praise', [pic('Three')]).map((p) => p.title)).toEqual(['Praise', 'One', 'Snow', 'Two', 'Three', 'The message']);
  });
  it('by itself: the first waits for Next, a picture stays its seconds, and a video plays to its end', () => {
    const parts = show(10);
    const plan = { starts_at: START, parts };
    expect(paceOf(parts.filter((p) => p.of))).toBe(10);
    expect(parts[1].goes).toBe('press');
    const secs = (id, since = 0) => Math.round((dueNext(plan, { part: id, since }).at - since) / 1000);
    expect(secs(parts[1].id)).toBeCloseTo(10, -1);
    expect(secs(parts[2].id)).toBe(42);
    const back = setPace(parts, 'praise', STEADY);
    expect(back.slice(1, 4).every((p) => p.goes === 'press' && p.minutes === 0)).toBe(true);
  });
  it('PROVEN TO CATCH: a long show does not push the rest of the service back', () => {
    const at = timed({ starts_at: START, parts: show(60) }).find((p) => p.id === 'word').at;
    expect(at - Date.parse(START)).toBe(20 * 60000);
  });
  it('a video starts when it goes up, and the wall is known to be playing it', () => {
    const parts = show(STEADY);
    expect(sceneAt({ parts }, { part: parts[2].id, since: 5 })).toMatchObject({ kind: 'film', playing: true, since: 5, from: 0 });
    expect(videoOnWall(film('Snow', 42), { says: { v: 'Snow', state: 1 } })).toEqual({ ok: true, words: 'Playing on the wall.' });
  });
  it('a part moves and goes with its show, and the show stays when the Order of Service changes', () => {
    const parts = show(STEADY);
    expect(moveWhole(parts, 'word', -1).map((p) => p.title)).toEqual(['The message', 'Praise', 'One', 'Snow', 'Two']);
    expect(withoutPart(parts, 'praise').map((p) => p.id)).toEqual(['word']);
    const fresh = partsFrom(
      [
        { id: 'l1', title: 'Praise and worship', plannedMinutes: 25 },
        { id: 'l2', title: 'The message', plannedMinutes: 30 },
      ],
      parts
    );
    expect(fresh.map((p) => p.title)).toEqual(['Praise and worship', 'One', 'Snow', 'Two', 'The message']);
    expect(filmsOf({ parts })).toEqual(['Snow']);
  });
  it('files go in the order a person counts', () => {
    expect(byName([{ name: 'Slide10.jpg' }, { name: 'slide2.jpg' }, { name: 'Slide1.jpg' }]).map((f) => f.name)).toEqual([
      'Slide1.jpg',
      'slide2.jpg',
      'Slide10.jpg',
    ]);
  });
});

describe('sending a video', () => {
  const look = async () => ({ seconds: 12, picture: 'data:image/jpeg;base64,AA' });
  beforeEach(() => rpc.mockReset());
  it('goes a piece at a time, and is only done when the church has all of it', async () => {
    rpc.mockImplementation(async (fn) => ({ data: fn === 'wall_film_begins' ? 'f1' : fn === 'wall_film_ends' ? true : null }));
    const file = new File([new Uint8Array(PIECE + 5)], 'Snow.mp4', { type: 'video/mp4' });
    const heard = [];
    expect(await sendFilm('c', file, (x) => heard.push(x), look)).toMatchObject({ ok: true, id: 'f1', name: 'Snow', seconds: 12 });
    expect(rpc.mock.calls.filter(([f]) => f === 'wall_film_part').map(([, a]) => a.p_n)).toEqual([0, 1]);
    expect(heard.at(-1)).toBe(1);
  });
  it('one that did not arrive whole, or that no browser can play, says what to do', async () => {
    rpc.mockImplementation(async (fn) => ({ data: fn === 'wall_film_begins' ? 'f1' : fn === 'wall_film_ends' ? false : null }));
    const file = new File(['x'], 'Snow.mp4', { type: 'video/mp4' });
    expect((await sendFilm('c', file, undefined, look)).words).toMatch(/did not arrive whole/);
    expect((await sendFilm('c', file, undefined, async () => null)).words).toMatch(/MP4 \(H\.264\)/);
  });
});

describe('the page', () => {
  let box;
  let root;
  beforeEach(() => {
    box = document.body.appendChild(document.createElement('div'));
    root = createRoot(box);
  });
  afterEach(() => act(() => root.unmount()));
  it('adds many at once, says what did not go, and sets the pace for all of them', async () => {
    let plan = { parts: base };
    const things = {
      pictureOf: () => '',
      addFiles: vi.fn(async () => ({ scenes: [pic('One'), film('Snow', 42)], missed: ['Bad.avi is a kind of video a browser cannot play.'] })),
    };
    const draw = () =>
      act(async () => root.render(<ShowInPart part={base[0]} plan={plan} things={things} setParts={(f) => (plan = { parts: f(plan.parts) })} />));
    await draw();
    const input = box.querySelector('input[type=file]');
    Object.defineProperty(input, 'files', { value: [new File(['x'], 'a.jpg')], configurable: true });
    await act(async () => input.dispatchEvent(new Event('change', { bubbles: true })));
    await draw();
    expect(box.querySelectorAll('ol li')).toHaveLength(2);
    expect(box.querySelector('[role=alert]').textContent).toMatch(/Bad\.avi/);
    const pace = box.querySelector('select');
    await act(async () => {
      Object.getOwnPropertyDescriptor(HTMLSelectElement.prototype, 'value').set.call(pace, '10');
      pace.dispatchEvent(new Event('change', { bubbles: true }));
    });
    expect(plan.parts[2].goes).toBe('after');
  });
});
