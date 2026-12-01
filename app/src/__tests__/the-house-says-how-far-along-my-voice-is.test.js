// =============================================================================
// the-house-says-how-far-along-my-voice-is (DR-1709, under DR-1360)
//
// Darrell, 2026-11-30: "We don't need Tailscale!!!!!! Stop believing lies."
// DR-1685 said the clone's install state could not be seen without a runner's
// tailnet key. The NAS reports itself: heartbeat.py writes `voice_clone` (the
// installer's step, from its own files) into its agent_inbox row; migration
// 0346 passes it through nas_heartbeat_receipt() field by field; the reader's
// line says which step the house is on. These cases pin:
//   1. the receipt's clone state is read, and an unknown step is not guessed;
//   2. one plain sentence per step, with the daily retry and an old stamp named;
//   3. the hand-over line in the new look carries the house's step (fails
//      against the narrator before DR-1709);
//   4. the receipt rebuilds the clone's fields from a fixed list, nothing raw.
// =============================================================================
import { describe, it, expect, vi } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { cloneStateOf, cloneStateLine, fetchCloneState, lastCloneState } from '../lib/voice-clone-state.js';
import { chosenVoiceNarrator } from '../lib/chosen-voice-narrator.js';

const NOW = Date.parse('2026-11-30T22:30:00Z');
const RECEIPT = {
  seen: true,
  at: '2026-11-30T22:15:00Z',
  voice_clone: { step: 'torch', of: 2, tried_at: '2026-11-30T03:00:00Z', next_try_at: '2026-12-01T03:00:00Z' },
};
const flush = async (n = 12) => {
  for (let i = 0; i < n; i += 1) await Promise.resolve();
};

describe('the receipt is read plainly', () => {
  it('reads the step, its place and the daily retry', () => {
    const s = cloneStateOf(RECEIPT);
    expect(s).toMatchObject({ step: 'torch', of: 2, rtf: null });
    expect(s.nextTryAt).toBe(Date.parse('2026-12-01T03:00:00Z'));
  });

  it('an older heartbeat with no clone, or a step it does not know, is null: never guessed', () => {
    expect(cloneStateOf({ seen: true, at: RECEIPT.at })).toBeNull();
    expect(cloneStateOf({ seen: false })).toBeNull();
    expect(cloneStateOf({ seen: true, voice_clone: { step: 'rm -rf' } })).toBeNull();
    expect(cloneStateOf(null)).toBeNull();
  });

  it('fetchCloneState asks the receipt and keeps the answer; a refusal is null, never a throw', async () => {
    const rpc = vi.fn(async () => ({ data: RECEIPT, error: null }));
    expect((await fetchCloneState({ supabase: { rpc } })).step).toBe('torch');
    expect(rpc).toHaveBeenCalledWith('nas_heartbeat_receipt');
    expect(lastCloneState().step).toBe('torch');
    expect(await fetchCloneState({ supabase: { rpc: async () => ({ data: null, error: { message: 'x' } }) } })).toBeNull();
    expect(
      await fetchCloneState({
        supabase: {
          rpc: async () => {
            throw new Error('offline');
          },
        },
      })
    ).toBeNull();
    expect(await fetchCloneState({})).toBeNull();
  });
});

