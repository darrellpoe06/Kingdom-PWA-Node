// @vitest-environment jsdom
// =============================================================================
// The panel's "Read this lesson" is this lesson's own player (DR-1753).
//
// Darrell 2026-12-01, the Read Aloud panel open over a playing lesson in the
// new look: "Don't work properly!!! With the reader?! Read this lesson?! ...
// nothing here." Measured: the new look registered no read target, and the
// classic door stayed registered pointing at the old guide, so the panel
// offered only "Read this page" and said "Ready" while the player spoke.
// (The house voice and the screen-off session in this player are DR-1705.)
// These pin:
//   1. the lesson registers itself as the panel's "this lesson"; the panel's
//      button plays THIS player; `playing` says when it is speaking;
//   2. the registry carries `playing` and `stop`;
//   3. the classic door stands down for the new look, and the panel never
//      says "Ready" while the lesson reads;
//   4. "Which reader?!!! ... keeping all functions for both... integrated":
//      while the lesson's player holds the reading, the panel is a second
//      remote for it (pause, resume, stop, back, next, top), never a second voice.
// =============================================================================
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { chosenVoiceNarrator } from '../lib/chosen-voice-narrator.js';
import { getReadTarget, setReadTarget, clearReadTarget } from '../lib/read-target.js';
import LessonExperience from '../components/learn-studio/LessonExperience.jsx';
import LessonRemote, { lessonHolds, lessonStatusWord } from '../components/LessonRemote.jsx';
import REAL_LESSON from '../lib/living-lessons/ll338-not-with-eyeservice.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const flush = async (n = 12) => {
  for (let i = 0; i < n; i += 1) await Promise.resolve();
};
class FakeAudio {
  play() {
    return Promise.resolve();
  }
  pause() {}
}

describe('the panel reads this lesson in this player', () => {
  let container, root;
  beforeEach(() => {
    window.speechSynthesis = {
      speaking: false,
      pending: false,
      paused: false,
      speak() {},
      cancel() {},
      pause() {},
      resume() {},
      getVoices: () => [],
      addEventListener() {},
      removeEventListener() {},
    };
    window.SpeechSynthesisUtterance = class {
      constructor(t) {
        this.text = t;
      }
    };
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });
  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('PROVEN TO CATCH: the lesson registers "this lesson"; the panel button plays this player; it says when it is playing', async () => {
    const asked = [];
    const createNarrator = chosenVoiceNarrator({
      readVoiceId: () => 'system',
      audioRoad: () => true,
      systemClipFor: () => (t) => {
        asked.push(t);
        return new Promise(() => {});
      },
      AudioCtor: FakeAudio,
    });
    await act(async () => {
      root.render(<LessonExperience lesson={REAL_LESSON} record={null} onExit={() => {}} initialMode="read" createNarrator={createNarrator} />);
    });
    const t = getReadTarget();
    expect(t && t.label).toBe('this lesson');
    expect(t.playing).toBe(false);
    await act(async () => {
      t.open();
      await flush();
    });
    expect(asked.length).toBe(1);
    expect(getReadTarget().playing).toBe(true);
    act(() => root.unmount());
    root = createRoot(container);
    expect(getReadTarget()).toBeNull();
  });

  it('the registry carries playing and stop, and nothing else changes for a text target', () => {
    const stop = () => {};
    setReadTarget('x', { label: 'this lesson', open: () => {}, playing: true, stop });
    expect(getReadTarget()).toMatchObject({ playing: true, stop });
    clearReadTarget('x');
    setReadTarget('y', { label: 'this chapter', text: 'words' });
    expect(getReadTarget()).toMatchObject({ playing: false, stop: null });
    clearReadTarget('y');
  });
});

