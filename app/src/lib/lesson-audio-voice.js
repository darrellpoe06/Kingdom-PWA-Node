// =============================================================================
// lesson-audio-voice — the lesson player's System voice is REAL AUDIO (DR-1705)
// =============================================================================
// Darrell, 2026-11-26: "why does the app not work when ... you turn the screen
// off ... it should work in the background. That's the point of the app. It's
// a reader app."
//
// THE TRACE. The new lesson look (learn-studio/LessonExperience.jsx, the look
// most lessons open in) read the System voice through lib/tts.js
// createBrowserTTS: the phone's Web Speech engine. Web Speech is not media.
// Android Chrome stops it when the screen turns off or the app leaves the
// screen, and iOS pauses it on lock. The classic reader (use-read-aloud.js)
// has played the System voice as NAS audio clips (/voice-lite, Piper) since
// 2026-09-24, and that is what keeps playing; the new look never took it.
//
// This is the piece maker the clip narrator (chosen-voice-narrator.js
// createCloneNarrator) asks for each sentence: a clip already saved on this
// device first (no road needed), else the NAS voice, bounded by its own
// timeout (15 s for the first piece, 60 s for the ones fetched ahead while one
// plays). A miss is remembered for as long as its cause lasts
// (markLiteVoiceMiss), so the next lesson goes straight to the device voice
// instead of paying the same timeout again.
// =============================================================================
import { voiceForReading } from './family-voice-ready.js';
import { NO_SUCH_VOICE, synthesizeLite, markLiteVoiceMiss, mayTryLiteVoice, voiceSpeedFor, firstTimeoutFor, LITE_TIMEOUT_MS } from './voice-service.js';
import { FAMILY_VOICES, OUR_VOICES } from './our-voices.js';
import { deviceVoiceKept, deviceVoicePiece } from './device-voice-piece.js';
import { hasBridgeToken } from './nas-photos.js';
import { clipKey, olderKey, deviceClipCache } from './clip-cache.js';
import { toSpokenForm } from './speech-text.js';
import { forSynthesis } from './synthesis-text.js';

/** The text the voice is handed (the same shaping, and so the same cache keys, as the classic reader). */
export const forVoice = (t) => forSynthesis(toSpokenForm(String(t || '')));

/** How long a saved-clip lookup may take before the road is asked instead. */
export const CACHE_LOOKUP_MS = 1500;

function withTimeout(promise, ms, fallback) {
  return new Promise((resolve) => {
    const timer = setTimeout(() => resolve(fallback), ms);
    Promise.resolve(promise).then(
      (v) => {
        clearTimeout(timer);
        resolve(v);
      },
      () => {
        clearTimeout(timer);
        resolve(fallback);
      }
    );
  });
}

/**
 * fetchClip(text, index, pace) -> Promise<{url}|{error}> in the NAS System
 * voice. Every dependency is injectable so a test drives it with no network.
 */
export function liteClipFor(
  voice = 'male',
  {
    synth = synthesizeLite,
    cache = () => {
      try {
        return deviceClipCache();
      } catch {
        return null;
      }
    },
    markMiss = markLiteVoiceMiss,
    mayAsk = () => hasBridgeToken() && mayTryLiteVoice(),
    kept = deviceVoiceKept,
    onDevice = deviceVoicePiece,
    makeUrl = (blob) => URL.createObjectURL(blob),
    cacheMs = CACHE_LOOKUP_MS,
    choose = voiceForReading,
  } = {}
) {
  const wanted = voice;
  let misses = 0;
  let ofItsKind = null; // the house's man or woman, when it has not got the voice picked by name (DR-2533)
  /** Before the first word of a family voice: does the house have enough of this reading? If not, our own man or woman reads all of it (DR-2658). */
  const begin = async (texts, pace) => {
    if (!FAMILY_VOICES[wanted]) return { note: '' };
    ofItsKind = null;
    const spoken = texts.map(forVoice).filter((t) => t.trim());
    const store = cache();
    const now = await choose(wanted, spoken, { cache: store && typeof store.get === 'function' ? store : null, pace });
    if (now.voice !== wanted) ofItsKind = liteClipFor(now.voice, { synth, cache, markMiss, mayAsk, kept, onDevice, makeUrl, cacheMs });
    return { note: now.note };
  };
  const clip = async (text, index, pace) => {
    if (ofItsKind) return ofItsKind(text, index, pace);
    const spoken = forVoice(text);
    if (!spoken.trim()) return { error: 'empty-text' };
    const speed = voiceSpeedFor(pace);
    const key = clipKey({ voice, text: spoken, speed });
    const store = cache();
    if (store && typeof store.get === 'function') {
      const blob = await withTimeout(store.get(key), cacheMs, null);
      if (blob && blob.size) {
        try {
          return { url: makeUrl(blob), blob, saved: true };
        } catch {
          /* fall to the road */
        }
      }
    }
    // The house server first; then the same voice kept on this device, which needs no key, no server and no
    // signal (DR-2428). A device that has it kept does not wait on a server it cannot reach.
    const asked = !kept(voice) || mayAsk();
    let got = asked
      ? await synth({ text: spoken, voice, speed, timeoutMs: index === 0 ? firstTimeoutFor(voice) : LITE_TIMEOUT_MS })
      : { error: 'voice-lite-401' };
    const miss = !got || !got.url ? (got && got.error) || 'voice-lite-empty' : '';
    if (miss && store && typeof store.get === 'function' && olderKey(key)) {
      // The sentence as it was kept before its names were said right is better than no sentence (DR-2621).
      const before = await withTimeout(store.get(olderKey(key)), cacheMs, null);
      if (before && before.size) return { url: makeUrl(before), blob: before, saved: true };
    }
    if (miss) {
      // Only a server that was asked can have missed.
      try {
        if (asked) markMiss(miss);
      } catch {
        /* remembering a miss is never fatal */
      }
      const mine = await Promise.resolve(onDevice(spoken, speed, voice)).catch(() => null);
      if (mine && mine.url) got = mine;
      // A family voice the house cannot speak right now hands over to our own man or woman, who are real sound too.
      else if (miss === NO_SUCH_VOICE || (FAMILY_VOICES[voice] && (index === 0 || (misses += 1) > 1))) {
        const kind = OUR_VOICES[voice] && OUR_VOICES[voice].kind === 'female' ? 'female' : 'male';
        ofItsKind = liteClipFor(kind, { synth, cache, markMiss, mayAsk, kept, onDevice, makeUrl, cacheMs });
        return ofItsKind(text, index, pace);
      }
    }
    if (!got || !got.url) {
      const error = miss;
      return { error };
    }
    if (got.blob && store && typeof store.put === 'function') {
      try {
        Promise.resolve(store.put(key, got.blob)).catch(() => {});
      } catch {
        /* a full device still plays */
      }
    }
    return { url: got.url, blob: got.blob };
  };
  clip.begin = begin;
  return clip;
}

/** The one line the player shows when the System voice had to fall to the phone's own voice. */
export function deviceVoiceNote(reason = '') {
  const why = /401|403/.test(String(reason)) ? 'The church’s reading voice needs this device signed in.' : 'The church’s reading voice did not answer.';
  return `${why} The phone’s own voice reads from here, and it stops when the screen turns off.`;
}
