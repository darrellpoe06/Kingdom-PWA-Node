// @vitest-environment jsdom
// The voice you picked reads everywhere, and never turns into another kind on its own (DR-2426).
// Darrell 2026-12-27: "Sometimes I hear a man's voice others a womans... I want to have total control."
import { describe, it, expect, beforeEach } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { genderOfPick, phoneVoiceFor, myPhoneVoice, houseVoiceURI, readingPitch } from '../lib/whose-voice.js';
import { HOUSE_MAN_ID, HOUSE_WOMAN_ID, isSystemVoiceId, saveReadingVoiceId } from '../lib/reading-voice.js';
import { chosenVoiceNarrator, waitingLine } from '../lib/chosen-voice-narrator.js';

const MAN = { voiceURI: 'm', name: 'Microsoft David', lang: 'en-US' };
const WOMAN = { voiceURI: 'w', name: 'Microsoft Zira', lang: 'en-US' };
const wait = (ms = 20) => new Promise((r) => setTimeout(r, ms));

beforeEach(() => localStorage.clear());

describe('whose voice', () => {
  it('the house voice is one voice: the man unless the woman was picked', () => {
    for (const id of ['system', '', null, HOUSE_MAN_ID]) expect(genderOfPick(id)).toBe('male');
    expect(genderOfPick(HOUSE_WOMAN_ID)).toBe('female');
    expect(genderOfPick('person:darrell')).toBe('male');
    expect(isSystemVoiceId(HOUSE_WOMAN_ID)).toBe(true);
  });
  it('the phone reads the pick in its own voice of that kind, or lower when it has no man', () => {
    expect(phoneVoiceFor(HOUSE_MAN_ID, [WOMAN, MAN])).toMatchObject({ voice: MAN, matched: true });
    expect(phoneVoiceFor(HOUSE_WOMAN_ID, [MAN, WOMAN])).toMatchObject({ voice: WOMAN, matched: true });
    const none = phoneVoiceFor(HOUSE_MAN_ID, [WOMAN]);
    expect(none.matched).toBe(false);
    expect(none.pitch).toBeLessThan(1);
    expect(phoneVoiceFor('w', [MAN, WOMAN]).voice).toBe(WOMAN);
    saveReadingVoiceId(HOUSE_WOMAN_ID);
    expect(myPhoneVoice([MAN, WOMAN]).voice).toBe(WOMAN);
  });
  it('a phone voice pinned to the System voice stays, and the shaped sound is heard', () => {
    const o = { available: [MAN, WOMAN], overrides: { 'system-default': 'w' }, assignments: {} };
    expect(houseVoiceURI('system', o)).toBe('w');
    expect(houseVoiceURI(HOUSE_MAN_ID, o)).toBe('m');
    expect(readingPitch({ id: 'system', voices: [MAN], uri: 'm', castPitch: 1, shaped: 0.8 })).toBe(0.8);
    expect(readingPitch({ id: 'system', voices: [MAN], uri: 'm', castPitch: 1, shaped: 1 })).toBe(1);
    expect(readingPitch({ id: 'system', voices: [WOMAN], uri: 'w', castPitch: 1, shaped: 1 })).toBeLessThan(1);
    expect(readingPitch({ id: 'person:darrell', voices: [WOMAN], uri: 'w', castPitch: 0.7, shaped: 1.2 })).toBe(0.7);
  });
  it('no reader decides a man or a woman for itself any more', () => {
    for (const f of ['use-read-aloud.js', 'chosen-voice-narrator.js']) {
      const src = readFileSync(resolve(process.cwd(), 'src/lib', f), 'utf8');
      expect(src).not.toMatch(/SYSTEM_VOICE\.gender/);
      expect(src).toMatch(/(genderOfPick|voiceKeyOfPick)\(/);
    }
    for (const f of ['tts.js', 'use-cast-read.js']) expect(readFileSync(resolve(process.cwd(), 'src/lib', f), 'utf8')).toContain('myPhoneVoice(');
  });
});

describe('a lesson keeps the kind of voice it began in', () => {
  class FakeAudio {
    set src(v) {
      this._s = v;
      if (String(v).startsWith('clip')) setTimeout(() => this.onended && this.onended(), 1);
    }
    get src() {
      return this._s;
    }
    play() {
      return Promise.resolve();
    }
    pause() {}
  }
  const lesson =
    'The first sentence is here for us to read together today. The second sentence comes right after it in the reading. The third sentence is the last one we will hear now.';
  const start = (voices, fails) => {
    const asked = [];
    const phone = [];
    const notes = [];
    const states = [];
    const base = (o) => ({
      status: 'idle',
      setVoice(v) {
        phone.push(['voice', v.voiceURI]);
      },
      setPitch(p) {
        phone.push(['pitch', p]);
      },
      setRate() {},
      load(t) {
        phone.push(['load', t]);
      },
      play() {
        phone.push(['play']);
        o.onState({ status: 'playing', segmentIndex: 0 });
      },
      pause() {},
      resume() {},
      stop() {},
    });
    const make = chosenVoiceNarrator({
      readVoiceId: () => 'system',
      base,
      AudioCtor: FakeAudio,
      hasKey: () => true,
      audioRoad: () => true,
      phoneVoices: () => voices,
      systemClipFor: (g) => async (t, i) => {
        asked.push([g, i]);
        return fails(i, asked) ? { error: 'voice-lite-500' } : { url: `clip${i}` };
      },
    });
    const n = make({ onNote: (x) => notes.push(x), onState: (s) => states.push(s) });
    n.load(lesson);
    n.play();
    return { n, asked, phone, notes, states };
  };
  it('asks for the man, the same as the page reader does', async () => {
    const r = start([MAN], () => false);
    await wait();
    expect(new Set(r.asked.map((a) => a[0]))).toEqual(new Set(['male']));
  });
  it('waits at the sentence when this phone has only a woman, and goes on only after play', async () => {
    const r = start([WOMAN], (i) => i >= 1);
    await wait(60);
    expect(r.phone).toEqual([]);
    expect(r.states.at(-1)).toEqual({ status: 'paused', segmentIndex: 1 });
    expect(r.notes.at(-1)).toBe(waitingLine('male'));
    r.n.resume();
    await wait(60);
    expect(r.phone.some((p) => p[0] === 'play')).toBe(true);
    expect(r.phone.find((p) => p[0] === 'pitch')[1]).toBeLessThan(1);
  });
  it('goes on by itself in a man’s voice when the phone has one', async () => {
    const r = start([WOMAN, MAN], (i) => i >= 1);
    await wait(60);
    expect(r.phone[0]).toEqual(['voice', 'm']);
    expect(r.phone.some((p) => p[0] === 'play')).toBe(true);
  });
  it('one sentence that did not come is asked for again, and the voice never changes', async () => {
    let missed = false;
    const r = start([WOMAN], (i) => {
      if (i === 1 && !missed) {
        missed = true;
        return true;
      }
      return false;
    });
    await wait(80);
    expect(r.phone).toEqual([]);
    expect(r.asked.filter((a) => a[1] === 1)).toHaveLength(2);
  });
});
