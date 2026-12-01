// =============================================================================
// chosen-voice-narrator — the new lesson look reads in the voice you chose
// (DR-1685)
// =============================================================================
// Darrell, 2026-11-26: "Can our speech and or readers be better or enhanced?
// I want the reader to read in my voice!!!!! Haven't had that happen yet!!!!!"
//
// THE TRACE. The new lesson look (learn-studio/LessonExperience.jsx) drove ONE
// narrator, lib/tts.js's createBrowserTTS: the phone's own voice, always. It
// never read the reading-voice pick (reading-voice.js), never loaded the
// listener's recording (voice-reference.js), never asked /voice/speak. So even
// with the clone engine answering, "My voice" could not be heard in the look
// most lessons now open in. The classic reader (use-read-aloud.js) has asked
// the clone piece by piece since DR-0721; this brings the same road here.
//
// THE CONTRACT is LessonExperience's own (load, play, pause, resume, stop,
// setRate, an onState({ status, segmentIndex }) option), so the highlight, the
// page turns and the saved place work unchanged. Pieces are segmentText(text),
// the very segments the page highlights.
//
// HONEST BY CONSTRUCTION (DR-0721, DR-0076). The first piece is asked of the
// clone before anything plays. If the clone cannot make it (no recording on
// this device, no key, the engine dark), the device voice reads FROM THAT
// SENTENCE ON and `onNote` says whose voice is reading and why. No sentence is
// ever spoken twice, and no stand-in reads without a sentence saying so.
//
// Every async step is bounded: a piece is asked with synthesizeSpeech's own
// timeout (45 s when the engine was last seen up, 6 s when dark), the next
// piece is fetched while one plays, and a stop or a new play makes every
// in-flight answer stale (a generation number), never a second voice.
// =============================================================================
import { createBrowserTTS, segmentText } from './tts.js';
import { loadReadingVoiceId, isPersonVoiceId, isSystemVoiceId, personKeyOf } from './reading-voice.js';
import { SYSTEM_VOICE } from './voice-registry.js';
import { toSpokenForm } from './speech-text.js';
import { forSynthesis } from './synthesis-text.js';
import {
  synthesizeLite,
  mayTryLiteVoice,
  markLiteVoiceMiss,
  liteVoiceReasonText,
  voiceSpeedFor,
  LITE_FIRST_TIMEOUT_MS,
  LITE_TIMEOUT_MS,
} from './voice-service.js';
import { myVoiceLine, myVoiceStatus, MY_VOICE } from './my-voice.js';
import { silentWavDataUri, createBackgroundAudio } from './background-audio.js';
import { probeVoiceService, synthesizeSpeech, speakTimeoutFor, voiceServiceHealth, voiceServiceEngine } from './voice-service.js';
import { cloneStateLine, fetchCloneState, lastCloneState } from './voice-clone-state.js';

const UNLOCK_WAV = silentWavDataUri(0.05);
const forVoice = (t) => forSynthesis(toSpokenForm(t)); // the page reader's own spoken form (use-read-aloud.js)

/** The speech pace the clone is asked for, from the player's rate. Pure. */
export function clonePace(rate) {
  const r = Number(rate);
  if (!(r > 0)) return 1;
  return Math.min(2, Math.max(0.5, r));
}

/**
 * The narrator for the listener's own cloned voice. `fetchClip(text, index,
 * pace)` resolves { url } or { error }; `fallback(opts)` makes the device
 * narrator the rest of the reading falls to; `onNote(line)` carries the one
 * sentence the screen shows. Everything is injected, so a test drives it.
 */
