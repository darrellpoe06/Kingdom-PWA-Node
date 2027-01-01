// DR-2575: a scripture on the wall goes on and back, and a section is picked by its first verse and its last.
// Darrell 2026-12-30, at the church: "I can't arrow left or back... I should be able to click the first one and then the ending scripture."
import { describe, it, expect, afterEach, beforeEach, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';

const db = vi.hoisted(() => ({ rpc: null }));
vi.mock('../lib/supabase.js', () => {
  const none = {
    select: () => none,
    eq: () => none,
    is: () => none,
    order: () => none,
    limit: async () => ({ data: [] }),
    maybeSingle: async () => ({ data: null }),
  };
  const client = { rpc: (...a) => db.rpc(...a), from: () => none };
  return { default: client, supabase: client, onAuthChange: () => () => {} };
});
vi.mock('../lib/church-instance.js', () => ({ churchInstanceId: async () => 'church-1' }));
vi.mock('../lib/church-site.js', () => ({ loadChurchSite: async () => ({}) }));
vi.mock('../lib/choir-sync.js', () => ({ fetchPublicSermons: async () => [] }));
vi.mock('../components/WordPicker.jsx', () => ({ default: () => null }));

import WallScreen from '../components/wall/WallScreen.jsx';
import RunTheWall from '../components/wall/RunTheWall.jsx';
import VerseTaps from '../components/VerseTaps.jsx';
import { stepSlide, wordSlides } from '../lib/project-word.js';
import { keepWallKey } from '../lib/church-wall.js';
import { __setBibleFetcher } from '../lib/bible-kjv.js';

// A practice Bible: every verse is 100 letters, so two of them fill a screen.
const deckOf = (p, { letters = 230, breakAt = 0 } = {}) => {
  const all = Array.from({ length: 32 }, (_, i) => ({ v: i + 1, text: `${'word '.repeat(19)}end.` }));
  const verses = all.filter((x) => x.v >= p.from && (p.to == null || x.v <= p.to));
  return { ok: verses.length > 0, slides: wordSlides({ ...p, verses, voices: false, letters, breakAt }) };
};
const load = async (p, more) => deckOf(p, more);

describe('the screen after, and the screen before', () => {
  const section = deckOf({ book: 'Genesis', chapter: 10, from: 1, to: 18 }, { letters: 900 }).slides;
  it('goes back to the first part of the same section, just as it was cut', async () => {
    expect(section.map((s) => s.title)).toEqual(['Genesis 10:1\u20139', 'Genesis 10:10\u201318']);
    expect(await stepSlide(section[1], -1, load)).toEqual(section[0]);
    expect(await stepSlide(section[0], 1, load)).toEqual(section[1]);
  });
  it('past the end it goes on to the verses that follow, then the next chapter; before the start, the ones before', async () => {
    expect((await stepSlide(section[1], 1, load)).title).toBe('Genesis 10:19\u201327');
    const end = deckOf({ book: 'Genesis', chapter: 10, from: 31, to: 32 }).slides[0];
    expect((await stepSlide(end, 1, load)).title).toBe('Genesis 11:1\u20132');
    const start = deckOf({ book: 'Genesis', chapter: 1, from: 1, to: 2 }).slides[0];
    expect(await stepSlide(start, -1, load)).toBe(null);
  });
  it('one put up before today, that does not say what it was cut from, moves too; a typed title does not', async () => {
    const { set, ...old } = section[1];
    expect(set.from).toBe(1);
    expect((await stepSlide(old, 1, load)).title).toBe('Genesis 10:19\u201320');
    expect(await stepSlide({ kind: 'word', big: true, title: 'Welcome' }, 1, load)).toBe(null);
  });
});

let box, root;
beforeEach(() => window.localStorage.clear());
afterEach(() => {
  act(() => root?.unmount());
  box?.remove();
});
const wait = (ms = 0) => act(async () => new Promise((r) => setTimeout(r, ms)));
const show = async (el) => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
  await act(async () => root.render(el));
  await wait();
};
const press = (words) => act(async () => [...box.querySelectorAll('button')].find((b) => words.test(b.textContent)).click());
const key = (k) => act(async () => window.dispatchEvent(new KeyboardEvent('keydown', { key: k, bubbles: true, cancelable: true })));

