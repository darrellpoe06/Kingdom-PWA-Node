// A camera tile never gives up and never goes black (DR-2597). Darrell 2026-12-31: "all the cameras come in and out."
import React from 'react';
import { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { TileLive } from '../components/Cameras.jsx';
import { keepLastPicture } from '../lib/camera-still.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let el;
let root;
beforeEach(() => {
  vi.useFakeTimers();
  el = document.body.appendChild(document.createElement('div'));
  root = createRoot(el);
});
afterEach(async () => {
  await act(async () => root.unmount());
  el.remove();
  vi.useRealTimers();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});
const pass = (ms) => act(async () => vi.advanceTimersByTimeAsync(ms));
const cam = { id: 'great_room', name: 'great room', kind: 'wyze', road: 'bridge' };
const show = () => act(async () => root.render(<TileLive cam={cam} token="t" liveMax={0} now={Date.now()} />));

describe('the house does not answer for a ticket', () => {
  it('asks again by itself, in words a person can read, and plays when it answers', async () => {
    let asks = 0;
    const aborted = Object.assign(new Error('signal is aborted without reason'), { name: 'AbortError' });
    vi.stubGlobal(
      'fetch',
      vi.fn(async () => {
        asks += 1;
        if (asks < 3) throw aborted;
        return { ok: true, status: 200, json: async () => ({ ticket: 'x' }) };
      })
    );
    await show();
    expect(asks).toBe(1);
    expect(el.textContent).toContain('Reconnecting');
    expect(el.textContent).not.toContain('signal is aborted');
    await pass(2000);
    expect(asks).toBe(2);
    await pass(4000);
    expect(asks).toBe(3);
    expect(el.querySelector('video')).toBeTruthy();
  });
  it('a stream that opens and never shows a picture is opened again', async () => {
    const fetched = vi.fn(async () => ({ ok: true, status: 200, json: async () => ({ ticket: 'x' }) }));
    vi.stubGlobal('fetch', fetched);
    await show();
    expect(fetched).toHaveBeenCalledTimes(1);
    for (let s = 0; s < 24; s += 1) await pass(1000);
    expect(fetched.mock.calls.length).toBeGreaterThan(1);
  });
});

describe('the last picture', () => {
  it('is kept from a video that has one, and never from one that has none', () => {
    const drawn = vi.fn();
    vi.spyOn(HTMLCanvasElement.prototype, 'getContext').mockReturnValue({ drawImage: drawn });
    vi.spyOn(HTMLCanvasElement.prototype, 'toDataURL').mockReturnValue('data:image/jpeg;base64,AA');
    const t = { video: { readyState: 4, videoWidth: 1280, videoHeight: 720 } };
    expect(keepLastPicture(t)).toBe(true);
    expect(t.still).toBe('data:image/jpeg;base64,AA');
    expect(drawn).toHaveBeenCalledWith(t.video, 0, 0, 640, 360);
    t.video = { readyState: 0, currentTime: 0 };
    expect(keepLastPicture(t)).toBe(false);
    expect(t.still).toBe('data:image/jpeg;base64,AA');
  });
});