export function createCloneNarrator({
  fetchClip,
  fallback = createBrowserTTS,
  fallbackOpts = {},
  onState = () => {},
  onNote = () => {},
  noteFor = (error) => error,
  readyNote = '',
  AudioCtor = typeof Audio !== 'undefined' ? Audio : null,
  background = undefined,
  revoke = (u) => {
    try {
      URL.revokeObjectURL(u);
    } catch {
      /* nothing to free */
    }
  },
} = {}) {
  let segments = [];
  let at = 0;
  let rate = 1;
  let status = 'idle';
  let gen = 0;
  let audio = null;
  let stand = null; // the device narrator, once the clone has handed over
  let standFrom = 0;
  let clips = new Map(); // index -> Promise<{url}|{error}>
  const urls = new Set();
  // KEEPS READING OFF THE SCREEN (DR-1753). Darrell 2026-12-01: "The main
  // reading button. Does not keep reading when leaving the screen like the
  // reader button bottom right." A phone keeps a page alive in the background
  // only while it plays media; the page reader holds the silent session and
  // the lock-screen controls (lib/background-audio.js). This narrator plays
  // real clips, so it holds the same session while it reads.
  let bg = background;
  const session = () => {
    if (bg === undefined) bg = typeof window !== 'undefined' && AudioCtor ? createBackgroundAudio() : null;
    return bg;
  };
  const bgCall = (fn) => {
    try {
      const b = session();
      if (b) fn(b);
    } catch {
      /* a phone without media controls still reads on screen */
    }
  };

  const engine = {
    onBoundary: null,
    get status() {
      return status;
    },
    load,
    play,
    pause,
    resume,
    stop,
    setRate,
  };

  function report(s, i = at) {
    status = s;
    onState({ status: s, segmentIndex: s === 'idle' ? 0 : i });
    if (s === 'idle') bgCall((b) => b.stop());
    else bgCall((b) => b.setState(s));
  }

  function clip(i) {
    if (!clips.has(i)) {
      const p = Promise.resolve()
        .then(() => fetchClip(segments[i], i, clonePace(rate)))
        .then((r) => {
          if (r && r.url) urls.add(r.url);
          return r || { error: 'voice-service-empty' };
        })
        .catch((e) => ({ error: (e && e.message) || 'voice-service-error' }));
      clips.set(i, p);
    }
    return clips.get(i);
  }

  function freeClips() {
    for (const u of urls) revoke(u);
    urls.clear();
    clips = new Map();
  }

  function load(text) {
    stop();
    segments = segmentText(String(text || ''));
    at = 0;
  }

  // The device voice reads from sentence `from` on; its indexes are offset so
  // the page still highlights the right sentence.
  function handOver(from, error) {
    standFrom = from;
    onNote(noteFor(error));
    stand = fallback({
      ...fallbackOpts,
      onState: (s) => {
        status = s.status;
        if (s.status === 'idle') onState({ status: 'idle', segmentIndex: 0 });
        else onState({ status: s.status, segmentIndex: standFrom + s.segmentIndex });
      },
    });
    if (typeof stand.setRate === 'function') stand.setRate(rate);
    stand.onBoundary = (seg, off) => engine.onBoundary && engine.onBoundary(standFrom + seg, off);
    stand.load(segments.slice(from).join(' '));
    stand.play();
  }

  async function run(myGen) {
    while (at < segments.length) {
      const i = at;
      const r = await clip(i);
      if (myGen !== gen) return;
      if (!r || !r.url) {
        handOver(i, (r && r.error) || 'voice-service-empty');
        return;
      }
      if (i === 0 || !engine._spoke) {
        engine._spoke = true;
        const line = typeof readyNote === 'function' ? readyNote() : readyNote;
        if (line) onNote(line);
      }
      if (i + 1 < segments.length) clip(i + 1); // the next piece is made while this one plays
      report('playing', i);
      const ended = await new Promise((resolve) => {
        audio.onended = () => resolve(true);
        audio.onerror = () => resolve(false);
        audio.src = r.url;
        try {
          const p = audio.play();
          if (p && typeof p.catch === 'function') p.catch(() => resolve(false));
        } catch {
          resolve(false);
        }
      });
      if (myGen !== gen) return;
      if (!ended) {
        handOver(i, 'voice-play-refused');
        return;
      }
      at = i + 1;
    }
    at = 0;
    freeClips();
    report('idle');
  }

  function play() {
    if (stand) {
      stand.play();
      return;
    }
    if (!segments.length) return;
    if (!AudioCtor) {
      handOver(at, 'voice-play-refused');
      return;
    }
    gen += 1;
    // The background session is claimed inside the tap, as the element is.
    bgCall((b) => {
      b.start();
      b.onControl({ onPlay: () => engine.resume(), onPause: () => engine.pause(), onStop: () => engine.stop() });
    });
    // ONE ELEMENT, UNLOCKED INSIDE THE TAP (DR-0654): the first clone piece
    // arrives seconds after the press, and a phone refuses a late play() on a
    // new element. So the element is made and played silent here, now.
    if (!audio) audio = new AudioCtor();
    try {
      audio.src = UNLOCK_WAV;
      const p = audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      /* the piece's own play() will say */
    }
    report('playing', at);
    run(gen);
  }

  function pause() {
    if (stand) return stand.pause();
    if (status !== 'playing') return;
    try {
      if (audio) audio.pause();
    } catch {
      /* already quiet */
    }
    report('paused', at);
  }

  function resume() {
    if (stand) return stand.resume();
    if (status !== 'paused') return play();
    try {
      const p = audio && audio.play();
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      /* the next piece will say */
    }
    report('playing', at);
  }

  function stop() {
    gen += 1;
    if (stand) {
      try {
        stand.stop();
      } catch {
        /* already stopped */
      }
      stand = null;
    }
    try {
      if (audio) {
        audio.onended = null;
        audio.onerror = null;
        audio.pause();
      }
    } catch {
      /* already quiet */
    }
    engine._spoke = false;
    freeClips();
    if (status !== 'idle') report('idle');
  }

  function setRate(r) {
    rate = Number(r) > 0 ? Number(r) : 1;
    if (stand && typeof stand.setRate === 'function') stand.setRate(rate);
    // Pieces not yet made are asked at the new pace; the one playing finishes.
    for (const k of [...clips.keys()]) if (k > at) clips.delete(k);
  }

  return engine;
}