describe('on the wall, with the real Bible', () => {
  let held;
  beforeEach(async () => {
    __setBibleFetcher(async (url) => {
      const body = readFileSync(`public/${String(url).replace(/^.*?bible\//, 'bible/')}`, 'utf8');
      return { ok: true, json: async () => JSON.parse(body), text: async () => body };
    });
    const { loadPassage } = await import('../lib/project-word.js');
    const got = await loadPassage('Genesis 10:1-18', { letters: 900 });
    held = { version: 5, bell: null, showing: { kind: 'word', slide: got.slides.at(-1), size: 1.25 }, run: {}, screens: [], put_at: new Date().toISOString() };
    db.rpc = vi.fn(async (fn, a) => {
      if (fn === 'wall_word_moves' || fn === 'wall_put') {
        held = { ...held, version: held.version + 1, showing: a.p_scene };
        return { data: held.version };
      }
      return { data: fn === 'wall_asks' || fn === 'wall_now' ? { ...held, at: new Date().toISOString() } : null };
    });
  });
  const title = () => box.querySelector('[data-testid=wall-screen]').textContent;
  it('the arrow keys of the wall computer go back and on, two quick presses move two, and its size stays', async () => {
    keepWallKey('k'.repeat(64));
    await show(<WallScreen />);
    await press(/^Start the wall$/);
    expect(title()).toMatch(/Genesis 10:10.18/);
    await key('ArrowLeft');
    await wait(60);
    expect(title()).toMatch(/Genesis 10:1\D/);
    expect(held.showing).toMatchObject({ kind: 'word', size: 1.25 });
    await key('ArrowRight');
    await key('ArrowRight');
    await wait(120);
    expect(title()).toMatch(/Genesis 10:19/);
    expect(held.showing.slide.title).toMatch(/^Genesis 10:19/);
  });
  it('with the internet away it still moves', async () => {
    keepWallKey('k'.repeat(64));
    await show(<WallScreen />);
    await press(/^Start the wall$/);
    db.rpc = vi.fn(async () => ({ error: { code: '' } }));
    await key('ArrowLeft');
    await wait(60);
    expect(title()).toMatch(/Genesis 10:1\D/);
  });
  it('and from the controls, by the button or the arrow', async () => {
    await show(<RunTheWall />);
    await press(/^← Back on the wall$/);
    await wait(60);
    expect(held.showing.slide.title).toMatch(/^Genesis 10:1\D/);
    await key('ArrowRight');
    await wait(60);
    expect(held.showing.slide.title).toMatch(/^Genesis 10:10/);
  });
});

describe('picking a section', () => {
  const verse = (n) => act(async () => [...box.querySelectorAll('[aria-label^="Verses of"] button')].find((b) => b.textContent === String(n)).click());
  const open = async (onPick) => {
    await show(<VerseTaps onPick={onPick} />);
    await press(/^Genesis$/);
    await act(async () => [...box.querySelectorAll('[aria-label^="Chapters of"] button')].find((b) => b.textContent === '10').click());
  };
  it('nothing goes up until the last verse is tapped, and the list stays for another section', async () => {
    const got = vi.fn();
    await open(got);
    await verse(10);
    expect(got).not.toHaveBeenCalled();
    expect(box.textContent).toMatch(/Now tap the last verse/);
    await verse(18);
    expect(got).toHaveBeenLastCalledWith({ book: 'Genesis', chapter: 10, from: 10, to: 18, section: true });
    expect(box.textContent).toMatch(/Genesis 10:10-18 is picked/);
    await verse(25);
    await verse(20);
    expect(got).toHaveBeenLastCalledWith({ book: 'Genesis', chapter: 10, from: 20, to: 25, section: true });
  });
  it('one verse alone is two taps, or one tap when he chooses that, and it is remembered', async () => {
    const got = vi.fn();
    await open(got);
    await verse(4);
    await press(/^Only verse 4$/);
    expect(got).toHaveBeenLastCalledWith({ book: 'Genesis', chapter: 10, from: 4, to: 4, section: true });
    await press(/^One tap, one verse$/);
    await verse(7);
    expect(got).toHaveBeenLastCalledWith({ book: 'Genesis', chapter: 10, from: 7, to: 7 });
    act(() => root.unmount());
    box.remove();
    await open(got);
    await verse(8);
    expect(got).toHaveBeenLastCalledWith({ book: 'Genesis', chapter: 10, from: 8, to: 8 });
  });
});