describe('the panel is a second remote for the lesson player (one reading, two remotes)', () => {
  let container, root;
  beforeEach(() => {
    container = document.createElement('div');
    document.body.appendChild(container);
    root = createRoot(container);
  });
  afterEach(() => {
    act(() => root.unmount());
    container.remove();
  });

  it('PROVEN TO CATCH: the lesson hands the panel its pause, resume, next, back and top; status follows the player', async () => {
    const asked = [];
    const createNarrator = chosenVoiceNarrator({
      readVoiceId: () => 'system',
      audioRoad: () => true,
      systemClipFor: () => (t) => {
        asked.push(t);
        return new Promise(() => {});
      },
      AudioCtor: FakeAudio,
    });
    await act(async () => {
      root.render(<LessonExperience lesson={REAL_LESSON} record={null} onExit={() => {}} initialMode="read" createNarrator={createNarrator} />);
    });
    let t = getReadTarget();
    expect(t.status).toBe('idle');
    for (const k of ['pause', 'resume', 'nextParagraph', 'prevParagraph', 'top']) expect(typeof t[k]).toBe('function');
    expect(t.next).toBeNull(); // the hands-free next-piece contract stays the lesson's to claim, not the paragraph step
    expect(lessonHolds(t, false)).toBe(false);
    await act(async () => {
      t.open();
      await flush();
    });
    t = getReadTarget();
    expect(t.status).toBe('playing');
    expect(lessonHolds(t, false)).toBe(true);
    expect(lessonHolds(t, true)).toBe(false); // the panel's own reading keeps its own controls
    await act(async () => {
      t.pause();
      await flush();
    });
    t = getReadTarget();
    expect(t.status).toBe('paused');
    expect(lessonStatusWord(t)).toBe('Paused — this lesson in its player');
    await act(async () => {
      t.resume();
      await flush();
    });
    expect(getReadTarget().status).toBe('playing');
    const before = asked.length;
    await act(async () => {
      getReadTarget().nextParagraph();
      await flush();
    });
    expect(asked.length).toBeGreaterThan(before);
  });

  it('PROVEN TO CATCH: each panel button calls the player, and Resume replaces Pause while paused', () => {
    const calls = [];
    const fn = (k) => () => calls.push(k);
    const t = {
      label: 'this lesson',
      status: 'playing',
      pause: fn('pause'),
      resume: fn('resume'),
      stop: fn('stop'),
      nextParagraph: fn('next'),
      prevParagraph: fn('prev'),
      top: fn('top'),
    };
    act(() => root.render(<LessonRemote target={t} />));
    const click = (id) => act(() => container.querySelector(`[data-testid="lesson-remote-${id}"]`).click());
    for (const id of ['playpause', 'stop', 'prev', 'next', 'top']) click(id);
    expect(calls).toEqual(['pause', 'stop', 'prev', 'next', 'top']);
    act(() => root.render(<LessonRemote target={{ ...t, status: 'paused' }} />));
    expect(container.querySelector('[data-testid="lesson-remote-playpause"]').textContent).toMatch(/Resume/);
    click('playpause');
    expect(calls.at(-1)).toBe('resume');
    const thrower = {
      ...t,
      pause: () => {
        throw new Error('no');
      },
    };
    act(() => root.render(<LessonRemote target={thrower} />));
    expect(() => click('playpause')).not.toThrow();
  });

  it('a text target or no target never takes the panel over', () => {
    expect(lessonHolds(null, false)).toBe(false);
    expect(lessonHolds({ label: 'this chapter', status: null, pause: null }, false)).toBe(false);
    expect(lessonStatusWord({ label: 'this chapter', status: null })).toBe('');
  });
});

describe('the wiring', () => {
  it('the classic door stands down for the new look, and the panel never says Ready while the lesson reads', () => {
    const learn = readFileSync(resolve(__dirname, '../components/ChurchLearn.jsx'), 'utf8');
    expect(learn).toMatch(
      /const doorId = focusModule && openTutorId !== focusModule\.id && !\(experienceId === focusModule\.id && isExperienceLesson\(focusModule, course\)\)/
    );
    const panel = readFileSync(resolve(__dirname, '../components/TTSControl.jsx'), 'utf8');
    expect(panel).toMatch(/: lessonStatusWord\(target\) \|\| 'Ready'\) \+ standInNote/);
    expect(panel).toMatch(/\{lessonHolds\(target, isReading\) \? <LessonRemote target=\{target\} \/> : !isReading \? \(/);
  });
});
