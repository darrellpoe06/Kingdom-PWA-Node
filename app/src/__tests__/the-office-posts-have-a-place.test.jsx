// What the church office keeps putting up has a place in the app (DR-2587). The markup is shaped as the church's website is.
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import OfficePosts from '../components/lovecorner/OfficePosts.jsx';
import { classPointsOf, dayFrom, dayInWords, digestChurchSite, parseChurchPage, readPage, triviaWeeks } from '../lib/church-site.js';
import { archiveCandidates, archiveMonths, monthSummary } from '../lib/church-archive.js';
import { PAGES, pageUrl } from '../../functions/api/church-site.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const UP = '/uploads/6/0/6/7/6067835';
const post = (title, date, file) =>
  `<div class="blog-post"><h2 class="blog-title"><a class="blog-title-link blog-link" href="//www.thechurchofthelivinggod.com/trivia/x">${title}</a></h2>
  <p class="blog-date"><span class="date-text">${date}</span></p><div class="blog-content"><img src="${UP}/${file}?1767" alt="Picture"></div></div>`;
const page = (html, extra = {}) => parseChurchPage({ page: 'p', url: 'u', fetchedAt: '2026-12-31T13:00:00Z', html, images: [], slides: [], ...extra });
const trivia = page(
  post('PTL! December 30, 2026 Bible Trivia Question', '12/30/2026', 'bible-trivia-question-12302026_orig.jpg') +
    post('PTL! december 23, 2026 BIBLE TRIVIA ANSWER', '12/24/2026', 'bible-trivia-answer-12232026_orig.jpg') +
    post('PTL! December 23, 2026 Bible trivia question', '12/23/2026', 'bible-trivia-question-12232026_orig.jpg') +
    '<a class="blog-link" href="/trivia/previous/2">&lt;&lt;Previous</a>'
);
const older = page(post('Trivia Answer', '12/16/2026', 'bible-trivia-answer-12162026_orig.jpg') + '<a href="/trivia/previous/1">Newer</a>');
const points = page(`<div class="paragraph">Every Wednesday at 1 PM and 6 PM</div><img src="${UP}/12-30-2026-rap-bible-study-quiz_orig.jpg" alt="Picture">`);

describe('reading what the office puts up', () => {
  it('reads each post with its own day and picture, and where the older ones are', () => {
    expect(trivia.posts).toHaveLength(3);
    expect(trivia.posts[0]).toEqual({
      title: 'PTL! December 30, 2026 Bible Trivia Question',
      date: '2026-12-30',
      pictures: [`${UP}/bible-trivia-question-12302026_orig.jpg`],
    });
    expect(trivia.older).toBe(2);
  });
  it('puts a question with its own answer, whatever day the answer was posted', () => {
    const weeks = triviaWeeks(trivia.posts);
    expect(weeks.map((w) => [w.date, !!w.question, !!w.answer])).toEqual([
      ['2026-12-30', true, false],
      ['2026-12-23', true, true],
    ]);
  });
  it('knows this week’s class points by the day in the name', () => {
    expect(classPointsOf(points)).toMatchObject({ date: '2026-12-30', about: 'Every Wednesday at 1 PM and 6 PM' });
    expect(classPointsOf(page(''))).toBeNull();
    expect(classPointsOf(null)).toBeNull();
  });
  it('keeps each week’s points in the month they are for', () => {
    const [c] = archiveCandidates({ 'class-points': points }, { seenAt: '2027-01-02T12:00:00Z' });
    expect(c).toMatchObject({ kind: 'points', sourcePage: 'class-points', forYear: 2026, forMonth: 12, monthFrom: 'file' });
    expect(c.title).toContain('December 30');
    expect(monthSummary(archiveMonths([{ id: '1', ...c }])[0])).toBe('December 2026: class points for 1 week');
  });
  it('never makes a day out of a number that is not one', () => {
    expect(dayFrom('week-10_orig.jpg')).toBe('');
    expect(dayFrom('IMG_99992026.jpg')).toBe('');
    expect(dayFrom('20200509-125100')).toBe('');
    expect(dayInWords('Trivia for March 9, 2022')).toBe('2022-03-09');
    expect(dayInWords('Trivia')).toBe('');
  });
  it('asks the website only for pages on the list, and older ones only where there are posts', () => {
    expect(pageUrl('trivia')).toBe('https://www.thechurchofthelivinggod.com/trivia');
    expect(pageUrl('trivia', '2')).toBe('https://www.thechurchofthelivinggod.com/trivia/previous/2');
    for (const [p, o] of [
      ['calendar', '2'],
      ['trivia', '../x'],
      ['trivia', '-1'],
      ['constructor', null],
      ['nothing', null],
    ])
      expect(pageUrl(p, o)).toBeNull();
    expect(Object.keys(PAGES)).toEqual(expect.arrayContaining(['calendar', 'class-points', 'trivia', 'bible-reading']));
  });
  it('sends the older page’s number, and a page that fails is null', async () => {
    const f = vi.fn(async () => ({ ok: false }));
    expect(await readPage('trivia', f, 100, '/r', 3)).toBeNull();
    expect(f.mock.calls[0][0]).toBe('/r?page=trivia&older=3');
  });
});

