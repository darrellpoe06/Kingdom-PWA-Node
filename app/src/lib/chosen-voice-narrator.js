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
import { createLessonTrip } from './lesson-trip.js';
import { loadReadingVoiceId, isPersonVoiceId, isSystemVoiceId, personKeyOf } from './reading-voice.js';
import { voiceKeyOfPick, phoneVoiceFor } from './whose-voice.js';
import { hasBridgeToken } from './nas-photos.js';
import { deviceVoiceKept, deviceVoiceReady } from './device-voice-piece.js';
import { keepVoiceOnWifi } from './keep-voice-on-wifi.js';
import { forVoice, liteClipFor, deviceVoiceNote } from './lesson-audio-voice.js';
import { myVoiceLine, myVoiceStatus, MY_VOICE } from './my-voice.js';
import { silentWavDataUri } from './background-audio.js';
import { joinClipBlobs, pieceAt } from './joined-clip.js';
import { needsShape, shapeGot } from './voice-pitch-clip.js';
import { DEFAULT_PITCH, VOICE_SHAPE_EVENT, shapeFor } from './voice-shape.js';
import { probeVoiceService, synthesizeSpeech, speakTimeoutFor, voiceServiceHealth, voiceServiceEngine } from './voice-service.js';
import { cloneStateLine, fetchCloneState, lastCloneState } from './voice-clone-state.js';

const UNLOCK_WAV = silentWavDataUri(0.05);

/** Sentences kept ready ahead of the one playing: the rest of the lesson, so nothing has to arrive once the app is left (DR-2533). */
export const HOUSE_AHEAD = 600;
/** And in a person's own voice, which the house makes as it goes: about five minutes' worth, two at a time (DR-2658). */
export const MINE_AHEAD = 80;
/** Sentences in one joined recording at most: about ten minutes, so a phone's memory is never asked for a whole book. */
export const JOIN_MOST = 80;
/** With the app off the screen, a missing sentence is asked for again this often, this long, before the reading rests. */
export const BACKGROUND_RETRY_MS = 5000;
export const BACKGROUND_PATIENCE_MS = 15 * 60 * 1000;
const appHidden = () => typeof document !== 'undefined' && document.visibilityState === 'hidden';

/** Fetch this signed-in phone's own key to the house voice, if it has none yet. Never throws. */
async function liveFetchKey() {
  const [{ provisionBridgeToken }, sb] = await Promise.all([import('./bridge-provision.js'), import('./supabase.js')]);
  return provisionBridgeToken(sb && sb.default);
}

/** The phone's voices right now, or none. */
function voicesNow() {
  try {
    return window.speechSynthesis.getVoices() || [];
  } catch {
    return [];
  }
}

/** Give a phone reader the voice that was picked, before it speaks. */
function giveVoice(engine, mine) {
  if (!engine || !mine) return;
  if (mine.voice && typeof engine.setVoice === 'function') engine.setVoice(mine.voice);
  if (Number.isFinite(mine.pitch) && typeof engine.setPitch === 'function') engine.setPitch(mine.pitch);
}

