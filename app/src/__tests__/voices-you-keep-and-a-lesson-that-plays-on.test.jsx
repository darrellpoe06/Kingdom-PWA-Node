// A lesson plays on like music, in voices a person downloads once (DR-2533). Darrell 2026-12-29: "no matter what, anytime I
// go outside the app, it stops reading", and "give us an option to download a voice that's permanent."
// @vitest-environment jsdom
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { existsSync } from 'node:fs';
import { resolve } from 'node:path';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createCloneNarrator, chosenVoiceNarrator } from '../lib/chosen-voice-narrator.js';
import { liteClipFor } from '../lib/lesson-audio-voice.js';
import { NO_SUCH_VOICE, synthesizeLite } from '../lib/voice-service.js';
import { DEVICE_VOICES, deviceVoiceFiles } from '../lib/device-voice.js';
import { genderOfPick, voiceKeyOfPick } from '../lib/whose-voice.js';
import { HOUSE_MAN_ID, houseVoiceId, isSystemVoiceId } from '../lib/reading-voice.js';
import { createClipSource } from '../lib/clip-cache.js';
import VoiceShelf, { pickFor, shelfLine } from '../components/VoiceShelf.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const TEXT = Array.from({ length: 24 }, (_, i) => `This is sentence number ${i + 1} of the lesson for today.`).join(' ');
const tick = (ms = 0) => vi.advanceTimersByTimeAsync(ms);
const EACH = 4; // seconds a sentence takes

let parts; // what the phone was handed: how many sentences each sound held
class Phone {
  constructor() {
    this.src = '';
    this.currentTime = 0;
    this.playbackRate = 1;
  }
  play() {
    if (this.src.startsWith('data:')) return Promise.resolve();
    if (this.on !== this.src) {
      this.on = this.src;
      this.currentTime = 0;
      parts.push(this.src);
    }
    const long = (Number(this.src.split('x')[1]) || 1) * EACH;
    clearInterval(this.timer);
    this.timer = setInterval(() => {
      this.currentTime += 0.5 * this.playbackRate;
      this.ontimeupdate && this.ontimeupdate();
      if (this.currentTime >= long) {
        clearInterval(this.timer);
        this.onended && this.onended();
      }
    }, 500);
    return Promise.resolve();
  }
  pause() {
    clearInterval(this.timer);
    this.onpause && this.onpause();
  }
}
const join = vi.fn(async (blobs) => ({ blob: { size: 9, n: blobs.length }, offsets: blobs.map((_, i) => i * EACH), duration: blobs.length * EACH }));
const make = (over = {}) => {
  const states = [];
  const events = [];
  const n = createCloneNarrator({
    AudioCtor: Phone,
    fallback: () => {
      throw new Error('the phone’s own voice was asked');
    },
    fetchClip: async (_t, i, pace) => ({ url: `blob:${i}@${pace}`, blob: { size: 5 } }),
    ahead: 600,
    join,
    makeUrl: (b) => `blob:joinedx${b.n}`,
    onState: (s) => states.push(s),
    onEvent: (k, d) => events.push([k, d]),
    ...over,
  });
  n.load(TEXT);
  return { n, states, events };
};

beforeEach(() => {
  parts = [];
  join.mockClear();
  localStorage.clear();
});

describe('the lesson plays on like music', () => {
  beforeEach(() => vi.useFakeTimers());
  afterEach(() => vi.useRealTimers());

  it('after the first sentence the rest is one recording, and every sentence is still followed, once, in order', async () => {
    const { n, states } = make();
    n.play();
    await tick(24 * EACH * 1000 + 3000);
    expect(parts).toEqual(['blob:0@1', 'blob:joinedx23']);
    const seen = states.filter((s) => s.status === 'playing').map((s) => s.segmentIndex);
    expect([...new Set(seen)]).toEqual(Array.from({ length: 24 }, (_, i) => i));
    expect(states.at(-1).status).toBe('idle');
  });

  it('a new speed is heard at once, and nothing is said twice or skipped', async () => {
    const { n, states } = make();
    n.play();
    await tick(10000);
    const at = states.at(-1).segmentIndex;
    n.setRate(1.5);
    await tick(EACH * 1000);
    expect(parts.at(-1)).toMatch(/@1\.5|joined/);
    await tick(24 * EACH * 1000);
    const seen = states.filter((s) => s.status === 'playing' && s.segmentIndex >= at).map((s) => s.segmentIndex);
    expect([...new Set(seen)]).toEqual(Array.from({ length: 24 - at }, (_, i) => at + i));
    expect(states.at(-1).status).toBe('idle');
  });

  it('a phone that cannot join or play a joined one gets the sentences, one by one', async () => {
    const { n } = make({ join: async () => null });
    n.play();
    await tick(24 * EACH * 1000 + 5000);
    expect(parts).toHaveLength(24);
  });

  it('a pause the phone made, and gave back, is a pause and then playing again', async () => {
    let phone;
    class Kept extends Phone {
      constructor() {
        super();
        phone = this;
      }
    }
    const { n, states } = make({ AudioCtor: Kept });
    n.play();
    await tick(6000);
    phone.pause();
    expect(states.at(-1).status).toBe('paused');
    phone.play();
    phone.onplay();
    expect(states.at(-1).status).toBe('playing');
    n.stop();
  });

  it('when a person’s own voice cannot answer, our house voice reads on, never the phone’s that stops off the screen', async () => {
    const notes = [];
    const house = vi.fn(async (_t, i) => ({ url: `blob:house${i}` }));
    const n = chosenVoiceNarrator({
      readVoiceId: () => 'person:darrell',
      clipFor: () => async () => ({ error: 'voice-service-timeout' }),
      systemClipFor: () => house,
      base: () => {
        throw new Error('the phone’s own voice was asked');
      },
      AudioCtor: Phone,
      hasKey: () => true,
      kept: () => false,
      keep: async () => {},
      readCloneState: async () => null,
      phoneVoices: () => [],
    })({ onState() {}, onNote: (l) => notes.push(l) });
    n.load(TEXT);
    n.play();
    await tick(3000);
    expect(parts[0]).toBe('blob:house0');
    expect(notes.at(-1)).toMatch(/Our house voice reads from here\./);
    n.stop();
  });
});

