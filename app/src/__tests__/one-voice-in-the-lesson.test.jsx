// @vitest-environment jsdom
// =============================================================================
// One voice in the lesson, on and off the screen (DR-1753).
//
// Darrell 2026-12-01, the Read Aloud panel open over a playing lesson: "Don't
// work properly!!! With the reader?! Read this lesson?! ... nothing here." Then:
// "When the reader stops... then the one with a man's voice works... or else
// only the woman's." Then: "The main reading button. Does not keep reading when
// leaving the screen like the reader button bottom right."
//
// Measured: the new lesson look registered no read target, so the panel offered
// only "Read this page" and said "Ready" while the player spoke; the player read
// the System pick in the phone's own voice (a woman) while the page reader read
// it in the house reading voice (/voice-lite, a man); and the player held no
// background media session, so leaving the screen stopped it. These pin:
//   1. the System pick reads in the house voice, on the page reader's road;
//   2. a miss says why and hands over from that sentence;
//   3. the player holds the background session while it reads;
//   4. the lesson registers itself as the panel's "this lesson", playing or not;
//   5. the classic door stands down for the new look; the panel says Reading.
// =============================================================================
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { createCloneNarrator, chosenVoiceNarrator, liteClipFor } from '../lib/chosen-voice-narrator.js';
import { getReadTarget, setReadTarget, clearReadTarget } from '../lib/read-target.js';
import LessonExperience from '../components/learn-studio/LessonExperience.jsx';
import REAL_LESSON from '../lib/living-lessons/ll338-not-with-eyeservice.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const flush = async (n = 12) => {
  for (let i = 0; i < n; i += 1) await Promise.resolve();
};
const played = [];
class FakeAudio {
  play() {
    const src = this.src;
    if (src && !src.startsWith('data:')) {
      played.push(src);
      setTimeout(() => this.onended && this.onended(), 0);
    }
    return Promise.resolve();
  }
  pause() {}
}
const TEXT = 'In the beginning was the Word. And the Word was with God.';
beforeEach(() => {
  played.length = 0;
});

describe('the house voice road', () => {
  it('asks /voice-lite in the spoken form, the voice and the pace; a busy NAS is asked again', async () => {
    const asks = [];
    let busy = 1;
    const synth = vi.fn(async (o) => {
      asks.push(o);
      if (busy-- > 0) return { error: 'voice-lite-503' };
      return { url: 'blob:x' };
    });
    const clip = liteClipFor('male', { synth, mayTry: () => true, markMiss: vi.fn(), wait: async () => {} });
    const got = await clip('Read 2 Tim. 3:16.', 0, 1.5);
    expect(got).toEqual({ url: 'blob:x' });
    expect(asks).toHaveLength(2);
    expect(asks[0].voice).toBe('male');
    expect(asks[0].speed).toBe(1.5);
    expect(asks[0].timeoutMs).toBe(15000);
    expect(asks[0].text).toMatch(/chapter 3 verse 16/); // the page reader's own spoken form
  });

  it('a dark road is not asked, and a miss is marked so the next piece does not wait on it', async () => {
    const synth = vi.fn();
    expect(await liteClipFor('male', { synth, mayTry: () => false })('x', 1, 1)).toEqual({ error: 'voice-lite-down' });
    expect(synth).not.toHaveBeenCalled();
    const markMiss = vi.fn();
    await liteClipFor('male', { synth: async () => ({ error: 'voice-lite-404' }), mayTry: () => true, markMiss })('x', 1, 1);
    expect(markMiss).toHaveBeenCalledWith('voice-lite-404');
  });
});

describe('the System pick reads in the house voice', () => {
  it('PROVEN TO CATCH: no pick / System is the house voice, not the phone voice', async () => {
    const notes = [];
    const base = vi.fn();
    const houseClipFor = vi.fn(() => () => Promise.resolve({ url: 'blob:house-0' }));
    const make = chosenVoiceNarrator({ readVoiceId: () => 'system', base, houseClipFor, AudioCtor: FakeAudio });
    const n = make({ onNote: (l) => notes.push(l), onState: () => {} });
    expect(houseClipFor).toHaveBeenCalledWith('male');
    expect(base).not.toHaveBeenCalled();
    n.load('In the beginning was the Word.');
    n.play();
    await flush();
    expect(notes).toContain('The church’s reading voice is reading.');
  });

  it('a miss says why, then the phone voice reads from that sentence', async () => {
    const notes = [];
    const made = [];
    const base = (opts) => {
      const d = { opts, load: (t) => (d.loaded = t), play() {}, pause() {}, resume() {}, stop() {}, setRate() {} };
      made.push(d);
      return d;
    };
    const make = chosenVoiceNarrator({
      readVoiceId: () => 'system',
      base,
      houseClipFor: () => () => Promise.resolve({ error: 'voice-lite-503' }),
      AudioCtor: FakeAudio,
    });
    const n = make({ onNote: (l) => notes.push(l), onState: () => {} });
    n.load(TEXT);
    n.play();
    await flush(20);
    expect(notes[notes.length - 1]).toMatch(/^The church’s reading voice is busy reading for someone else.*The phone’s own voice reads from here\.$/);
    expect(made[0].loaded).toBe(TEXT);
  });
});

describe('the player keeps reading off the screen', () => {
  it('PROVEN TO CATCH: it holds the background session from the tap, says paused, and lets go at the end', async () => {
    vi.useFakeTimers();
    const calls = [];
    const background = {
      start: () => calls.push('start'),
      stop: () => calls.push('stop'),
      setState: (s) => calls.push(`state:${s}`),
      onControl: (h) => calls.push(typeof h.onPause === 'function' ? 'controls' : 'no-controls'),
    };
    const n = createCloneNarrator({ fetchClip: (t, i) => Promise.resolve({ url: `blob:${i}` }), AudioCtor: FakeAudio, background });
    n.load(TEXT);
    n.play();
    expect(calls.slice(0, 2)).toEqual(['start', 'controls']);
    n.pause();
    expect(calls).toContain('state:paused');
    n.resume();
    for (let k = 0; k < 10; k += 1) {
      await flush();
      await vi.advanceTimersByTimeAsync(1);
    }
    expect(calls[calls.length - 1]).toBe('stop');
    vi.useRealTimers();
  });
});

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
      houseClipFor: () => (t) => {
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

describe('the wiring', () => {
  it('the classic door stands down for the new look, and the panel never says Ready while the lesson reads', () => {
    const learn = readFileSync(resolve(__dirname, '../components/ChurchLearn.jsx'), 'utf8');
    expect(learn).toMatch(
      /const doorId = focusModule && openTutorId !== focusModule\.id && !\(experienceId === focusModule\.id && isExperienceLesson\(focusModule, course\)\)/
    );
    const panel = readFileSync(resolve(__dirname, '../components/TTSControl.jsx'), 'utf8');
    expect(panel).toMatch(/target && target\.playing \? `Reading \$\{target\.label\} in its player`/);
  });
});