describe('one plain sentence', () => {
  it('a step in progress says which step of five and when it tries next', () => {
    const line = cloneStateLine(cloneStateOf(RECEIPT), { now: NOW });
    expect(line).toMatch(/^The house computer is setting up My voice: step 2 of 5, installing PyTorch/);
    expect(line).toMatch(/next try Dec 1/);
    expect(line).not.toMatch(/As of/);
  });

  it('ready says whether it keeps ahead of the reader, from the measured speed', () => {
    expect(cloneStateLine(cloneStateOf({ at: RECEIPT.at, voice_clone: { step: 'ready', of: 6, rtf: 0.8 } }), { now: NOW })).toMatch(
      /keeps ahead of the reader \(0.8 s/
    );
    expect(cloneStateLine(cloneStateOf({ at: RECEIPT.at, voice_clone: { step: 'ready', of: 6, rtf: 2.1 } }), { now: NOW })).toMatch(/slower than reading pace/);
    expect(cloneStateLine(cloneStateOf({ at: RECEIPT.at, voice_clone: { step: 'ready', of: 6 } }), { now: NOW })).toMatch(/not measured yet/);
  });

  it('off, not started, a server not answering, and an old stamp are each said', () => {
    expect(cloneStateLine(cloneStateOf({ voice_clone: { step: 'off' } }))).toMatch(/switched off/);
    expect(cloneStateLine(cloneStateOf({ voice_clone: { step: 'not-started' } }))).toMatch(/has not started/);
    expect(cloneStateLine(cloneStateOf({ voice_clone: { step: 'server', of: 5 } }))).toMatch(/step 5 of 5, everything is installed/);
    const old = cloneStateLine(cloneStateOf({ ...RECEIPT, at: '2026-11-29T10:00:00Z' }), { now: NOW });
    expect(old).toMatch(/\(As of Nov 29/);
    expect(cloneStateLine(null)).toBe('');
  });
});

describe('the new look says which step the house is on', () => {
  it('PROVEN TO CATCH: when the clone cannot speak, the hand-over line carries the house step', async () => {
    const notes = [];
    const dev = (opts) => ({ opts, load() {}, play() {}, pause() {}, resume() {}, stop() {}, setRate() {}, onBoundary: null });
    const make = chosenVoiceNarrator({
      readVoiceId: () => 'person:darrell',
      clipFor: () => () => Promise.resolve({ error: 'voice-service-404' }),
      base: dev,
      readCloneState: async () => cloneStateOf(RECEIPT),
      AudioCtor: class {
        play() {
          return Promise.resolve();
        }
        pause() {}
      },
    });
    const n = make({ onNote: (l) => notes.push(l), onState: () => {} });
    n.load('In the beginning was the Word. And the Word was with God.');
    n.play();
    await flush(20);
    const last = notes[notes.length - 1];
    expect(last).toMatch(/step 2 of 5, installing PyTorch/);
    expect(last).toMatch(/phone’s own voice reads from here/);
  });

  it('a missing recording names the Voice tab and does not blame the house', async () => {
    const notes = [];
    const make = chosenVoiceNarrator({
      readVoiceId: () => 'person:darrell',
      clipFor: () => () => Promise.resolve({ error: 'no-voice-sample' }),
      base: (opts) => ({ opts, load() {}, play() {}, pause() {}, resume() {}, stop() {}, setRate() {} }),
      readCloneState: async () => cloneStateOf(RECEIPT),
      AudioCtor: class {
        play() {
          return Promise.resolve();
        }
        pause() {}
      },
    });
    const n = make({ onNote: (l) => notes.push(l), onState: () => {} });
    n.load('In the beginning was the Word.');
    n.play();
    await flush(20);
    expect(notes[notes.length - 1]).toMatch(/Voice tab/);
    expect(notes.some((l) => /installing PyTorch/.test(l))).toBe(false);
  });
});

describe('the house writes it and the receipt passes only what it should', () => {
  const ROOT = resolve(__dirname, '../../..');
  it('heartbeat.py carries voice_clone from the installer files, and the receipt rebuilds it from a fixed list', () => {
    const hb = readFileSync(resolve(ROOT, 'infra/nas-loops/heartbeat.py'), 'utf8');
    expect(hb).toMatch(/body\["voice_clone"\] = voice_clone/);
    expect(hb).toMatch(/clone_state\(enabled=service_enabled\(registry, "voice-clone"\)\)/);
    const sql = readFileSync(resolve(ROOT, 'infra/supabase/migrations-auto/0346-the-house-says-how-far-along-its-voice-is.sql'), 'utf8');
    expect(sql).toMatch(/\('off', 'not-started', 'voice-lite', 'torch', 'openvoice', 'weights', 'server', 'ready', 'unknown'\)/);
    expect(sql).toMatch(/'voice_clone', v_vc/);
    expect(sql).not.toMatch(/'voice_clone', vc\b/); // never the raw object
    expect(sql).toMatch(/GRANT EXECUTE ON FUNCTION public\.nas_heartbeat_receipt\(\) TO anon, authenticated/);
  });
});
