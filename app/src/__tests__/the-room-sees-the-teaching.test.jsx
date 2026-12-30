// @vitest-environment jsdom
// Darrell, 2026-12-30, at a slide that read "Fifty minutes. 5 min: say plainly what was and was not examined": "What are we actually
// showing the people? Make sure that they make sense for a speaker" (DR-2541). Held on every Living Lesson, not on a sample.
import { afterEach, describe, expect, it, vi } from 'vitest';
import { act, createElement } from 'react';
import { createRoot } from 'react-dom/client';
import { LIVING_LESSONS_MODULES } from '../lib/living-lessons-class.js';
import { buildSlideForScene, lessonPresentable } from '../lib/presentable.js';
import { roomHeading, roomSentence } from '../lib/room-slides.js';
import { addStood, leaveOut, withStood } from '../lib/word-stood.js';
import { nameOf } from '../lib/word-lineup.js';
import { CleanControls } from '../components/ScreenSides.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('every Living Lesson', () => {
  const decks = () => LIVING_LESSONS_MODULES.map((m) => [m, lessonPresentable(m)]);
  it('never puts the leader’s plan for the time in front of the room, and never loses it from the notes', () => {
    const shown = [];
    const lost = [];
    for (const [m, p] of decks()) {
      const plan = String(m.facilitator?.howToRun || '').trim();
      p.scenes.forEach((s, i) => {
        const x = buildSlideForScene(p.scenes, i, {});
        const words = [x.title, x.lead, ...(x.points || [])].join(' ');
        if (/\b\d+ min(utes)?:/.test(words) || (plan && plan.length > 80 && words.includes(plan.slice(0, 80)))) shown.push(s.id);
      });
      // Each piece of it is told to the leader: whole, or part by part as the lesson divides it.
      const told = JSON.stringify(p.scenes.map((s) => [s.audience.title, s.notes]));
      const pieces = plan.split('|').map((x) =>
        JSON.stringify(
          x
            .trim()
            .replace(/\s*\(\d[^)]*\).*$/s, '')
            .slice(0, 40)
        ).slice(1, -1)
      );
      if (/\(\d+\)/.test(plan) ? false : pieces.some((x) => !told.includes(x))) lost.push(m.id);
    }
    expect(shown).toEqual([]);
    expect(lost).toEqual([]);
  });
  it('has a slide for each of its own headings, with that part’s whole teaching in the notes', () => {
    const m = LIVING_LESSONS_MODULES.find((x) => x.id.startsWith('ll336-'));
    const p = lessonPresentable(m);
    expect(p.scenes.map((s) => s.audience.title).slice(2, -1)).toEqual([
      'It Began with a Lie',
      'Fear Came In',
      'Sin Is Also a Broken Law',
      'We Are Born into It',
      'The Last Adam Trusted',
      'What the Blood Did',
      'From Fear Back to Trust',
    ]);
    expect(p.scenes[3].audience.citedRefs).toEqual(['Genesis 3:8']);
    expect(p.scenes[3].notes[0].body).toContain('Yahweh came looking');
    expect(p.scenes.at(-1).audience.refList.length).toBeGreaterThan(20);
  });
});

describe('the words on a slide', () => {
  it('a heading keeps the honor of the Name and never raises the enemy’s', () => {
    expect(roomHeading('SECOND, FEAR CAME IN.')).toBe('Fear Came In');
    expect(roomHeading('MARRIED TO HIM FIRST')).toBe('Married to Him First');
    expect(roomHeading('THE LIE OF SATAN')).toBe('The Lie of satan');
    expect(roomHeading('A heading in small letters.')).toBe('A heading in small letters');
  });
  it('a sentence stands by itself or is not shown', () => {
    expect(roomSentence('They hid. And these are the words. "I was afraid" (Genesis 3:10) Yahweh came looking for the man.')).toBe(
      'Yahweh came looking for the man.'
    );
    expect(roomSentence('He did it. "Verse." (John 1:1)')).toBe('');
  });
});

describe('what is put up while speaking', () => {
  it('joins the list as one line a passage, and can be left out', () => {
    let l = ['Matthew 5:17', 'Matthew 5:18\u201319', 'John 3:16', 'Matthew 5:20'].reduce(addStood, []);
    expect(l.map(nameOf)).toEqual(['Matthew 5:17\u201320', 'John 3:16']);
    l = leaveOut(l, 'John 3:16');
    const slide = { id: 'x-recap', scripturesSoFar: ['Romans 5:19'], scripturesTotal: 1, refList: ['Romans 5:19'] };
    const got = withStood(slide, l);
    expect(got.refList).toEqual(['Romans 5:19', 'Matthew 5:17\u201320']);
    expect(got.scripturesTotal).toBe(2);
    const verse = { kind: 'word', title: 'John 1:1' };
    expect(withStood(verse, l)).toBe(verse); // the Word has the whole screen
  });
});

describe('a clean screen', () => {
  let root;
  afterEach(() => {
    act(() => root.unmount());
    vi.useRealTimers();
  });
  it('shows nothing after a few quiet seconds, comes back at a touch, and gives the controls back on Escape', () => {
    vi.useFakeTimers();
    const box = document.createElement('div');
    root = createRoot(box);
    const onShow = vi.fn();
    act(() => root.render(createElement(CleanControls, { onStep: () => {}, onShow })));
    const bar = box.querySelector('[data-testid="clean-controls"]');
    expect(document.documentElement.getAttribute('data-stage')).toBe('clean');
    act(() => vi.advanceTimersByTime(4000));
    expect(bar.style.opacity).toBe('0');
    act(() => window.dispatchEvent(new Event('pointerdown')));
    expect(bar.style.opacity).toBe('1');
    act(() => window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape' })));
    expect(onShow).toHaveBeenCalledTimes(1);
  });
});