let box, root;
beforeEach(() => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const button = (words) => [...box.querySelectorAll('button')].find((b) => b.textContent.trim() === words);
const press = (b) => act(async () => b.click());
const section = (id) => box.querySelector(`[aria-labelledby="${id}"]`);
const site = (over = {}) => vi.fn(async (name, at) => (name in over ? over[name] : { trivia: at ? older : trivia, 'class-points': points }[name] || null));
const show = (read) => act(async () => root.render(<OfficePosts read={read} load={async () => digestChurchSite()} now={new Date('2026-12-31T13:00:00Z')} />));

describe('the place in the app', () => {
  it('shows this week’s points, and the question before the answer', async () => {
    await show(site());
    expect(section('posts-points').textContent).toContain('December 30');
    expect(section('posts-points').querySelector('img').getAttribute('src')).toContain('12-30-2026-rap-bible-study-quiz');
    expect(section('posts-trivia').textContent).toContain('The answer is not up yet.');
    expect(box.innerHTML).not.toContain('trivia-answer-12232026');
    await press(button('Show the answer'));
    expect(box.innerHTML).toContain('trivia-answer-12232026');
  });
  it('goes back a page of weeks at a time, and stops at the end', async () => {
    const read = site();
    await show(read);
    await press(button('Show older weeks'));
    expect(read).toHaveBeenCalledWith('trivia', 2);
    expect(section('posts-trivia').querySelectorAll('details')).toHaveLength(2);
    expect(button('Show older weeks')).toBeUndefined();
  });
  it('a page that cannot be read says so, keeps the way to the website, and tries again', async () => {
    const read = site({ 'class-points': null });
    await show(read);
    const s = section('posts-points');
    expect(s.textContent).toContain('We could not read this');
    expect(s.querySelector('a').href).toBe('https://www.thechurchofthelivinggod.com/bible-study-class-points1.html');
    read.mockResolvedValue(points);
    await press([...s.querySelectorAll('button')][0]);
    expect(section('posts-points').querySelector('img')).toBeTruthy();
  });
  it('a standing page is read only when it is opened', async () => {
    const read = site({ serve: page('<div class="paragraph">Ways you can help</div>') });
    await show(read);
    expect(read).not.toHaveBeenCalledWith('serve');
    const d = [...box.querySelectorAll('details')].find((x) => x.textContent.startsWith('Ways to serve'));
    await act(async () => {
      d.open = true;
      d.dispatchEvent(new Event('toggle'));
    });
    expect(d.textContent).toContain('Ways you can help');
  });
});

it('an update on the website is here within ten minutes, and a refusal shows the last page read', async () => {
  const { onRequestGet, PAGE_TTL_S } = await import('../../functions/api/church-site.js');
  expect(PAGE_TTL_S).toBeLessThanOrEqual(600);
  const kept = new Map();
  const was = { caches: globalThis.caches, fetch: globalThis.fetch };
  globalThis.caches = { default: { match: async (r) => kept.get(r.url)?.clone(), put: async (r, v) => void kept.set(r.url, v) } };
  const waits = [];
  const ask = () => onRequestGet({ request: new Request('https://poetech.us/api/church-site?page=letters-from-bg'), waitUntil: (p) => waits.push(p) });
  try {
    globalThis.fetch = async () => new Response('<img src="/uploads/6/0/6/7/6067835/december-2026-letter_orig.jpg">', { status: 200 });
    expect((await (await ask()).json()).images.join()).toContain('december-2026-letter');
    await Promise.all(waits);
    kept.delete([...kept.keys()].find((k) => !k.includes('last=1'))); // the ten minutes are up
    globalThis.fetch = async () => new Response('slow down', { status: 429 });
    const stood = await ask();
    expect(stood.status).toBe(200);
    expect((await stood.json()).images.join()).toContain('december-2026-letter');
  } finally {
    Object.assign(globalThis, was);
  }
});
