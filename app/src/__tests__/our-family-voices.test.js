// Darrell, 2026-12-30, naming twelve voices for his family (DR-2539). Each is offered only when the house has it, reads under its own
// name only, and hands over to our own man or woman when the house cannot speak.
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { familyVoicesHere, forgetFamilyVoicesForTests } from '../lib/family-voices-here.js';
import { DEVICE_VOICES, FAMILY_VOICES } from '../lib/our-voices.js';
import { deviceVoiceKept, deviceVoiceReady } from '../lib/device-voice-piece.js';
import { genderOfPick, voiceKeyOfPick } from '../lib/whose-voice.js';
import { houseVoiceId } from '../lib/reading-voice.js';
import { liteClipFor } from '../lib/lesson-audio-voice.js';
import { FAMILY_FIRST_TIMEOUT_MS, LITE_FIRST_TIMEOUT_MS, firstTimeoutFor } from '../lib/voice-service.js';

const MEN = ['Michael', 'James', 'Joseph', 'Bo', 'Isaac'];
const WOMEN = ['Nancy', 'Elaine', 'Sharon', 'Cheryl', 'Jeanette', 'Lynette', 'Anice'];
const of = (kind) =>
  Object.values(FAMILY_VOICES)
    .filter((v) => v.kind === kind)
    .map((v) => v.person);

describe('the twelve', () => {
  it('are the names he gave, and none takes the name of a voice already here', () => {
    expect(of('male')).toEqual(MEN);
    expect(of('female')).toEqual(WOMEN);
    for (const k of Object.keys(FAMILY_VOICES)) expect(DEVICE_VOICES[k]).toBeUndefined();
  });
  it('are the ones the house service knows', () => {
    const server = readFileSync('../infra/nas-voice-lite/voice_lite_server.py', 'utf8');
    const list = /^FAMILY = \(([^)]*)\)/m.exec(server)[1].match(/[a-z]+/g);
    expect(list).toEqual(Object.keys(FAMILY_VOICES));
  });
  it('a pick reads in that voice, and stands in as its own kind', () => {
    expect(voiceKeyOfPick(houseVoiceId('anice'))).toBe('anice');
    expect(genderOfPick(houseVoiceId('anice'))).toBe('female');
    expect(genderOfPick(houseVoiceId('bo'))).toBe('male');
  });
  it('is never read by another voice kept on this phone', async () => {
    expect(deviceVoiceKept('michael')).toBe(false);
    expect(await deviceVoiceReady('michael', async () => ({ state: 'ready' }))).toBe(false);
  });
});

describe('what the house has', () => {
  beforeEach(forgetFamilyVoicesForTests);
  const says = (body, ok = true) => vi.fn(async () => ({ ok, json: async () => body }));
  it('is offered, and only that', async () => {
    const f = says({ ok: true, voices: ['male'], family: ['anice', 'bo', 'stranger'] });
    expect(await familyVoicesHere({ fetchImpl: f })).toEqual(['anice', 'bo']);
    await familyVoicesHere({ fetchImpl: f });
    expect(f).toHaveBeenCalledTimes(1);
  });
  it('an older house, or none, offers none and is asked again', async () => {
    expect(await familyVoicesHere({ fetchImpl: says({ ok: true, voices: ['male'] }) })).toEqual([]);
    const down = vi.fn(async () => {
      throw new Error('no road');
    });
    expect(await familyVoicesHere({ fetchImpl: down })).toEqual([]);
    expect(await familyVoicesHere({ fetchImpl: says({ family: ['nancy'] }) })).toEqual(['nancy']);
  });
});

describe('when the house cannot speak it', () => {
  const make = (answers) => {
    const asked = [];
    const synth = async ({ voice }) => {
      asked.push(voice);
      const a = answers(voice, asked.length);
      return a ? { url: `u-${voice}`, blob: { size: 9 } } : { error: 'voice-lite-503' };
    };
    return {
      asked,
      clip: liteClipFor('anice', {
        synth,
        cache: () => null,
        markMiss: () => {},
        mayAsk: () => true,
        kept: () => false,
        onDevice: async () => null,
        makeUrl: () => 'u',
      }),
    };
  };
  it('from the start, our own woman reads and goes on reading', async () => {
    const { asked, clip } = make((v) => v !== 'anice');
    expect((await clip('One.', 0, 1)).url).toBe('u-female');
    await clip('Two.', 1, 1);
    expect(asked).toEqual(['anice', 'female', 'female']);
  });
  it('one miss in the middle is asked again and does not change the voice', async () => {
    const { clip } = make((v, n) => v !== 'anice' || n !== 2);
    expect((await clip('One.', 0, 1)).url).toBe('u-anice');
    expect((await clip('Two.', 1, 1)).error).toBeTruthy();
    expect((await clip('Two.', 1, 1)).url).toBe('u-anice');
  });
  it('and it is given the time it takes to make', () => {
    expect(firstTimeoutFor('anice')).toBe(FAMILY_FIRST_TIMEOUT_MS);
    expect(firstTimeoutFor('male')).toBe(LITE_FIRST_TIMEOUT_MS);
  });
});

describe('on the shelf', () => {
  it('they come first, are heard from the house, and one tap reads in them', async () => {
    globalThis.IS_REACT_ACT_ENVIRONMENT = true;
    const { act, createElement } = await import('react');
    const { createRoot } = await import('react-dom/client');
    const { default: Rows } = await import('../components/FamilyVoiceRows.jsx');
    const box = document.createElement('div');
    const root = createRoot(box);
    const onPick = vi.fn();
    const played = [];
    const speak = vi.fn(async ({ voice }) => (voice === 'bo' ? { error: 'x' } : { url: `u-${voice}` }));
    class Sound {
      constructor(u) {
        played.push(u);
      }
      play = async () => {};
      pause() {}
    }
    await act(async () =>
      root.render(createElement(Rows, { here: async () => ['anice', 'bo'], speak, AudioCtor: Sound, onPick, name: '', small: '', btn: '' }))
    );
    const press = (label) => act(async () => box.querySelector(`[aria-label="${label}"]`).click());
    await press('Hear Anice');
    expect(played).toEqual(['u-anice']);
    await press('Read in Anice’s voice');
    expect(onPick).toHaveBeenCalledWith(houseVoiceId('anice'));
    await press('Hear Bo');
    expect(box.textContent).toContain('did not answer');
    act(() => root.unmount());
    expect(readFileSync('src/components/VoiceShelf.jsx', 'utf8').indexOf('<FamilyVoiceRows')).toBeLessThan(
      readFileSync('src/components/VoiceShelf.jsx', 'utf8').indexOf('Voices to keep on this phone</h3>')
    );
  });
});