/** The line a lesson says when it waits rather than change voices (DR-1482's rule, here too: DR-2426). */
export function waitingLine(gender) {
  const who = gender === 'female' ? 'woman’s' : 'man’s';
  return `The ${who} reading voice did not answer, and this phone has no ${who} voice of its own, so the lesson waits here instead of changing voices. Press play to try the ${who} voice again. If it still cannot answer, the rest reads in this phone’s own voice.`;
}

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
  onEvent = () => {}, // what the road did, for the record of why a lesson stopped (DR-2443)
  noteFor = (error) => error,
  readyNote = '',
  ahead = 1, // sentences made ready beyond the one playing
  lanes = 1, // how many of them are asked for at once
  join = null, // (blobs) => one recording of them all, with where each sentence starts (joined-clip.js)
  makeUrl = (blob) => URL.createObjectURL(blob),
  pitch = () => DEFAULT_PITCH, // the pitch kept for this voice; a recording is changed to it on the phone (DR-2568)
  shape = shapeGot,
  like = null, // () => the phone voice of the picked kind: { voice, pitch, matched, gender }
  AudioCtor = typeof Audio !== 'undefined' ? Audio : null,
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
  let held = false; // waiting at a sentence rather than change voices
  let anyVoice = false; // the listener was told, and pressed play
  let clips = new Map(); // index -> Promise<{url}|{error}>
  const urls = new Set();
  let here = new Map(); // index -> { url, blob }, the ones that have arrived
  let block = null; // the joined recording waiting its turn: { from, count, url, offsets, pace }
  let joining = null; // the one being joined
  let noJoin = false; // this phone could not play a joined one
  let nowPart = null; // the joined part on the element: { from, offsets }
  let startAt = 0; // seconds into the sentence, when it goes on from the same word at a new pitch
  let moved = false; // the pitch changed while paused: resume starts from the new pieces
  let cut = false; // the speed changed: go over to the new pieces at the next sentence

  const engine = {
    onBoundary: null,
    get status() {
      return status;
    },
    // giveSpeed (lesson-speed.js) reads this, so a play at the same speed keeps the pieces made ahead.
    get rate() {
      return rate;
    },
    load,
    play,
    pause,
    resume,
    stop,
    setRate,
    reshape,
  };

  function report(s, i = at) {
    status = s;
    onState({ status: s, segmentIndex: s === 'idle' ? 0 : i });
  }

  function clip(i) {
    if (!clips.has(i)) {
      const p = Promise.resolve()
        .then(() => fetchClip(segments[i], i, clonePace(rate)))
        .then((made) => {
          const keep = (r) => {
            if (r && r.url) urls.add(r.url);
            if (r && r.url && clips.get(i) === p) {
              here.set(i, r);
              joinAhead();
            }
            return r || { error: 'voice-service-empty' };
          };
          return needsShape(made, pitch()) ? shape(made, pitch()).then(keep) : keep(made);
        })
        .catch((e) => ({ error: (e && e.message) || 'voice-service-error' }));
      clips.set(i, p);
    }
    return clips.get(i);
  }

  // ONE LONG RECORDING, LIKE MUSIC (DR-2533). Darrell 2026-12-29: "no matter what, anytime I go outside the app, it
  // stops reading." The page reader has joined its sentences into one file since DR-0718; this player still handed
  // the phone a new little file every few seconds, and needed the page awake to do it. While one part plays, the
  // sentences that have arrived after it are joined, and joined again as the run doubles, so the part that follows
  // is as long as it can be and nothing is left to do between sentences.
  let partEnd = 0; // the first sentence after the part that is playing
  function joinAhead() {
    if (!join || noJoin || joining) return;
    const from = partEnd;
    const pace = clonePace(rate);
    const blobs = [];
    for (let k = from; k < segments.length && blobs.length < JOIN_MOST; k += 1) {
      const h = here.get(k);
      if (!h || !h.blob) break;
      blobs.push(h.blob);
    }
    const whole = from + blobs.length >= segments.length || blobs.length >= JOIN_MOST;
    const had = block && block.from === from ? block.count : 0;
    if (blobs.length < 2 || blobs.length <= had || (!whole && blobs.length < had * 2)) return;
    const mine = { from };
    const g = gen;
    joining = mine;
    Promise.resolve()
      .then(() => join(blobs))
      .catch(() => null)
      .then((j) => {
        joining = null;
        if (g !== gen) return;
        if (!j || !j.blob) {
          noJoin = true;
          onEvent('join-missed', { reason: 'not-joinable', of: blobs.length });
          return;
        }
        if (from !== partEnd || pace !== clonePace(rate)) {
          joinAhead();
          return;
        }
        if (block) revoke(block.url);
        block = { from, count: blobs.length, url: makeUrl(j.blob), offsets: j.offsets, pace };
        onEvent('join', { pieces: blobs.length, bytes: j.blob.size, seconds: Math.round(j.duration || 0), speed: pace });
        joinAhead(); // more may have arrived meanwhile
      });
  }

  // THE NEXT MINUTE IS ALREADY HERE (DR-2435). One sentence ahead meant any dip in the road was heard as a stop.
  let filling = null; // the reading (gen) the filler is working for
  async function fillAhead(myGen) {
    if (filling === myGen) return;
    filling = myGen;
    const lane = async () => {
      for (;;) {
        let next = -1;
        for (let k = at + 1; k <= at + ahead && k < segments.length; k += 1)
          if (!clips.has(k)) {
            next = k;
            break;
          }
        if (next < 0) return;
        const r = await clip(next);
        if (myGen !== gen) return;
        if (!r || !r.url) {
          clips.delete(next); // asked again when its turn comes
          return;
        }
      }
    };
    try {
      await Promise.all(Array.from({ length: lanes }, lane));
    } finally {
      if (filling === myGen) filling = null;
    }
  }

  function freeClips() {
    for (const u of urls) revoke(u);
    urls.clear();
    clips = new Map();
    here = new Map();
    if (block) revoke(block.url);
    block = null;
    cut = false;
    partEnd = 0;
  }

  function load(text) {
    stop();
    segments = segmentText(String(text || ''));
    at = 0;
  }

  // The device voice reads from sentence `from` on; its indexes are offset so
  // the page still highlights the right sentence.
  function handOver(from, error) {
    const mine = typeof like === 'function' ? like() : null;
    // NEVER A DIFFERENT KIND OF VOICE ON ITS OWN (DR-1482). The page reader has waited since November;
    // the lesson player went on in the phone's default, so a man's lesson turned into a woman's.
    if (mine && !mine.matched && engine._spoke && !anyVoice) {
      held = true;
      at = from;
      clips.delete(from);
      onNote(waitingLine(mine.gender));
      onEvent('held', { reason: error });
      report('paused', from);
      return;
    }
    standFrom = from;
    onEvent('handoff', { reason: error, i: from });
    onNote(noteFor(error));
    stand = fallback({
      ...fallbackOpts,
      onState: (s) => {
        status = s.status;
        if (s.status === 'idle') onState({ status: 'idle', segmentIndex: 0 });
        else onState({ status: s.status, segmentIndex: standFrom + s.segmentIndex });
      },
    });
    giveVoice(stand, mine);
    if (typeof stand.setRate === 'function') stand.setRate(rate);
    stand.onBoundary = (seg, off) => engine.onBoundary && engine.onBoundary(standFrom + seg, off);
    stand.load(segments.slice(from).join(' '));
    stand.play();
  }

  let spokenAt = 1; // the pace the part on the element was spoken at
  function stretch() {
    try {
      audio.preservesPitch = true;
      audio.playbackRate = Math.round((rate / spokenAt) * 1000) / 1000 || 1;
    } catch {
      /* an element without rate control plays at the voice's own pace */
    }
  }

  let begun = null; // what was settled before the first word: which voice can read all of it with no waiting (DR-2658)
  async function run(myGen) {
    if (!begun && typeof fetchClip.begin === 'function') {
      begun = Promise.resolve()
        .then(() => fetchClip.begin(segments.slice(at), clonePace(rate)))
        .catch(() => null);
      const settled = await begun;
      if (settled && settled.note) onNote(settled.note);
    } else if (begun) await begun;
    if (myGen !== gen) return;
    while (at < segments.length) {
      const i = at;
      const part = block && block.from === i && block.pace === clonePace(rate) ? block : null;
      if (block && !part) revoke(block.url);
      block = null;
      for (const k of [...here.keys()]) if (k < i) here.delete(k); // said already
      let r = part ? { url: part.url } : await clip(i);
      if (myGen !== gen) return;
      // One sentence that did not come is asked for once more before anything changes (DR-1498).
      if ((!r || !r.url) && engine._spoke) {
        clips.delete(i);
        r = await clip(i);
        if (myGen !== gen) return;
      }
      // OFF THE SCREEN, KEEP ASKING (DR-2435). The phone's own voice is silent with the screen off, and a lesson
      // that waits for a tap in a pocket has simply stopped. The keep-alive holds the app while this asks.
      for (let waited = 0; (!r || !r.url) && engine._spoke && appHidden() && waited < BACKGROUND_PATIENCE_MS; waited += BACKGROUND_RETRY_MS) {
        onEvent('retry', { i });
        await new Promise((resolve) => setTimeout(resolve, BACKGROUND_RETRY_MS));
        if (myGen !== gen) return;
        clips.delete(i);
        r = await clip(i);
        if (myGen !== gen) return;
      }
      if (!r || !r.url) {
        handOver(i, (r && r.error) || 'voice-service-empty');
        return;
      }
      anyVoice = false;
      if (i === 0 || !engine._spoke) {
        engine._spoke = true;
        const line = typeof readyNote === 'function' ? readyNote() : readyNote;
        if (line) onNote(line);
      }
      const pace = part ? part.pace : clonePace(rate);
      cut = false;
      partEnd = i + (part ? part.count : 1);
      fillAhead(myGen); // the next pieces are made while this one plays
      joinAhead();
      report('playing', i);
      const ended = await new Promise((resolve) => {
        audio.onended = () => resolve(true);
        audio.onerror = () => resolve(false);
        // The phone itself paused the sound (a call, another player): say so, so Play on the lock screen goes on.
        audio.onpause = () => {
          if (myGen === gen && status === 'playing' && !audio.ended && audio.src && !audio.error) report('paused', at);
        };
        // And when the phone gives the sound back, the player says it is playing again.
        audio.onplay = () => {
          if (myGen === gen && status === 'paused' && !held) report('playing', at);
        };
        audio.ontimeupdate = () => {
          if (myGen !== gen || !part || status !== 'playing') return;
          const k = i + pieceAt(part.offsets, audio.currentTime);
          if (k <= at) return;
          at = k;
          if (cut) {
            if (here.has(k)) {
              resolve('cut');
              return;
            }
            partEnd = k + 1; // the new speed's first piece is not here yet: what is playing goes on
          }
          fillAhead(myGen);
          report('playing', k);
        };
        audio.src = r.url;
        nowPart = part ? { from: i, offsets: part.offsets } : null;
        const skip = startAt;
        startAt = 0;
        if (skip > 0.05) {
          const go = () => {
            if (myGen === gen && audio.currentTime + 0.25 < skip) audio.currentTime = skip;
          };
          audio.onloadedmetadata = go;
          try {
            audio.currentTime = skip;
          } catch {
            /* set again once the length is known */
          }
        } else audio.onloadedmetadata = null;
        // The voice SPEAKS at its pace; the element stretches only what is left (above 2x, or till a new speed's pieces come).
        spokenAt = pace;
        stretch();
        try {
          const p = audio.play();
          if (p && typeof p.catch === 'function') p.catch(() => resolve(false));
        } catch {
          resolve(false);
        }
      });
      if (myGen !== gen) return;
      audio.ontimeupdate = null;
      if (part) revoke(part.url);
      if (ended === 'cut') continue; // the same place, at the new speed
      if (!ended && part) {
        // A joined recording this phone will not play: the sentences themselves, from the one it was on.
        noJoin = true;
        onEvent('join-missed', { reason: 'would-not-play', of: part.count });
        continue;
      }
      if (!ended) {
        handOver(i, 'voice-play-refused');
        return;
      }
      at = i + (part ? part.count : 1);
    }
    gen += 1; // finished: nothing more is made ahead for this reading
    begun = null;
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
    partEnd = at;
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
    if (held) {
      held = false;
      anyVoice = true;
      onNote('');
      return play();
    }
    if (moved) {
      moved = false;
      gen += 1;
      report('playing', at);
      run(gen);
      return;
    }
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
        audio.onpause = null;
        audio.onplay = null;
        audio.ontimeupdate = null;
        audio.pause();
      }
    } catch {
      /* already quiet */
    }
    engine._spoke = false;
    begun = null;
    held = false;
    anyVoice = false;
    startAt = 0;
    moved = false;
    freeClips();
    if (status !== 'idle') report('idle');
  }

  /** The pitch was changed (DR-2568): the same word goes on in the new sound, made from the recordings already here. */
  function reshape() {
    if (stand) {
      giveVoice(stand, typeof like === 'function' ? like() : null);
      return;
    }
    if (status !== 'playing' && status !== 'paused') {
      freeClips();
      return;
    }
    for (const [k, p] of [...clips.entries()]) {
      if (k < at) continue;
      const again = p
        .then((r) => (r && r.url ? shape(r, pitch()) : r))
        .then((r) => {
          if (r && r.url) urls.add(r.url);
          if (r && r.url && clips.get(k) === again) here.set(k, r);
          return r;
        });
      here.delete(k);
      clips.set(k, again);
    }
    if (block) revoke(block.url);
    block = null;
    const mine = at;
    const g = gen;
    // What is playing goes on until its new self is ready, so there is no silence.
    clip(at).then((r) => {
      if (g !== gen || !r || !r.url) return;
      if (at !== mine) {
        reshape(); // it moved on meanwhile: from the sentence it is on now
        return;
      }
      const began = nowPart ? nowPart.offsets[at - nowPart.from] || 0 : 0;
      startAt = Math.max(0, (audio ? Number(audio.currentTime) || 0 : 0) - began);
      partEnd = at;
      if (status === 'paused') {
        moved = true;
        return;
      }
      gen += 1;
      run(gen);
    });
  }

  function setRate(r) {
    rate = Number(r) > 0 ? Number(r) : 1;
    if (stand && typeof stand.setRate === 'function') stand.setRate(rate);
    // Pieces not yet made are asked at the new pace. What is playing is stretched to it until the first of them is here.
    for (const k of [...clips.keys()])
      if (k > at) {
        clips.delete(k);
        here.delete(k);
      }
    if (block) revoke(block.url);
    block = null;
    if (status !== 'playing' && status !== 'paused') return;
    if (!stand && audio) stretch();
    if (partEnd > at + 1) {
      cut = true;
      partEnd = at + 1;
    }
    fillAhead(gen);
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
    const ask = () => synthesizeSpeech({
      // "3 John 1:5" is handed over as "3rd John chapter 1 verse 5", as every other road does (DR-2621).
      text: forVoice(text),
      voiceId: `voice-${personKey}`,
      personKey,
      referenceDataUri,
      speed: pace,
      timeoutMs: speakTimeoutFor(voiceServiceHealth()),
    });
    let r = await ask();
    for (let tries = 0; tries < 6 && r && r.error === 'voice-service-503'; tries += 1) {
      await new Promise((go) => setTimeout(go, 700)); // busy for a moment is not a voice that is gone
      r = await ask();
    }
    return r;
  };
}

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
  AudioCtor = undefined,
  systemClipFor = liteClipFor,
  phoneVoices = voicesNow,
  kept = deviceVoiceKept,
  keep = keepVoiceOnWifi,
  hasKey = hasBridgeToken,
  // A slow answer a moment ago rests the road for seconds; it must not send a whole lesson to a voice that
  // stops with the screen (DR-2435). With a key, the lesson is real sound, and a miss is dealt with as it comes.
  audioRoad = () => hasKey(),
  fetchKey = liveFetchKey,
  title = '', // the lesson's name, for its record
  tripFor = createLessonTrip,
} = {}) {
  function build(opts) {
    let id;
    try {
      id = readVoiceId();
    } catch {
      id = null;
    }
    const pitch = () => shapeFor(id).pitch;
    const like = () => {
      const mine = phoneVoiceFor(id, phoneVoices());
      return Math.abs(pitch() - DEFAULT_PITCH) < 0.001 ? mine : { ...mine, pitch: pitch() }; // the phone's voice at the pitch that was picked (DR-2568)
    };
    // The phone reads in the picked voice, looked up as it starts: a cold phone lists its voices late.
    const phone = (o) => {
      const engine = base(o);
      if (engine && typeof engine.play === 'function') {
        const start = engine.play;
        engine.play = function playInMyVoice(...a) {
          if (engine.status !== 'playing' && engine.status !== 'paused') giveVoice(engine, like());
          return start.apply(engine, a);
        };
      }
      return engine;
    };
    const onNote = typeof opts.onNote === 'function' ? opts.onNote : () => {};
    // THE SYSTEM VOICE IS AUDIO WHEN IT CAN BE (DR-1705). Web Speech stops when the screen turns off;
    // a NAS clip is media, which the phone keeps playing. A browser accent picked on purpose stays
    // the listener's choice (base), and with no key or a resting road the phone's voice reads at once
    // (inside the tap, where the phone allows it) with one line saying it stops at screen-off.
    if (isSystemVoiceId(id)) {
      let road;
      try {
        road = !!audioRoad() || kept(voiceKeyOfPick(id)); // our own voice on this phone needs no road at all
      } catch {
        road = false;
      }
      if (!road) {
        onNote(deviceVoiceNote('voice-lite-401'));
        opts.onVoice('device');
        return phone(opts);
      }
      onNote('');
      opts.onVoice('house');
      if (kept(voiceKeyOfPick(id))) deviceVoiceReady(voiceKeyOfPick(id)); // all it needs is looked for before play is pressed
      return createCloneNarrator({
        onEvent: opts.onEvent,
        fetchClip: systemClipFor(voiceKeyOfPick(id)),
        ahead: HOUSE_AHEAD,
        pitch,
        join: joinClipBlobs,
        fallback: base,
        fallbackOpts: opts,
        like,
        onState: opts.onState,
        onNote,
        noteFor: deviceVoiceNote,
        readyNote: '',
        ...(AudioCtor !== undefined ? { AudioCtor } : {}),
      });
    }
    if (!isPersonVoiceId(id)) {
      onNote('');
      opts.onVoice('device');
      return phone(opts);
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
      return `${myVoiceLine({ name, status: st, miss })}${house ? ` ${house}` : ''} ${standsIn ? 'Our house voice' : 'The phone’s own voice'} reads from here.`;
    };
    // OUR HOUSE VOICE STANDS IN, NOT THE PHONE'S (DR-2533). The phone's own voice goes silent when the app leaves the
    // screen; the house voice is real sound and goes on. The phone's voice is what is left when there is neither.
    const mine = clipFor(personKey);
    const houseClip = systemClipFor(voiceKeyOfPick(id));
    let standsIn = false;
    let goneFor = '';
    const mineOrHouse = async (text, index, pace) => {
      if (!goneFor) {
        const r = await mine(text, index, pace);
        if (r && r.url) return r;
        goneFor = (r && r.error) || 'voice-service-empty';
      }
      let road = false;
      try {
        road = !!audioRoad() || kept(voiceKeyOfPick(id));
      } catch {
        /* no road */
      }
      const h = road ? await houseClip(text, index, pace) : null;
      if (!h || !h.url) return { error: goneFor };
      if (!standsIn) {
        standsIn = true;
        onNote(noteFor(goneFor));
        opts.onVoice('house');
      }
      return h;
    };
    Promise.resolve()
      .then(() => readCloneState())
      .then((s) => {
        clone = s || clone;
        if (clone && handedFor && handedFor !== 'no-voice-sample') onNote(noteFor(handedFor));
      })
      .catch(() => {});
    onNote(`${myVoiceLine({ name, status: MY_VOICE.CHECKING })}`);
    opts.onVoice('clone');
    return createCloneNarrator({
      onEvent: opts.onEvent,
      fetchClip: mineOrHouse,
      ahead: MINE_AHEAD,
      lanes: 2,
      pitch,
      join: joinClipBlobs,
      fallback: base,
      fallbackOpts: opts,
      like,
      onState: opts.onState,
      onNote,
      noteFor,
      readyNote: () => (standsIn ? '' : myVoiceLine({ name, status: MY_VOICE.READY, engine: engineName() })),
      ...(AudioCtor !== undefined ? { AudioCtor } : {}),
    });
  }

  // THE PICK IS READ WHEN PLAY IS PRESSED, NOT WHEN THE LESSON OPENED (DR-2428). A voice picked, or kept on the
  // phone, while a lesson was open did nothing until the lesson was left and opened again.
  return function createNarrator(opts = {}) {
    // THE KEY IS FETCHED WHEN THE LESSON OPENS (DR-2435). The page reader always did; this player only looked, so a
    // signed-in phone that had not opened one of a few other screens read in the phone's own voice, and stopped.
    try {
      if (!hasKey()) Promise.resolve(fetchKey()).catch(() => {});
    } catch {
      /* the lesson says which voice reads */
    }
    let text = null;
    let rate = null;
    let engine = null;
    let builtFor = '';
    const now = () => {
      let id = null;
      try {
        id = readVoiceId();
      } catch {
        /* no store: the house voice */
      }
      if (!isSystemVoiceId(id)) return String(id);
      let road = false;
      try {
        road = !!audioRoad() || kept(voiceKeyOfPick(id));
      } catch {
        /* no road */
      }
      return `${id || 'system'}|${road}`;
    };
    const player = {
      onBoundary: null,
      get status() {
        return engine.status;
      },
      get rate() {
        return engine.rate;
      },
    };
    let heard = false;
    // On wifi the picked voice keeps itself on this phone, so the next reading needs no signal. It waits until the
    // reading rests: about 80 MB arriving while a lesson plays off the screen can cost the phone the lesson (DR-2435).
    const keepAfter = () => {
      if (!heard) return;
      heard = false;
      let id = null;
      try {
        id = readVoiceId();
      } catch {
        /* no store */
      }
      if (isSystemVoiceId(id)) Promise.resolve(keep({ voice: voiceKeyOfPick(id) })).catch(() => {});
    };
    let ownNote = ''; // the voice's own line, put back when the record's line has been read
    const trip = tripFor({ title: typeof title === 'function' ? title() : title, say: (line) => typeof opts.onNote === 'function' && opts.onNote([line, ownNote].filter(Boolean).join(' ')) });
    const told = {
      ...opts,
      onNote: (line) => {
        ownNote = String(line || '');
        if (typeof opts.onNote === 'function') opts.onNote(line);
      },
      onVoice: (kind) => trip.voice(kind),
      onEvent: (kind, detail) => trip.event(kind, detail),
      onState: (st) => {
        if (st) trip.state(st);
        if (typeof opts.onState === 'function') opts.onState(st);
        if (st && st.status !== 'playing') keepAfter();
      },
    };
    const make = () => {
      builtFor = now();
      engine = build(told);
      engine.onBoundary = (seg, off) => player.onBoundary && player.onBoundary(seg, off);
      if (rate != null && typeof engine.setRate === 'function') engine.setRate(rate);
      if (text != null) engine.load(text);
    };
    make();
    const onShape = () => {
      if (engine && typeof engine.reshape === 'function') engine.reshape();
      else if (engine && typeof engine.setPitch === 'function') engine.setPitch(shapeFor(readVoiceId()).pitch);
    };
    const hear = (on) => {
      if (typeof window === 'undefined') return;
      window.removeEventListener(VOICE_SHAPE_EVENT, onShape);
      if (on) window.addEventListener(VOICE_SHAPE_EVENT, onShape);
    };
    trip.opened();
    return Object.assign(player, {
      load(t) {
        text = t;
        trip.asked('left');
        trip.loaded(segmentText(String(t || '')).length);
        if (engine.status !== 'playing' && engine.status !== 'paused' && now() !== builtFor) make();
        else engine.load(t);
      },
      play() {
        if (engine.status !== 'playing' && engine.status !== 'paused' && now() !== builtFor) make();
        heard = true;
        hear(true);
        return engine.play();
      },
      pause() {
        trip.asked('pause');
        return engine.pause();
      },
      resume: () => engine.resume(),
      stop() {
        trip.asked('stopped');
        hear(false);
        return engine.stop();
      },
      setRate(r) {
        rate = r;
        return engine.setRate(r);
      },
    });
  };
}
