// device-voice-piece — one sentence in OUR voice, made on this device, for every reader (DR-2428).
//
// Darrell 2026-12-27: "Sometimes we can't hear a man's voice because of Android... these are the nuances that
// I want us to be able to work around." Chrome on Android hands a page one voice a language, with no man or
// woman to it, so no list of ours can find a man there. Our own man and woman run inside the browser
// (device-voice.js, DR-0656), need no key and no server, and any phone can keep them. The page reader used
// them only as a backup and only at normal speed; the lesson player never asked. Both ask here now.
import { DEVICE_VOICES, synthesizeOnDevice, checkDeviceVoice, downloadDeviceVoice, keepRunner } from './device-voice.js';
import { keepsAhead, mayUseDeviceVoice, realtimeFactor } from './device-voice-fallback.js';

const KEPT = 'poetech.device-voice.kept';
const session = { ready: {}, stoodDown: false, lastFactor: null };

function remember(voice, kept) {
  session.ready[voice] = !!kept;
  try {
    const now = JSON.parse(localStorage.getItem(KEPT) || '{}');
    now[voice] = !!kept;
    localStorage.setItem(KEPT, JSON.stringify(now));
  } catch {
    /* private mode: asked again next time */
  }
}

/** Was this voice kept here when last asked? At once, for a decision made inside the tap. */
export function deviceVoiceKept(voice = 'male') {
  if (!DEVICE_VOICES[voice]) return false; // a family voice is spoken at the house, never by another voice under its name
  if (session.stoodDown) return false;
  if (session.ready[voice]) return true;
  try {
    return JSON.parse(localStorage.getItem(KEPT) || '{}')[voice] === true;
  } catch {
    return false;
  }
}

/** Is this voice's model really in this device's cache? Never throws; a no is asked again. */
export async function deviceVoiceReady(voice = 'male', check = checkDeviceVoice) {
  if (!DEVICE_VOICES[voice]) return false;
  if (session.ready[voice]) return true;
  if (deviceVoiceKept(voice)) keepRunner(); // this release's own, while there is internet
  try {
    const v = await check({ voice });
    remember(voice, !!(v && v.state === 'ready'));
  } catch {
    return false;
  }
  return session.ready[voice];
}

/** Keep a voice on this device, and say so to every reader. Resolves the download's own answer. */
export async function keepDeviceVoice(voice = 'male', { onProgress, expectedBytes, download = downloadDeviceVoice, prove = provesItself } = {}) {
  const r = await download({ voice, onProgress, expectedBytes }).catch((e) => ({ error: (e && e.message) || 'threw' }));
  if (!r || !r.ok) return r || { error: 'no-answer' };
  const bad = await prove(voice);
  if (bad) return { error: bad };
  remember(voice, true);
  return r;
}

/**
 * A voice is kept when it has SPOKEN here (DR-2533). The part of the app that runs it is its own file, fetched the first
 * time a voice speaks; a person who downloaded a voice and then lost the internet had the voice and nothing to run it.
 * One word, while the internet is still here, brings that part in and proves the voice works on this phone.
 */
async function provesItself(voice) {
  if (typeof Worker === 'undefined') return '';
  await keepRunner();
  const got = await synthesizeOnDevice({ text: 'Amen.', voice }).catch((e) => ({ error: (e && e.message) || 'threw' }));
  if (got && got.url) {
    try {
      URL.revokeObjectURL(got.url);
    } catch {
      /* nothing to free */
    }
    return '';
  }
  return (got && got.error) || 'would-not-speak';
}

/** The voice was taken off this device: every reader is told. */
export const forgetDeviceVoice = (voice = 'male') => remember(voice, false);

/**
 * One sentence in the voice kept here, spoken at `speed`, or null when this device may not or should not make
 * it. The first answer is measured: a device slower than its own speech stands down for the session.
 */
export async function deviceVoicePiece(text, speed = 1, voice = 'male', { ready = deviceVoiceReady, synth = synthesizeOnDevice } = {}) {
  if (!mayUseDeviceVoice({ speed, ready: await ready(voice), stoodDown: session.stoodDown })) return null;
  let got;
  try {
    got = await synth({ text, voice, speed });
  } catch {
    return null;
  }
  if (!got || got.error) {
    if (got && /not-downloaded/.test(String(got.error))) remember(voice, false);
    return null;
  }
  if (keepsAhead(got) === false) {
    // The piece itself is good: play it, and simply do not ask again.
    session.stoodDown = true;
    session.lastFactor = realtimeFactor(got);
  }
  return got;
}

/** What this session learned about the device. */
export const deviceVoiceSession = () => ({ ...session, ready: { ...session.ready } });
/** Tests only: the session would otherwise leak between cases. */
export function _resetDeviceVoice() {
  session.ready = {};
  session.stoodDown = false;
  session.lastFactor = null;
}
