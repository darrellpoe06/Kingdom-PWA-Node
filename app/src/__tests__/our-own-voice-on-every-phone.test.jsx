// DR-2428 — our own man's and woman's voices run inside the browser, on any phone, with no internet once kept.
// @vitest-environment jsdom
import React from 'react';
import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { createRoot } from 'react-dom/client';
import { act } from 'react';
import { deviceVoiceKept, deviceVoicePiece, deviceVoiceReady, forgetDeviceVoice, keepDeviceVoice, _resetDeviceVoice } from '../lib/device-voice-piece.js';
import { liteClipFor } from '../lib/lesson-audio-voice.js';
import KeepVoiceButton, { keepVoiceWords } from '../components/KeepVoiceButton.jsx';
import { HOUSE_MAN_ID, HOUSE_WOMAN_ID } from '../lib/reading-voice.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
beforeEach(() => {
  _resetDeviceVoice();
  localStorage.clear();
});

describe('one sentence in our voice, made on this device', () => {
  const quick = { url: 'blob:1', ms: 100, audioSeconds: 2 };

  it('asks the model for the picked voice at the picked speed', async () => {
    const synth = vi.fn(async () => quick);
    for (const [speed, voice] of [
      [1, 'male'],
      [1.5, 'female'],
      [0.75, 'male'],
    ]) {
      expect(await deviceVoicePiece('In the beginning.', speed, voice, { ready: async () => true, synth })).toBe(quick);
      expect(synth).toHaveBeenLastCalledWith({ text: 'In the beginning.', voice, speed });
    }
  });

  it('a voice that is not kept here is never asked, and never downloaded in silence', async () => {
    const synth = vi.fn();
    expect(await deviceVoicePiece('x', 1, 'male', { ready: async () => false, synth })).toBeNull();
    expect(synth).not.toHaveBeenCalled();
  });

  it('a kept voice is known at once after a reload, and forgotten when it is taken off', async () => {
    await keepDeviceVoice('female', { download: async () => ({ ok: true, bytes: 1 }) });
    _resetDeviceVoice(); // the page was closed and opened again
    expect(deviceVoiceKept('female')).toBe(true);
    expect(deviceVoiceKept('male')).toBe(false);
    forgetDeviceVoice('female');
    expect(deviceVoiceKept('female')).toBe(false);
  });

  it('a download that failed keeps nothing and says so', async () => {
    expect(await keepDeviceVoice('male', { download: async () => ({ error: 'http-503' }) })).toEqual({ error: 'http-503' });
    expect(deviceVoiceKept('male')).toBe(false);
    expect(await deviceVoiceReady('male', async () => ({ state: 'downloadable' }))).toBe(false);
  });
});

describe('a lesson with no internet', () => {
  const none = { cache: () => null, makeUrl: () => 'blob:x' };

  it('PROVEN-TO-CATCH: with the voice kept and no server to ask, the lesson is read in that voice', async () => {
    const synth = vi.fn(async () => ({ error: 'voice-lite-401' }));
    const markMiss = vi.fn();
    const onDevice = vi.fn(async () => ({ url: 'blob:mine' }));
    const clip = await liteClipFor('male', { ...none, synth, markMiss, mayAsk: () => false, kept: () => true, onDevice })('Jesus wept.', 0, 1.25);
    expect(clip.url).toBe('blob:mine');
    expect(synth, 'it does not wait on a server it cannot reach').not.toHaveBeenCalled();
    expect(markMiss, 'a server that was not asked did not miss').not.toHaveBeenCalled();
    expect(onDevice.mock.calls[0].slice(1)).toEqual([1.25, 'male']);
  });

  it('the house server is asked first when it can answer, and the kept voice covers a miss', async () => {
    const onDevice = vi.fn(async () => ({ url: 'blob:mine' }));
    const good = vi.fn(async () => ({ url: 'blob:house' }));
    expect(
      (await liteClipFor('female', { ...none, synth: good, markMiss: vi.fn(), mayAsk: () => true, kept: () => true, onDevice })('Peace, be still.', 0, 1)).url
    ).toBe('blob:house');
    expect(onDevice).not.toHaveBeenCalled();
    const markMiss = vi.fn();
    const bad = async () => ({ error: 'voice-lite-timeout' });
    expect((await liteClipFor('female', { ...none, synth: bad, markMiss, mayAsk: () => true, kept: () => true, onDevice })('Peace, be still.', 1, 1)).url).toBe(
      'blob:mine'
    );
    expect(markMiss).toHaveBeenCalledWith('voice-lite-timeout');
  });
});

describe('the button beside the voice you picked', () => {
  let box;
  let root;
  beforeEach(() => {
    box = document.createElement('div');
    document.body.appendChild(box);
    root = createRoot(box);
  });
  afterEach(() => {
    act(() => root.unmount());
    box.remove();
  });
  const show = async (props) => {
    await act(async () => root.render(<KeepVoiceButton {...props} />));
    await act(async () => {});
  };

  it('says whose voice and its size before any data is spent, then says it is kept', async () => {
    const keep = vi.fn(async () => ({ ok: true, bytes: 1 }));
    await show({ voiceId: HOUSE_WOMAN_ID, check: async () => ({ state: 'downloadable' }), measure: async () => 77e6, keep });
    expect(box.textContent).toMatch(/Keep the woman’s voice on this device/);
    expect(box.textContent).toMatch(/77 MB, one time/);
    expect(keep).not.toHaveBeenCalled();
    await act(async () => box.querySelector('button').click());
    expect(keep.mock.calls[0][0]).toBe('female');
    expect(box.textContent).toMatch(/kept on this device\. It reads with no internet/);
    expect(box.querySelector('button')).toBeNull();
  });

  it('a keep that stopped offers itself again', async () => {
    await show({ voiceId: HOUSE_MAN_ID, check: async () => ({ state: 'downloadable' }), measure: async () => null, keep: async () => ({ error: 'offline' }) });
    await act(async () => box.querySelector('button').click());
    expect(box.textContent).toMatch(/did not finish/);
    expect(box.querySelector('button')).not.toBeNull();
  });

  it('a phone that cannot keep a voice, or a pick that is not ours, is shown nothing', async () => {
    await show({ voiceId: HOUSE_MAN_ID, check: async () => ({ state: 'unsupported' }), measure: async () => 1 });
    expect(box.textContent).toBe('');
    await show({ voiceId: 'person:darrell', check: async () => ({ state: 'downloadable' }), measure: async () => 1 });
    expect(box.textContent).toBe('');
  });

  it('no percentage is shown without a real size', () => {
    expect(keepVoiceWords({ gender: 'male', state: 'downloadable', size: null, progress: { loaded: 5 } }).line).not.toMatch(/%/);
    expect(keepVoiceWords({ gender: 'male', state: 'downloadable', size: 100, progress: { loaded: 50 } }).line).toMatch(/50%/);
  });
});
