// @vitest-environment jsdom
// =============================================================================
// PLAY READS THE LESSON; A TITLE OPENS IT AT THE TOP (DR-2184)
// =============================================================================
// Darrell 2026-12-22: "when a user hits play should begin to actually Open the
// lesson and start reading it with voice", and "if you hit the link instead of
// play it opens to the top of the read version... so they can see the highlights
// of the Word so they can begin and not need prior knowledge of this to know
// it's available". Play used to open a screen holding another Play button.
// =============================================================================
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import LessonExperience from '../components/learn-studio/LessonExperience.jsx';
import LearnStudioPreview from '../components/learn-studio/LearnStudioPreview.jsx';
import LESSON from '../lib/living-lessons/ll338-not-with-eyeservice.js';
import WordFirst, { anchorRefs, SHOWN } from '../components/learn-studio/WordFirst.jsx';
import { getPlaceFor } from '../lib/learn-resume.js';
import { rememberLessonMode } from '../lib/learn-last-mode.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const RECORD = { courseKey: 'living-lessons' };
let container, root, voice;
const fakeNarrator = (opts) => {
  voice = { loads: [], plays: 0 };
  return Object.assign(voice, {
    load: (t) => voice.loads.push(t),
    play: () => {
      voice.plays += 1;
      opts.onState({ status: 'playing', segmentIndex: 0 });
    },
    pause: () => opts.onState({ status: 'paused', segmentIndex: 0 }),
    resume: () => opts.onState({ status: 'playing', segmentIndex: 0 }),
    stop: () => opts.onState({ status: 'idle', segmentIndex: 0 }),
    setRate() {},
    reach: (n) => opts.onState({ status: 'playing', segmentIndex: n }),
  });
};
const flat = (t) => String(t).replace(/\s+/g, ' ').trim();
const by = (id) => container.querySelector(`[data-testid="${id}"]`);
const tap = (el) => act(() => el.dispatchEvent(new MouseEvent('click', { bubbles: true })));
const mount = (el) => act(() => root.render(el));
const open = (props) => mount(<LessonExperience lesson={LESSON} record={RECORD} onExit={vi.fn()} createNarrator={fakeNarrator} {...props} />);
const close = () => {
  act(() => root.unmount());
  root = createRoot(container);
};
/** Leave a kept place well inside the lesson. */
const leaveAPlace = (n = 30) => {
  open({ initialMode: 'read', autoPlay: true });
  act(() => voice.reach(n));
  close();
  return getPlaceFor('living-lessons', LESSON.id).sentence;
};

beforeEach(() => {
  window.localStorage.clear();
  window.sessionStorage.clear();
  window.scrollTo = vi.fn();
  container = document.createElement('div');
  document.body.appendChild(container);
  root = createRoot(container);
});
afterEach(() => {
  act(() => root.unmount());
  container.remove();
});

describe('Play opens the lesson and the voice begins', () => {
  it('reads from the first sentence, once, with no second tap', () => {
    open({ initialMode: 'read', autoPlay: true });
    expect(voice.plays).toBe(1);
    expect(flat(voice.loads.at(-1)).slice(0, 60)).toBe(flat(voice.loads[0]).slice(0, 60));
    expect(container.querySelector('.le-aloud-cta').textContent).toContain('Pause Read Aloud');
    act(() => voice.pause());
    expect(voice.plays, 'a pause is the reader’s; nothing starts it again').toBe(1);
  });

  it('reads on from a kept place, says so, and Start over goes to the first sentence', () => {
    leaveAPlace();
    open({ initialMode: 'read', autoPlay: true });
    expect(flat(voice.loads.at(-1)).length).toBeLessThan(flat(voice.loads[0]).length - 200);
    expect(by('le-reading-on').textContent).toContain('where you left off');
    tap(by('le-start-over'));
    expect(flat(voice.loads.at(-1)).slice(0, 60)).toBe(flat(voice.loads[0]).slice(0, 60));
    expect(by('le-reading-on')).toBeNull();
  });

  it('a lesson opened any other way stays quiet', () => {
    open({ initialMode: 'read' });
    expect(voice.plays).toBe(0);
  });
});