/**
 * The clone's piece-maker for a person's voice, on the real roads: their
 * recording from this device, the family key, /voice/speak. Lazy-imported so
 * a reader that never picks a person voice loads none of it.
 */
export function liveClipFor(personKey) {
  let ref = null; // Promise<dataUri|''>
  let ready = null;
  return async (text, _index, pace) => {
    if (!ready) {
      ready = (async () => {
        const [{ hasBridgeToken }, { provisionBridgeToken }, sb] = await Promise.all([
          import('./nas-photos.js'),
          import('./bridge-provision.js'),
          import('./supabase.js').catch(() => ({ default: null })),
        ]);
        if (!hasBridgeToken()) await provisionBridgeToken(sb && sb.default);
        await probeVoiceService();
      })().catch(() => {});
    }
    if (!ref) {
      ref = (async () => {
        const { loadReference, blobToDataUri } = await import('./voice-reference.js');
        const blob = await loadReference(personKey);
        return blob ? await blobToDataUri(blob) : '';
      })().catch(() => '');
    }
    const [referenceDataUri] = await Promise.all([ref, ready]);
    if (!referenceDataUri) return { error: 'no-voice-sample' };
    return synthesizeSpeech({
      text,
      voiceId: `voice-${personKey}`,
      personKey,
      referenceDataUri,
      speed: pace,
      timeoutMs: speakTimeoutFor(voiceServiceHealth()),
    });
  };
}

/**
 * The house reading voice's piece-maker (DR-1753): the same /voice-lite road,
 * spoken form and pace the page reader (use-read-aloud.js) uses, so the lesson
 * player and the page's Read Aloud speak in ONE voice. A busy NAS (503) is a
 * wait, asked again shortly; any other miss is marked so the next piece does
 * not wait on a dark road, and the narrator hands over to the device voice.
 */
export function liteClipFor(
  gender,
  { synth = synthesizeLite, mayTry = mayTryLiteVoice, markMiss = markLiteVoiceMiss, wait = (ms) => new Promise((r) => setTimeout(r, ms)) } = {}
) {
  let ready = null;
  return async (text, index, pace) => {
    if (!ready) {
      ready = (async () => {
        const [{ hasBridgeToken }, { provisionBridgeToken }, sb] = await Promise.all([
          import('./nas-photos.js'),
          import('./bridge-provision.js'),
          import('./supabase.js').catch(() => ({ default: null })),
        ]);
        if (!hasBridgeToken()) await provisionBridgeToken(sb && sb.default);
      })().catch(() => {});
    }
    await ready;
    if (!mayTry()) return { error: 'voice-lite-down' };
    const ask = () =>
      synth({ text: forVoice(text), voice: gender, speed: voiceSpeedFor(pace), timeoutMs: index === 0 ? LITE_FIRST_TIMEOUT_MS : LITE_TIMEOUT_MS });
    let got = await ask();
    for (let tries = 0; got && got.error === 'voice-lite-503' && tries < 4; tries += 1) {
      await wait(600 * (tries + 1));
      got = await ask();
    }
    if (got && got.error) markMiss(got.error);
    return got;
  };
}

