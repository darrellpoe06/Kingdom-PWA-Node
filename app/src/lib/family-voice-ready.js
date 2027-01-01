// A family voice is made slower than it is heard, so nobody ever listens to it being made (DR-2668).
//
// Darrell, 2027-01-01, at 1.5x: "It's reading a paragraph, and it's pausing, and then it's reading a paragraph." The house was making each
// sentence as he listened: about 11 seconds of work for 5 seconds of reading. So the house is asked BEFORE the first word what it already
// has of this reading. If the voice can keep up, it reads. If not, our own man or woman reads all of it, straight through, and the house
// makes the family voice meanwhile, ready for the next time. The voice never changes in the middle.
import { FAMILY_VOICES } from './our-voices.js';
import { bridgeToken } from './nas-photos.js';
import { clipKey } from './clip-cache.js';
import { voiceSpeedFor } from './voice-service.js';

export const PREPARE_PATH = '/voice-lite/prepare';
export const ANSWER_IN_MS = 4000;
const MOST_TEXTS = 1500;
/** Measured on the house machine, 2027-01-01: seconds to make one letter, and to say it at normal speed. The first is taken high. */
export const MAKE_PER_LETTER = 0.11;
export const SAY_PER_LETTER = 0.058;
const FASTEST = 2; // a reader may speed up after it has begun

/** Will every sentence be there before its turn? `ready` is '1' or '0' for each. Pure. */
export function keepsUp(texts, ready, pace = FASTEST) {
  let said = 0;
  let making = 0;
  for (let i = 0; i < texts.length; i += 1) {
    if (ready[i] !== '1') {
      making += texts[i].length * MAKE_PER_LETTER;
      if (making > said) return false;
    }
    said += (texts[i].length * SAY_PER_LETTER) / pace;
  }
  return true;
}
/** About how long until it is all made, in words. Pure. */
export function readyIn(texts, ready) {
  const letters = texts.reduce((n, t, i) => n + (ready[i] === '1' ? 0 : t.length), 0);
  const minutes = Math.max(1, Math.round((letters * MAKE_PER_LETTER) / 60));
  return minutes === 1 ? 'about a minute' : minutes < 90 ? `about ${minutes} minutes` : `about ${Math.round(minutes / 60)} hours`;
}

async function ask(voice, texts, { fetchImpl = typeof fetch === 'function' ? fetch : null, token = bridgeToken() } = {}) {
  if (!fetchImpl || !token) return null;
  const stop = typeof AbortController === 'function' ? new AbortController() : null;
  const timer = setTimeout(() => stop?.abort(), ANSWER_IN_MS);
  try {
    const r = await fetchImpl(PREPARE_PATH, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', Authorization: `Bearer ${token}` },
      body: JSON.stringify({ voice, texts: texts.slice(0, MOST_TEXTS) }),
      signal: stop?.signal,
    });
    const said = r.ok ? await r.json() : null;
    return typeof said?.ready === 'string' ? said.ready : null;
  } catch {
    return null;
  } finally {
    clearTimeout(timer);
  }
}

/** Is this piece kept on this device, in this voice, at this speed? */
const onThisDevice = (cache, voice, pace) => async (text) => Boolean(await cache.get(clipKey({ voice, text, speed: voiceSpeedFor(pace) })));

/**
 * The voice for this whole reading: { voice, note }. `texts` are the pieces as the voice will be asked for them. `cache` is what this
 * device keeps, so a saved reading plays with no signal. Never throws, and never waits longer than ANSWER_IN_MS.
 */
export async function voiceForReading(voice, texts, { asks = ask, cache = null, pace = 1, held = cache ? onThisDevice(cache, voice, pace) : null } = {}) {
  const who = FAMILY_VOICES[voice];
  if (!who || !texts.length) return { voice, note: '' };
  const kind = who.kind === 'female' ? 'female' : 'male';
  const ready = await asks(voice, texts);
  if (ready && ready.length === texts.length && keepsUp(texts, ready)) return { voice, note: '' };
  if (held) {
    try {
      const all = await Promise.all(texts.map((t) => held(t)));
      if (all.every(Boolean)) return { voice, note: '' };
    } catch {
      /* the house voice reads */
    }
  }
  const ours = `Our ${kind === 'female' ? 'woman' : 'man'}’s voice is reading, with no waiting.`;
  if (!ready) return { voice: kind, note: `${who.person}’s voice could not be reached just now. ${ours}` };
  return { voice: kind, note: `${who.person}’s voice is being made for this one and will be ready in ${readyIn(texts, ready)}. ${ours}` };
}