describe('voices downloaded once', () => {
  it('each voice is named, has a sample to hear first, and its own files', () => {
    for (const [key, v] of Object.entries(DEVICE_VOICES)) {
      expect(existsSync(resolve(process.cwd(), 'public/voice-samples', `${v.person.toLowerCase()}.mp3`)), v.person).toBe(true);
      expect(deviceVoiceFiles(key)[1].url).toContain(`${v.id}.onnx`);
      expect(voiceKeyOfPick(pickFor(key))).toBe(key);
      expect(genderOfPick(pickFor(key))).toBe(v.kind);
      expect(isSystemVoiceId(pickFor(key))).toBe(true);
    }
    expect(voiceKeyOfPick('system')).toBe('male');
    expect(voiceKeyOfPick(houseVoiceId('nobody'))).toBe('male');
  });

  it('a house that has not got the voice says so; its own kind reads, and is not kept under that name', async () => {
    const other = { ok: true, status: 200, headers: { get: (h) => (h === 'Content-Type' ? 'audio/wav' : null) }, blob: async () => new Blob(['x']) };
    expect(await synthesizeLite({ text: 'Hi', voice: 'john', fetchImpl: async () => other, retries: 0, origin: '' })).toEqual({ error: NO_SUCH_VOICE });
    const asked = [];
    const kept = [];
    const get = liteClipFor('kristin', {
      synth: async ({ voice }) => {
        asked.push(voice);
        return voice === 'kristin' ? { error: NO_SUCH_VOICE } : { url: 'blob:w', blob: { size: 4 } };
      },
      cache: () => ({ get: async () => null, put: async (k) => kept.push(k) }),
      markMiss: () => {},
      mayAsk: () => true,
      kept: () => false,
      onDevice: async () => null,
    });
    expect((await get('One.', 0, 1)).url).toBe('blob:w');
    await get('Two.', 1, 1);
    expect(asked).toEqual(['kristin', 'female', 'female']);
    const same = liteClipFor('female', {
      synth: async () => ({ url: 'b', blob: { size: 4 } }),
      cache: () => ({ get: async () => null, put: async (k) => kept.push(k) }),
      kept: () => false,
      mayAsk: () => true,
    });
    await same('One.', 0, 1);
    expect(kept[2], 'kept under the woman’s own name').toBe(kept[0]);
    const put = vi.fn();
    await createClipSource({
      keys: ['k'],
      cache: { get: async () => null, put },
      fetchBlob: async () => ({ blob: { size: 4 }, keep: false }),
      makeUrl: () => 'u',
      isAudio: async () => true,
    }).clip(0);
    expect(put).not.toHaveBeenCalled();
  });

  it('the shelf: hear it, download it, read in it, take it off', async () => {
    const box = document.body.appendChild(document.createElement('div'));
    const root = createRoot(box);
    const here = new Set(['male']);
    const pick = vi.fn();
    const props = {
      onPick: pick,
      voiceId: HOUSE_MAN_ID,
      check: async ({ voice }) => ({ state: here.has(voice) ? 'ready' : 'downloadable', cached: { runtime: here.size > 0 } }),
      keep: vi.fn(async (k, { onProgress }) => {
        onProgress({ loaded: 30e6 });
        here.add(k);
        return { ok: true };
      }),
      remove: async ({ voice }) => here.delete(voice),
    };
    await act(async () => root.render(<VoiceShelf {...props} />));
    const row = (k) => box.querySelector(`[data-testid="shelf-${k}"]`);
    const press = (k, words) => act(async () => [...row(k).querySelectorAll('button')].find((b) => b.textContent.includes(words)).click());
    expect(row('male').textContent).toContain('Reading in this voice');
    expect(row('john').textContent).toContain('63 MB, one time');
    await press('john', 'Download');
    expect(props.keep).toHaveBeenCalledWith('john', expect.anything());
    expect(row('john').textContent).toContain('On this phone. Reads with no internet.');
    await press('john', 'Read in this voice');
    expect(pick).toHaveBeenCalledWith('system:john');
    await press('john', 'Take off this phone');
    expect(row('john').textContent).toContain('Download');
    expect(shelfLine({ state: 'downloadable', error: 'x' })).toMatch(/did not finish/);
    act(() => root.unmount());
  });
});