const capital = (s) => (s ? s[0].toUpperCase() + s.slice(1) : s);

/** The house's own word on the clone's install (DR-1709), read over the app's own database road. */
async function liveCloneState() {
  const sb = await import('./supabase.js').catch(() => ({ default: null }));
  return fetchCloneState({ supabase: sb && sb.default });
}

/**
 * The `createNarrator` LessonExperience takes: the listener's own voice when
 * they picked it, the device voice exactly as before otherwise. `name` is the
 * listener's name for "My voice (Darrell)". Deps are injectable for tests.
 */
export function chosenVoiceNarrator({
  name = '',
  readVoiceId = loadReadingVoiceId,
  clipFor = liveClipFor,
  base = createBrowserTTS,
  engineName = voiceServiceEngine,
  readCloneState = liveCloneState,
  houseClipFor = liteClipFor,
  houseVoice = true,
  AudioCtor = undefined,
} = {}) {
  return function createNarrator(opts = {}) {
    let id;
    try {
      id = readVoiceId();
    } catch {
      id = null;
    }
    const onNote = typeof opts.onNote === 'function' ? opts.onNote : () => {};
    // THE HOUSE VOICE (DR-1753). Darrell 2026-12-01, two screenshots of one
    // lesson: "When the reader stops... then the one with a man's voice
    // works... or else only the woman's." The page's Read Aloud reads the
    // System pick in the house reading voice (/voice-lite, a man); this player
    // read it in the phone's own voice (a woman). One pick, one voice.
    if (isSystemVoiceId(id) && houseVoice) {
      return createCloneNarrator({
        fetchClip: houseClipFor(SYSTEM_VOICE.gender === 'female' ? 'female' : 'male'),
        fallback: base,
        fallbackOpts: opts,
        onState: opts.onState,
        onNote,
        noteFor: (error) => `${capital(liteVoiceReasonText(error))}. The phone’s own voice reads from here.`,
        readyNote: 'The church’s reading voice is reading.',
        ...(AudioCtor !== undefined ? { AudioCtor } : {}),
      });
    }
    if (!isPersonVoiceId(id)) {
      onNote('');
      return base(opts);
    }
    const personKey = personKeyOf(id);
    // "My voice (Darrell)": a named key (person:darrell) names itself; an
    // auth-id key (user:<uuid>) is just "My voice".
    if (!name && /^[a-z]+$/i.test(personKey)) name = personKey[0].toUpperCase() + personKey.slice(1);
    // When the clone cannot speak, the house says which install step it is on
    // (DR-1709): the line carries it once the heartbeat receipt answers, and a
    // hand-over said before that answer is said again with it.
    let clone = lastCloneState();
    let handedFor = null;
    const noteFor = (error) => {
      const miss = String(error || 'voice-service-error');
      handedFor = miss;
      const st = miss === 'no-voice-sample' ? MY_VOICE.SAMPLE_MISSING : myVoiceStatus({ hasSample: true, miss });
      const house = miss === 'no-voice-sample' ? '' : cloneStateLine(clone);
      return `${myVoiceLine({ name, status: st, miss })}${house ? ` ${house}` : ''} The phone’s own voice reads from here.`;
    };
    Promise.resolve()
      .then(() => readCloneState())
      .then((s) => {
        clone = s || clone;
        if (clone && handedFor && handedFor !== 'no-voice-sample') onNote(noteFor(handedFor));
      })
      .catch(() => {});
    onNote(`${myVoiceLine({ name, status: MY_VOICE.CHECKING })}`);
    return createCloneNarrator({
      fetchClip: clipFor(personKey),
      fallback: base,
      fallbackOpts: opts,
      onState: opts.onState,
      onNote,
      noteFor,
      readyNote: () => myVoiceLine({ name, status: MY_VOICE.READY, engine: engineName() }),
      ...(AudioCtor !== undefined ? { AudioCtor } : {}),
    });
  };
}