describe('a title opens Read at its first words', () => {
  it('starts at the top, keeps the place, and offers it', () => {
    const kept = leaveAPlace();
    open({ initialMode: 'read', fromTop: true });
    expect(voice.plays).toBe(0);
    expect(by('le-read-landed'), 'it did not jump down').toBeNull();
    expect(by('le-read-kept').textContent).toMatch(/You stopped at paragraph \d+ of \d+/);
    expect(getPlaceFor('living-lessons', LESSON.id).sentence, 'opening erased nothing (DR-1780)').toBe(kept);
    // Read Aloud from here begins at the first sentence, not the kept one.
    tap(container.querySelector('.le-aloud-cta'));
    expect(flat(voice.loads.at(-1)).slice(0, 60)).toBe(flat(voice.loads[0]).slice(0, 60));
  });

  it('Go there takes the reader to the kept paragraph', () => {
    leaveAPlace();
    open({ initialMode: 'read', fromTop: true });
    tap(by('le-read-go-to-place'));
    expect(by('le-read-kept')).toBeNull();
  });

  it('the anchor verse and Read Aloud come before the picture, and the title is said once', () => {
    open({ initialMode: 'read', fromTop: true });
    const before = (a, b) => !!(a.compareDocumentPosition(b) & Node.DOCUMENT_POSITION_FOLLOWING);
    const hero = by('le-read-hero');
    expect(before(container.querySelector('.le-wordfirst'), hero)).toBe(true);
    expect(before(container.querySelector('.le-aloud-cta'), hero)).toBe(true);
    expect(container.querySelector('.le-original')).toBeNull();
    open({ initialMode: 'read', record: { ...RECORD, displayTitle: 'Who Is Watching?' } });
    expect(container.querySelector('.le-original').textContent).toBe(LESSON.title);
  });
});

describe('the verses a lesson stands on', () => {
  it('shows the first few and keeps every one of the rest', () => {
    const refs = 'Isaiah 10:1; Isaiah 10:2; Acts 17:26; Matthew 26:52; Romans 12:21';
    mount(<WordFirst refs={refs} />);
    const [first, rest] = [...container.querySelectorAll('.le-wordfirst-ref')].map((x) => x.textContent);
    expect(anchorRefs(first)).toHaveLength(SHOWN);
    expect([...anchorRefs(first), ...anchorRefs(rest)]).toEqual(anchorRefs(refs));
    expect(container.querySelector('summary').textContent).toBe('and 2 more verses');
    mount(<WordFirst refs="Colossians 3:23" />);
    expect(container.querySelector('details')).toBeNull();
  });
});

describe('the doors on the Learn page', () => {
  const COURSES = [{ key: 'living-lessons', meta: { key: 'living-lessons', title: 'Living Lessons' }, schedule: [LESSON] }];
  const mode = () => container.querySelector('[role="tab"][aria-selected="true"]').textContent.trim();
  let opener, spoken;
  beforeEach(() => {
    spoken = [];
    window.SpeechSynthesisUtterance = function U(t) {
      this.text = t;
    };
    window.speechSynthesis = {
      speak: (u) => spoken.push(u.text),
      cancel() {},
      pause() {},
      resume() {},
      getVoices: () => [],
      addEventListener() {},
      removeEventListener() {},
    };
    mount(<LearnStudioPreview courses={COURSES} onOpenLesson={vi.fn()} onExit={vi.fn()} ownerDevice registerOpener={(f) => (opener = f)} />);
  });
  afterEach(() => {
    delete window.speechSynthesis;
    delete window.SpeechSynthesisUtterance;
  });

  it('a title opens Read, whatever the last mode was, and is quiet', () => {
    rememberLessonMode('watch');
    act(() => opener('living-lessons', LESSON.id, { mode: 'read', top: true }));
    expect(mode()).toBe('Read');
    expect(window.scrollTo).toHaveBeenCalledWith(0, 0);
    expect(spoken).toHaveLength(0);
  });

  it('Play opens the words with the device voice already speaking', () => {
    act(() => opener('living-lessons', LESSON.id, { mode: 'read', play: true }));
    expect(mode()).toBe('Read');
    expect(spoken.length).toBeGreaterThan(0);
  });
});
