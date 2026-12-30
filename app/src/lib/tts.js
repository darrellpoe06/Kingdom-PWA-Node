// =============================================================================
// tts — one reusable READ-ALOUD (text-to-speech) primitive for the whole app
// =============================================================================
// The HEAR half of the see/hear accessibility pair (its sibling is the
// large-print primitive in lib/text-size.js — some members need to SEE bigger
// text, some need to HEAR it; both ship, neither replaces the other). Built for
// The Church of the Living God — the largest African American community in
// Champaign-Urbana, with elderly, tech-novice members (COMMUNITY-FIRST-MISSION)
// — so anyone can conduct business even without reading the screen.
//
// Provider: the browser Web Speech API (free, built-in, no per-character cost),
// wrapped behind a small engine so a premium/sovereign provider can be swapped in
// later without touching feature code (UX-PATTERNS Pattern 2 / ITTSProvider).
//
// -----------------------------------------------------------------------------
// WHY THIS REPLACES THE OLD INLINE TTS — the speed bug, root-caused
// -----------------------------------------------------------------------------
// The Web Speech API binds utterance.rate when the utterance STARTS; mutating it
// mid-speech does nothing. The old control tried to work around that by
// cancelling + restarting on a speed change, BUT it called a stale closure that
// still held the OLD rate (setRate is async; the captured restart fn read the
// previous render's `rate`). So playback restarted at the SAME speed while the
// button highlight moved — "adjusting speed seems like the same speed."
//
// The structural fix: SEGMENT the text (one short utterance per sentence) and
// keep the live rate in the engine (a ref, not a render closure). A rate change
// re-speaks the CURRENT segment at the new rate — so the change is AUDIBLE
// immediately and resumes from where the listener was, not from the top.
// Segmenting also sidesteps two real cross-browser bugs for free:
//   • Chrome's ~15s / ~200-word silent cutoff on long utterances.
//   • iOS Safari truncating long utterances.
// Short utterances chained via onend keep all browsers (Chrome, Samsung
// Internet, iOS Safari) playing reliably and make pause/stop dependable.
//
// Persistence is PER DEVICE in localStorage (process-don't-store default), like
// text size, so a member sets speed + voice ONCE on their own phone. Unsupported
// environments degrade gracefully — every public function is null-safe and the
// hook reports `supported: false` rather than throwing (unbreakable).
import { myPhoneVoice } from './whose-voice.js';
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { toSpokenForm } from './speech-text.js';
import { clauseSegments } from './speech-shape.js';
import { isTvDocument } from './tv-device.js';

const STORAGE_KEY = 'poe-tts-prefs';

export const MIN_RATE = 0.5;
export const MAX_RATE = 5.0;
export const DEFAULT_RATE = 1.0;
export const DEFAULT_PITCH = 1.0;

// Sentinel voiceURI meaning "DON'T pick a specific voice — use the phone/OS default
// TTS voice." On Android the web Speech API often exposes only a limited (female)
// voice set, but the system default (which the user CAN set to male in Android
// Settings → Text-to-speech) comes through when we leave utterance.voice unset. So
// this option exists to STOP us overriding the OS default. (speechSynthesis has no
// real voice with this URI, so it resolves to the OS default either way; the named
// constant makes the intent explicit instead of relying on "unfindable → default".)
export const PHONE_DEFAULT_VOICE = '__phone_default__';

// How long to wait for speech to ACTUALLY start before treating the tap as a
// silent miss. Mobile browsers (iOS Safari, Chrome/Android) can accept a speak()
// and then never start it — the synth was suspended, voices weren't ready, or the
// user-gesture window was lost. We give it a beat, kick it once, and if it is still
// silent we surface an honest failure instead of leaving a dead, quiet button.
const START_WATCHDOG_MS = 1400;
// A TELEVISION IS SLOWER TO FIND ITS VOICE (DR-0874). The watchdog exists so a
// tap never produces silence with no explanation, and 1400ms is a fair beat on
// a phone. A Fire TV stick running Amazon's engine can still be in its onset
// ramp at that point: not yet `speaking`, no `onstart` fired, and nothing
// wrong. The watchdog then calls _restartCurrent() on a sentence that was
// about to be said — which is heard as the sentence starting, stopping and
// beginning again. That is the second half of what Darrell reported: "can't
// full say the sentences without slowing and pauses unnecessarily."
//
// NOT MEASURED ON THE DEVICE — this is reasoned from the code path, not from a
// Fire TV in the room, and it is written down as such (DR-0076 §8). Doubling
// the beat on a TV keeps the "never a dead, silent button" guarantee (a real
// failure is still surfaced inside three seconds) while giving a slow engine
// room to start. re-review once it can be watched on the device.
const TV_START_WATCHDOG_MS = 2800;

// Big, plain-language speed steps for non-technical readers — a SLOWER option
// (the old control had none) plus normal and faster. Slider-free on purpose:
// large tap targets beat a fiddly 0.1x slider for an elderly reader.
// THE LADDER GOES TO 5x, AND WHY (Darrell 2026-09-18, reading on both his
// devices): "Reader speed is different on the laptop vs cellphone... we may
// need 4.5 or even as high as 5x speed for the laptop... it's slower." The
// nominal rate is NOT a speed: every engine has its own baseline words per
// minute, so 2.5x on a desktop voice can be slower than 1.5x on a phone's.
// Capping at 2.5x therefore capped the LAPTOP below the pace he reads at,
// while the phone had headroom to spare. The Web Speech spec allows up to 10;
// 5 is where this house stops, because the ladder is only useful while the
// words are still words. Each device remembers its own choice (prefs are
// per-device localStorage), which is the right shape for exactly this: one
// number cannot mean one speed on two engines.
export const RATE_STEPS = [
  { value: 0.7, label: '0.7×', name: 'Slower' },
  { value: 1.0, label: '1×',   name: 'Normal' },
  { value: 1.5, label: '1.5×', name: 'Faster' },
  { value: 2.0, label: '2×',   name: 'Fast' },
  { value: 2.5, label: '2.5×', name: 'Faster still' },
  { value: 3.0, label: '3×',   name: 'Very fast' },
  { value: 4.0, label: '4×',   name: 'Rapid' },
  { value: 5.0, label: '5×',   name: 'Fastest' },
];

/** Clamp any rate into the supported range. Non-numbers fall back to Normal. */
export function clampRate(r) {
  const n = Number(r);
  if (!Number.isFinite(n)) return DEFAULT_RATE;
  return Math.min(MAX_RATE, Math.max(MIN_RATE, n));
}

/** True only when this environment can actually speak. Never throws. */
export function isTTSSupported(win = (typeof window !== 'undefined' ? window : undefined)) {
  return !!(win && typeof win.speechSynthesis !== 'undefined'
    && typeof win.SpeechSynthesisUtterance === 'function');
}

/**
 * Wait (briefly) for the device voice list to populate. Mobile engines fill
 * getVoices() a beat after load — a read started inside that window resolves NO
 * voice and falls to the raw OS default (a top "my voice never worked" cause,
 * DR-0138). Resolves with the voices found, or [] at the timeout — the caller
 * proceeds either way, so this can only help, never hang a read. Pure enough to
 * test with a mock synth.
 */
export function waitForVoices(synth, { timeoutMs = 1200, stepMs = 100 } = {}) {
  return new Promise((resolve) => {
    let got;
    try { got = synth.getVoices() || []; } catch (_) { got = []; }
    if (got.length) { resolve(got); return; }
    let waited = 0;
    const timer = setInterval(() => {
      waited += stepMs;
      let v;
      try { v = synth.getVoices() || []; } catch (_) { v = []; }
      if (v.length || waited >= timeoutMs) { clearInterval(timer); resolve(v); }
    }, stepMs);
  });
}

/**
 * The BCP-47 language an utterance must carry for a picked device voice to be
 * honoured. Android reports some voices as "en_US"; the utterance wants
 * "en-US". Returns '' when there is no voice or no language. Pure.
 */
export function utteranceLangFor(voice) {
  const raw = voice && typeof voice.lang === 'string' ? voice.lang.trim() : '';
  return raw ? raw.replace(/_/g, '-') : '';
}

/**
 * Split text into short, sentence-sized segments. Pure + unit-tested. Each
 * segment becomes its own utterance so (a) a rate change can restart the CURRENT
 * segment at the new speed, and (b) we avoid Chrome's long-utterance cutoff and
 * iOS truncation. Sentences over `maxLen` are word-wrapped so no single utterance
 * is too long. Whitespace is collapsed; empties dropped.
 */
export function segmentText(text, maxLen = 180) {
  // CUT WHERE A PERSON BREATHES (DR-0381). This used to split on . ! ? and then
  // word-wrap anything longer than maxLen at whatever word happened to cross
  // the limit — a hard stop in the middle of a clause, which is the single most
  // robotic thing a reader can do, because nobody breathes mid-phrase. Darrell
  // 2026-09-13: "can we get close to humans when talking or do we still have to
  // sound like a computer".
  //
  // clauseSegments prefers a real boundary (; : , and/but/so/because/which) and
  // only falls back to the old word wrap when no boundary is in range. Every
  // segment is still an EXACT SUBSTRING of the normalized text, which
  // read-follow.js depends on for the follow-along highlight — it locates each
  // segment with indexOf, so a shaped segment would silently stop highlighting.
  // Shaping happens later, per-utterance, in toSpokenForm.
  return clauseSegments(text, maxLen);
}

// FAST SPEECH IS SPOKEN IN LONGER BREATHS (Darrell 2026-10-07: "the voice
// mumbles at times when on faster speaking especially"). Each clause segment
// is its own utterance so a speed change can restart the current one. At
// normal pace that is right. At 2x and above it is the mumble: a clause of
// 60 characters lasts about a second, and every utterance costs the engine an
// onset — Chrome's queue gap, and on Android the first syllable clipped while
// the engine ramps — so fast speech became a run of swallowed starts. The
// text was fine; the cuts were too close together for the pace.
//
// So at RATE_SPAN_FROM and above, consecutive segments are spoken as ONE
// utterance, sized so each utterance holds roughly the same seconds of audio
// as a single segment does at 1x (about SPAN_CHARS_PER_RATE characters per
// unit of rate), never more than MAX_SPAN_CHARS (clear of Chrome's long-
// utterance cutoff even at 1.5x) or MAX_SPAN_SEGMENTS. The SEGMENTS do not
// change — the follow map, the highlight and the paragraph steps still see
// one sentence each; the engine advances the segment index inside the
// utterance from the word boundaries the engine fires, and at its end.
/** A sentence the engine faulted on is spoken again after this long (DR-1251). */
export const ERROR_RETRY_MS = 250;
export const RATE_SPAN_FROM = 1.5;
export const SPAN_CHARS_PER_RATE = 180;
export const MAX_SPAN_CHARS = 600;
export const MAX_SPAN_SEGMENTS = 6;

// A TELEVISION PAYS THE ONSET AT EVERY PACE (DR-0874). Darrell 2026-10-10 on
// the Firestick: "reader is slow... timing seems an issue... takes long pauses
// in-between sentences.... and can't full say the sentences without slowing
// and pauses unnecessarily."
//
// Same cause as the 2026-10-07 mumble, different trigger. Every clause is its
// own utterance, and every utterance costs the engine an onset — the queue gap
// before it speaks. On a phone at 1x that gap is short enough to read as a
// breath between sentences. A Fire TV is a low-power stick running Amazon's
// engine, where the same gap is long enough to be a STALL, and it lands
// between every clause, not every sentence. So the reading limps at the one
// pace most people use, and the pauses fall in places a person would never
// breathe.
//
// The existing fix already works; it was simply keyed to the wrong thing. It
// spans consecutive segments into one utterance when the pace makes the cuts
// too close together — but the cuts are too close together on a TV at ANY
// pace, because what is slow there is the DEVICE, not the speech. So a TV
// spans from 1x, with a budget that holds roughly three clauses: long enough
// that onsets become rare, far enough under MAX_SPAN_CHARS to stay clear of
// Chrome's long-utterance cutoff. The segments themselves never change — the
// follow map, the highlight and the paragraph steps still see one sentence
// each, advanced by the word boundaries inside the utterance.
// CORRECTED SAME DAY (DR-0879). The first cut of this set a flat 540-character
// TV budget, and that was wrong in a way worth writing down rather than
// quietly deleting.
//
// The paced budget is not arbitrary and it is not really about characters. At
// roughly 15 characters of speech per second, `SPAN_CHARS_PER_RATE * rate`
// chars at `rate` is a CONSTANT ~12 SECONDS OF AUDIO, whatever the pace. That
// is the whole point: Chrome silently truncates an utterance past about 15
// seconds (this file's own header names it as one of the two bugs segmenting
// exists to dodge), so every utterance is sized in TIME and the character
// count is just how time is expressed.
//
// 540 characters at 1x is about THIRTY-SIX SECONDS — three times the budget
// and well past the cutoff. Darrell, within the hour of that shipping: "Words
// keep slurring not articulate or even decernable." A truncated utterance is
// exactly what a listener hears as a sentence degrading.
//
// The correct TV change was never a bigger budget. It was only to stop the
// RATE from gating the behaviour: at 1x the paced budget of 180 characters
// already holds two typical clauses (~70 chars each), so a television halves
// its onsets and stays inside the twelve seconds. One gate removed, no number
// invented.
export const TV_SPAN_CHARS = 540;   // kept exported only so a stale import cannot throw; unused.

/**
 * How many consecutive segments from `idx` one utterance should carry at
 * `rate`. `tv` spans from any rate (a television's onset gap does not care
 * how fast the voice is set). Always >= 1 while a segment exists at idx. Pure.
 */
export function utteranceSpan(segments, idx, rate, { spokenLength = (t) => String(t || '').length, tv = false } = {}) {
  const list = Array.isArray(segments) ? segments : [];
  if (idx < 0 || idx >= list.length) return 0;
  const r = clampRate(rate);
  if (r < RATE_SPAN_FROM && !tv) return 1;
  const paced = Math.round(SPAN_CHARS_PER_RATE * r);
  const budget = Math.min(MAX_SPAN_CHARS, paced);   // TIME, not characters — see above
  let n = 1;
  let chars = spokenLength(list[idx]);
  while (n < MAX_SPAN_SEGMENTS && idx + n < list.length) {
    const next = spokenLength(list[idx + n]);
    if (chars + 1 + next > budget) break;
    chars += 1 + next;
    n += 1;
  }
  return n;
}

// THE VOICE CHOSEN AT THE START IS THE VOICE AT THE END (DR-1482; Darrell
// 2026-11-13: the reader keeps switching from the man's voice he chose to a
// woman's voice part-way through, and only a rewind or a skip brings his voice
// back). The engine used to hold the chosen voice as one OBJECT, taken from
// getVoices() at the moment it was picked, and every sentence was handed that
// object. Android and Chrome rebuild the voice list more than once (on load,
// after a pause, after the screen comes back), and a hook that looked the pick
// up by URI while the list was briefly empty set NO voice at all, which is the
// phone's default: on most phones, a woman's. Nothing said so.
//
// So the pick is held as what does not change: its voiceURI, with its name and
// language beside it. Every sentence resolves it again against the list as it
// is NOW. An empty list says nothing either way: the voice already in hand
// speaks, and a pick with none in hand yet (wantVoice) waits for the list, a
// beat at a time, up to VOICE_WAIT_MS. A list that answers WITHOUT the chosen
// voice is waited on the same way (it may be partway rebuilt); still without
// it after that, the reader
// HOLDS the reading where it is (heldWhy 'voice-missing'), and the caller says
// so; it is never read on in a voice nobody chose. "No voice" is still a
// choice the caller can make on purpose (the phone's own default), and then
// nothing is resolved.
export const VOICE_WAIT_MS = 1500;
export const VOICE_WAIT_STEP_MS = 100;

/**
 * Find a chosen voice in the device's CURRENT list. Pure.
 * @returns {{voice: object|null, state: 'none'|'found'|'wait'|'missing'}}
 *   'none'    nothing was chosen (the device default is intended);
 *   'found'   the chosen voice, as the list holds it now;
 *   'wait'    the list is empty (the engine is rebuilding it);
 *   'missing' the list answered without the chosen voice.
 */
export function resolveChosenVoice(list, chosen) {
  if (!chosen || !chosen.uri) return { voice: null, state: 'none' };
  const voices = Array.isArray(list) ? list.filter(Boolean) : [];
  if (!voices.length) return { voice: null, state: 'wait' };
  const byUri = voices.find((v) => v.voiceURI === chosen.uri);
  if (byUri) return { voice: byUri, state: 'found' };
  // A rebuilt list can carry the same voice under a re-issued URI; the name
  // and language together are the same voice. A name alone is not enough.
  const byName = chosen.name
    ? voices.find((v) => v.name === chosen.name && utteranceLangFor(v) === utteranceLangFor({ lang: chosen.lang }))
    : null;
  if (byName) return { voice: byName, state: 'found' };
  return { voice: null, state: 'missing' };
}

/**
 * Pick the most NATURAL-sounding English voice available on this device. Honors
 * a saved choice first; otherwise ranks known high-quality engines (Natural /
 * Neural / Online / Google / Siri / Enhanced / Premium), then a local en-US
 * voice, then any English voice, then the first voice. Returns a voice object or
 * null when none exist. Pure + testable.
 */
export function pickDefaultVoice(voices, savedURI) {
  const list = Array.isArray(voices) ? voices : [];
  if (!list.length) return null;
  if (savedURI) {
    const saved = list.find((v) => v && v.voiceURI === savedURI);
    if (saved) return saved;
  }
  const en = list.filter((v) => v && typeof v.lang === 'string' && /^en/i.test(v.lang));
  const pool = en.length ? en : list;
  const NATURAL = /natural|neural|online|google|siri|enhanced|premium|wavenet/i;
  const score = (v) => {
    let s = 0;
    if (NATURAL.test(v.name || '') || NATURAL.test(v.voiceURI || '')) s += 4;
    if (/^en[-_]?US/i.test(v.lang || '')) s += 2;
    if (v.localService) s += 1; // local = no network, more reliable
    return s;
  };
  return [...pool].sort((a, b) => score(b) - score(a))[0] || null;
}

/** Read saved per-device prefs. voiceURI === null means "not chosen yet". Never throws. */
export function loadTTSPrefs(store = (typeof localStorage !== 'undefined' ? localStorage : undefined)) {
  const fallback = { rate: DEFAULT_RATE, pitch: DEFAULT_PITCH, voiceURI: null };
  try {
    const raw = store && store.getItem(STORAGE_KEY);
    if (!raw) return fallback;
    const p = JSON.parse(raw);
    return {
      rate: clampRate(p && p.rate),
      pitch: Number.isFinite(Number(p && p.pitch)) ? Number(p.pitch) : DEFAULT_PITCH,
      voiceURI: p && typeof p.voiceURI === 'string' ? p.voiceURI : null,
    };
  } catch (e) {
    return fallback; // bad JSON / private mode — fall back, never crash
  }
}

// ONE SPEED ON THE DEVICE, HEARD BY EVERY READER (DR-1575). Darrell
// 2026-11-18, with "Faster" picked in the Personalize sheet: "The reading
// speeds etc don't work... fix it". Traced: every useTextToSpeech() keeps its
// own copy of these prefs, read from storage ONCE when it mounts. The sheet
// wrote the new speed to storage and nothing told the readers already on the
// page (the Read button, the sheet's own Test, an open lesson), so they kept
// reading at the speed they mounted with, and the next thing any of them saved
// wrote its old copy back over the pick. The voice pick never had this hole
// (lib/reading-voice.js broadcasts); the speed did. Every save now tells every
// subscriber in this tab, and the 'storage' event carries it to other tabs.
const _prefListeners = new Set();
let _prefNoticeQueued = false;
/** Hear every change to this device's saved reading prefs. Returns the unsubscribe. */
export function subscribeTTSPrefs(fn) {
  if (typeof fn !== 'function') return () => {};
  _prefListeners.add(fn);
  const onStorage = (e) => { if (e && e.key === STORAGE_KEY) fn(loadTTSPrefs()); };
  const win = typeof window !== 'undefined' && window.addEventListener ? window : null;
  if (win) win.addEventListener('storage', onStorage);
  return () => {
    _prefListeners.delete(fn);
    if (win) win.removeEventListener('storage', onStorage);
  };
}
/**
 * Tell every subscriber what the store holds now. Queued to a microtask and
 * coalesced: saves happen inside React state updaters, and a listener that
 * sets another component's state in the middle of that render is refused by
 * React. Subscribers are handed the STORED prefs, never the caller's object.
 */
function announceTTSPrefs() {
  if (_prefNoticeQueued || !_prefListeners.size) return;
  _prefNoticeQueued = true;
  const run = () => {
    _prefNoticeQueued = false;
    const now = loadTTSPrefs();
    _prefListeners.forEach((fn) => { try { fn(now); } catch (_) { /* one listener never stops the rest */ } });
  };
  if (typeof queueMicrotask === 'function') queueMicrotask(run); else Promise.resolve().then(run);
}

/** Persist per-device prefs and tell every reader on the page. Never throws. */
export function saveTTSPrefs(prefs, store = (typeof localStorage !== 'undefined' ? localStorage : undefined)) {
  try {
    if (store) store.setItem(STORAGE_KEY, JSON.stringify({
      rate: clampRate(prefs && prefs.rate),
      pitch: Number.isFinite(Number(prefs && prefs.pitch)) ? Number(prefs.pitch) : DEFAULT_PITCH,
      voiceURI: prefs && typeof prefs.voiceURI === 'string' ? prefs.voiceURI : null,
    }));
  } catch (e) { /* private mode / quota — non-fatal, prefs still apply this session */ }
  // Only the device's own store is the one the readers on the page share.
  if (typeof localStorage !== 'undefined' && store === localStorage) announceTTSPrefs();
}

/** Save ONE reading speed over whatever the store holds now, keeping the voice and pitch. */
export function saveTTSRate(rate) {
  const now = loadTTSPrefs();
  const next = { ...now, rate: clampRate(rate) };
  saveTTSPrefs(next);
  return next.rate;
}

/**
 * The browser TTS engine. Speaks segmented text via a chained sequence of short
 * utterances and keeps live rate/pitch/voice so a change applies to the CURRENT
 * segment immediately. Globals are injected so it is fully unit-testable with a
 * fake synth. `onState` fires whenever observable state changes.
 *
 * A monotonic generation token guards every utterance callback: cancelling or
 * restarting bumps the token, so the synth's interrupt-driven onend/onerror for
 * a superseded utterance can never auto-advance or double-speak.
 */
export function createBrowserTTS({ synth, Utterance, onState, prefs, doc, tv } = {}) {
  const p = prefs || {};
  const theDoc = doc || (typeof document !== 'undefined' ? document : null);
  const engine = {
    synth,
    Utterance,
    // Is this a television? markTvDevice() has already answered at boot and
    // written it on <html>, so this reads the same answer the CSS and the
    // remote's navigation read — one question, one place (DR-0657). Injectable
    // so the span behaviour is testable without a Fire TV in the room.
    tv: typeof tv === 'boolean' ? tv : isTvDocument(theDoc),
    // The document is injected so the BACKGROUND KEEP-PLAYING watchdog below is
    // testable without a browser. Absent → the watchdog simply never arms.
    doc: theDoc,
    onState: typeof onState === 'function' ? onState : () => {},
    segments: [],
    idx: 0,
    // Follow-along word-boundary listener (settable; default no-op).
    onBoundary: () => {},
    rate: clampRate(p.rate),
    pitch: Number.isFinite(Number(p.pitch)) ? Number(p.pitch) : DEFAULT_PITCH,
    voice: null,
    // The chosen voice as what does not change: { uri, name, lang }, or null
    // for "the device default, on purpose" (DR-1482). Resolved per sentence.
    chosen: null,
    _voiceWaited: 0, // ms waited for an empty voice list this sentence
    status: 'idle', // 'idle' | 'playing' | 'paused'
    failed: false,  // last play() produced no audio at all (surfaced to the UI)
    _gen: 0,
    _dirty: false, // a rate/voice change happened while paused → re-speak on resume
    _started: false, // the current segment's onstart fired (real audio began)
    _retried: false, // we've already kicked-and-retried a silent start this playback
    _watch: null,    // start-watchdog timer id
    heldAt: null,    // the sentence a reading stopped on after an engine fault (DR-1251)
    heldWhy: null,   // the engine's own word for that fault
    _errRetried: false, // the one re-speak a faulted sentence gets before the reading is held

    _bgTimer: null,   // background keep-playing ticker
    _bgVis: null,     // the visibilitychange listener while reading
    _bgStalls: 0,     // consecutive hidden ticks with no audio at all
    _wasHidden: false, // the page has been hidden since the last foreground recovery

    _clearWatch() {
      if (this._watch != null && typeof clearTimeout === 'function') {
        try { clearTimeout(this._watch); } catch (_) { /* ignore */ }
      }
      this._watch = null;
    },

    // -----------------------------------------------------------------------
    // BACKGROUND KEEP-PLAYING (Darrell 2026-08-10: "let the reader continue
    // after leaving the app... so I can hear the Word"). Two things stop a
    // backgrounded read, and this answers the second of them:
    //   1. the page being frozen for lack of an audio session — answered by
    //      lib/background-audio.js (a silent looping element held while reading);
    //   2. Chrome PAUSING the synth itself when the document hides — answered
    //      here: while the document is hidden and the user has NOT paused, tick
    //      the synth back to playing. Two consecutive silent ticks (no speaking,
    //      nothing pending) means the utterance was dropped rather than paused,
    //      so the CURRENT segment is re-spoken — the generation token makes that
    //      safe, and re-speaking one sentence is the honest worst case.
    // A user pause is never overridden: every path is gated on status ===
    // 'playing'.
    // -----------------------------------------------------------------------
    _kickBackground() {
      if (this.status !== 'playing') return;
      if (!this.doc || this.doc.hidden !== true) { this._bgStalls = 0; return; }
      this._wasHidden = true; // remember we went off-screen — recover on return
      let paused = false; let speaking = false; let pending = false;
      try { paused = !!this.synth.paused; speaking = !!this.synth.speaking; pending = !!this.synth.pending; } catch (_) { /* ignore */ }
      if (paused) { try { this.synth.resume(); } catch (_) { /* ignore */ } }
      if (speaking || pending) { this._bgStalls = 0; return; }
      this._bgStalls += 1;
      if (this._bgStalls >= 2) { this._bgStalls = 0; this._restartCurrent(); }
    },

    // -----------------------------------------------------------------------
    // RETURN FROM BACKGROUND (Darrell 2026-08-29: "the lessons lose their place
    // and start from the beginning when the cellphone screen goes off"). Android
    // suspends the SPEECH ENGINE while the screen is off even with the silent
    // audio session holding the page alive, so a device-voice segment gets
    // dropped. Coming back on-screen, if we are still 'playing' but nothing is
    // producing audio, re-speak the CURRENT segment — position held, never the
    // top. Only across a real hidden->visible transition (via visibilitychange),
    // so the steady-state ticker still never touches a VISIBLE read. A user
    // pause is never overridden (gated on status === 'playing').
    // -----------------------------------------------------------------------
    _recoverForeground() {
      if (this.status !== 'playing') return;
      if (this.doc && this.doc.hidden === true) return; // not actually visible yet
      const wasHidden = this._wasHidden;
      this._wasHidden = false;
      this._bgStalls = 0;
      if (!wasHidden) return; // only recover across an off-screen -> on-screen return
      let speaking = false; let pending = false;
      try { speaking = !!this.synth.speaking; pending = !!this.synth.pending; } catch (_) { /* ignore */ }
      if (speaking || pending) return; // audio survived — leave it alone
      try { if (typeof this.synth.resume === 'function') this.synth.resume(); } catch (_) { /* ignore */ }
      this._restartCurrent(); // resume from the held segment, not the beginning
    },

    _armBackground() {
      if (this._bgTimer != null || !this.doc) return;
      this._bgStalls = 0;
      this._wasHidden = this.doc.hidden === true;
      if (typeof this.doc.addEventListener === 'function') {
        this._bgVis = () => {
          if (this.doc && this.doc.hidden === true) this._kickBackground();
          else this._recoverForeground();
        };
        try { this.doc.addEventListener('visibilitychange', this._bgVis); } catch (_) { this._bgVis = null; }
      }
      if (typeof setInterval === 'function') {
        this._bgTimer = setInterval(() => this._kickBackground(), 2000);
      }
    },

    _disarmBackground() {
      if (this._bgTimer != null && typeof clearInterval === 'function') {
        try { clearInterval(this._bgTimer); } catch (_) { /* ignore */ }
      }
      this._bgTimer = null;
      if (this._bgVis && this.doc && typeof this.doc.removeEventListener === 'function') {
        try { this.doc.removeEventListener('visibilitychange', this._bgVis); } catch (_) { /* ignore */ }
      }
      this._bgVis = null;
      this._bgStalls = 0;
      this._wasHidden = false;
    },

    _emit() {
      this.onState({
        status: this.status,
        rate: this.rate,
        pitch: this.pitch,
        voiceURI: this.voice ? this.voice.voiceURI : (this.chosen ? this.chosen.uri : null),
        segmentIndex: this.idx,
        segmentCount: this.segments.length,
        failed: this.failed,
        // Where a reading stopped on an engine fault, and why (DR-1251);
        // null while it reads, ends, or is stopped by hand.
        heldAt: this.heldAt,
        heldWhy: this.heldWhy,
      });
    },

    _speakSegment() {
      const gen = ++this._gen;
      this._clearWatch();
      const seg = this.segments[this.idx];
      if (seg == null) { this._finish(); return; }
      // THE CHOSEN VOICE, FOUND AGAIN FOR THIS SENTENCE (DR-1482). An engine
      // with no list to ask (a bare test fake) keeps the object it was given.
      if (this.chosen && this.synth && typeof this.synth.getVoices === 'function') {
        let list;
        try { list = this.synth.getVoices() || []; } catch (_) { list = []; }
        let found = resolveChosenVoice(list, this.chosen);
        // An EMPTY list says nothing either way. The voice object already in
        // hand is that same voice (the engine names it by name), so it speaks;
        // only a pick with no object yet (wantVoice) waits for the list.
        if (found.state === 'wait' && this.voice && this.voice.voiceURI === this.chosen.uri) {
          found = { voice: this.voice, state: 'found' };
        }
        // A list being rebuilt can be empty, or partway full, for a beat: wait.
        if (found.state !== 'found' && this._voiceWaited < VOICE_WAIT_MS && typeof setTimeout === 'function') {
          this._voiceWaited += VOICE_WAIT_STEP_MS;
          setTimeout(() => { if (gen === this._gen && this.status === 'playing') this._speakSegment(); }, VOICE_WAIT_STEP_MS);
          return;
        }
        if (found.state !== 'found') {
          // Gone, or never came back: hold the place, never read on in
          // another voice. Play goes on from this sentence (DR-1251's hold).
          this._voiceWaited = 0;
          this._disarmBackground();
          this.heldAt = this.idx;
          this.heldWhy = 'voice-missing';
          this.status = 'idle';
          this._dirty = false;
          this._emit();
          return;
        }
        this._voiceWaited = 0;
        this.voice = found.voice;
      }
      // SPOKEN FORM, not written form: "2 Timothy" is said "2nd Timothy" (see
      // lib/speech-text.js). The SEGMENT stays the written text — the follow
      // map, the highlight and every offset are computed from it — and only the
      // utterance handed to the voice carries the ordinal.
      //
      // LONGER BREATHS AT SPEED (utteranceSpan above): at a fast rate one
      // utterance carries several segments. `offsets[k]` is where segment
      // idx+k begins inside the utterance text, so a word boundary can be
      // placed in its segment and the highlight keeps stepping sentence by
      // sentence while the voice no longer stops between them.
      const first = this.idx;
      const spokenParts = [];
      const span = utteranceSpan(this.segments, first, this.rate, { spokenLength: (t) => toSpokenForm(t).length, tv: this.tv });
      for (let k = 0; k < span; k += 1) spokenParts.push(toSpokenForm(this.segments[first + k]));
      const offsets = [];
      let at = 0;
      for (const part of spokenParts) { offsets.push(at); at += part.length + 1; }
      const segmentAt = (charIndex) => {
        let k = 0;
        for (let i = 1; i < offsets.length; i += 1) { if (charIndex >= offsets[i]) k = i; else break; }
        return k;
      };
      const u = new this.Utterance(spokenParts.join(' '));
      u.rate = clampRate(this.rate);
      u.pitch = this.pitch;
      if (this.voice) u.voice = this.voice;
      // THE LANGUAGE CARRIES THE PICK ON ANDROID (Darrell 2026-09-25: "I did
      // it didn't work!!!!!"). Chrome on Android chooses the engine voice from
      // the utterance's LANGUAGE, and `lang` was never set here, so the
      // utterance inherited the page's English and every pick ("English United
      // Kingdom", "English India"...) spoke in the one default voice. Setting
      // both is what every engine honours; desktop engines already obeyed
      // `voice` alone and are unchanged by this.
      const lang = utteranceLangFor(this.voice);
      if (lang) u.lang = lang;
      this._started = false;
      u.onstart = () => {
        if (gen !== this._gen) return;
        this._started = true;       // real audio began — the watchdog can stand down
        this.failed = false;
        this._clearWatch();
      };
      u.onend = () => {
        if (gen !== this._gen) return;            // superseded — ignore
        this._clearWatch();
        this._errRetried = false;                 // a clean end: the next fault gets its own retry
        this.idx = first + span;
        if (this.status === 'playing' && this.idx < this.segments.length) this._speakSegment();
        else if (this.idx >= this.segments.length) this._finish();
      };
      // WORD boundaries (follow-along, DR-0264): where the device's engine fires
      // them, report (segmentIndex, charIndex-within-segment) so a caller can
      // karaoke-highlight the exact word. Many mobile engines never fire these —
      // the per-SEGMENT highlight via onState is the guaranteed floor, this is
      // the enhancement. Never throws into the synth's callback.
      u.onboundary = (e) => {
        if (gen !== this._gen) return;
        if (e && e.name && e.name !== 'word') return;
        const charIndex = (e && e.charIndex) || 0;
        // Inside a multi-segment utterance the boundary says which sentence
        // the voice has reached: the segment index moves there (and the
        // listeners hear it through onState), exactly as an utterance end
        // used to move it.
        const k = span > 1 ? segmentAt(charIndex) : 0;
        if (first + k !== this.idx) { this.idx = first + k; this._emit(); }
        try { this.onBoundary(this.idx, charIndex - (offsets[k] || 0), (e && e.charLength) || 0); } catch (_) { /* listener's problem, never playback's */ }
      };
      u.onerror = (e) => {
        if (gen !== this._gen) return;
        // interrupted/canceled are the NORMAL result of our own cancel() — ignore.
        const err = e && e.error;
        if (err === 'interrupted' || err === 'canceled') return;
        this._clearWatch();
        // AN ERROR MID-READING IS NOT THE END (DR-1251; Darrell 2026-10-27:
        // "Not one stone lesson will not play all the way through the
        // lesson!!! the tts or reader is worse than ever"). The engine used
        // to answer ANY other error — 'synthesis-failed', 'audio-busy',
        // 'network', the errors a phone throws when a notification sounds or
        // the engine hiccups — with _finish(): status idle, position reset
        // to the top, and the same state change a lesson read to its end
        // makes. The control then took "it ended on its own" at its word
        // and moved to the next piece. One hiccup in sentence 80 of 266 and
        // the rest of the lesson was never heard.
        //
        // Now the sentence is spoken again once; if the engine fails it a
        // second time the reading STOPS WHERE IT IS: the position is held
        // (`heldAt`), status goes idle, and the control is told it stopped
        // on a fault — so it neither moves on nor pretends the lesson
        // ended, and play resumes from the held sentence.
        if (!this._errRetried) {
          this._errRetried = true;
          this._errAt = err || 'error';
          if (typeof setTimeout === 'function') { setTimeout(() => { if (gen === this._gen && this.status === 'playing') this._restartCurrent(); }, ERROR_RETRY_MS); }
          else this._restartCurrent();
          return;
        }
        this._disarmBackground();
        this.heldAt = this.idx;
        this.heldWhy = err || 'error';
        this.status = 'idle';
        this._dirty = false;
        this._emit();
      };
      // Retain the live utterance on the engine. Chrome/Android garbage-collect an
      // utterance that has no JS reference WHILE it is speaking, which silently cuts
      // playback off (or never starts it) — a real "the button does nothing" cause.
      this._u = u;
      try { this.synth.speak(u); } catch (_) { this._finish(); return; }
      // Chrome can start the synth in a PAUSED state (and pauses it when the tab is
      // backgrounded); a resume() kick shortly after speak un-sticks it without any
      // audible stutter. No-op when already actively playing. Guarded for the fake
      // synth used in unit tests.
      if (typeof this.synth.resume === 'function' && typeof setTimeout === 'function') {
        setTimeout(() => { try { if (this.status === 'playing') this.synth.resume(); } catch (_) { /* ignore */ } }, 120);
      }
      // START WATCHDOG (the "never a silent button" guarantee). If onstart has not
      // fired AND the synth is not actually speaking after a beat, the tap produced
      // no audio (mobile suspended-synth / voices-not-ready / lost gesture). Kick
      // once via resume()+re-speak; if it is STILL silent, surface a real failure so
      // the UI can tell the user instead of sitting quiet.
      //
      // THE GUARD USED TO READ `&& ('speaking' in this.synth)`, ADDED SO THAT
      // "the simple unit-test fakes are unaffected" — and that convenience
      // silently disabled this entire safety net on any real engine that does
      // not expose `speaking`. Darrell, on a Fire TV, 2026-09-20: "Not reading
      // yet... even though it says so." The panel read READING... KEEPS GOING
      // while nothing played, for as long as he cared to watch: status stayed
      // 'playing', the watchdog never armed, `failed` never flipped, and the
      // notice that would have explained it was never computed. A surface
      // lying about its own state is the one thing this repo exists to prevent
      // (DR-0076), and it was a test affordance that put it there.
      //
      // The watchdog now always arms. `speaking` is used when the engine has
      // it — a true reading with no onstart event must not be called a failure
      // — but its ABSENCE no longer buys silence, because `_started` is the
      // real evidence and every engine reports that or doesn't.
      if (typeof setTimeout === 'function' && this.synth) {
        this._watch = setTimeout(() => {
          if (gen !== this._gen || this.status !== 'playing' || this._started) return;
          let isSpeaking = false;
          try { isSpeaking = !!this.synth.speaking; } catch (_) { /* ignore */ }
          if (isSpeaking) return; // it did start; we just never got an onstart event
          // OFF-SCREEN is not a failure. While the page is hidden the OS suspends
          // the synth, so a silent start is expected — never declare failure and
          // never reset the position here (that was the "lost its place and
          // started over when the screen went off" bug, Darrell 2026-08-29). Hold
          // the current segment; the ticker retries while hidden and
          // _recoverForeground re-speaks it on return.
          if (this.doc && this.doc.hidden === true) { this._clearWatch(); return; }
          if (!this._retried) {
            this._retried = true;
            try { if (typeof this.synth.resume === 'function') this.synth.resume(); } catch (_) { /* ignore */ }
            this._restartCurrent();
            return;
          }
          // Truly silent after a retry — report it. Never a dead, silent button.
          this._clearWatch();
          this.failed = true;
          this.status = 'idle';
          this.idx = 0;
          this._emit();
        }, this.tv ? TV_START_WATCHDOG_MS : START_WATCHDOG_MS);
      }
      this._emit();
    },

    _restartCurrent() {
      // Apply a live rate/voice change: drop the in-flight utterance and re-speak
      // the CURRENT segment (not the top) at the new settings.
      try { this.synth.cancel(); } catch (_) { /* ignore */ }
      this._speakSegment();
    },

    _finish() {
      this._clearWatch();
      this._disarmBackground();
      this.status = 'idle';
      this.idx = 0;
      this._dirty = false;
      this.heldAt = null;
      this.heldWhy = null;
      this._emit();
    },

    /** Load text to read; resets position. Does not start playback. */
    load(text) {
      this.segments = segmentText(text);
      this.idx = 0;
      return this.segments.length;
    },

    /** Speak the loaded text from the start. */
    play() {
      if (!this.segments.length) return;
      this.heldAt = null; this.heldWhy = null; this._errRetried = false;
      // Only cancel when the synth is actually busy. A bare cancel() immediately
      // before the FIRST speak() is swallowed by Chrome (cancel is async and races
      // the speak) — the classic "tap Read, nothing happens." Guarding the cancel
      // lets a fresh start speak immediately.
      try {
        if (this.synth.speaking || this.synth.pending || this.synth.paused) this.synth.cancel();
      } catch (_) { /* ignore */ }
      // IN THE GESTURE: iOS/Android can hold the synth suspended after page load or a
      // backgrounding; a resume()+voices touch here (while we still have the user's
      // tap) is what makes the FIRST speak actually start. No-op when already active.
      try { if (typeof this.synth.resume === 'function') this.synth.resume(); } catch (_) { /* ignore */ }
      try { if (typeof this.synth.getVoices === 'function') this.synth.getVoices(); } catch (_) { /* ignore */ }
      this.idx = 0;
      this.status = 'playing';
      this._dirty = false;
      this.failed = false;
      this._retried = false;
      this._voiceWaited = 0;
      this._armBackground();
      this._speakSegment();
    },

    // -----------------------------------------------------------------------
    // PAUSE / CONTINUE — ours, not the platform's (Darrell 2026-08-10: "the
    // pause and continue doesn't work"). Root cause: on Android the browser's
    // speechSynthesis.pause() is not honored — the voice talks straight through
    // it, and a later resume() on a synth that was never really paused does
    // nothing. Trusting the platform here is the bug.
    //
    // So we hold our own place instead. Pause CANCELS (the one command every
    // engine honors) and remembers the current SENTENCE; continue re-speaks
    // from that sentence. The cost is honest and small: continuing restarts the
    // sentence you were in — segments are one sentence each — and in exchange
    // pause/continue behaves identically on every device, a rate or voice
    // change made while paused is simply heard when you continue, and there is
    // no way to end up in Chrome's stuck-paused state (the classic "it paused
    // and never spoke again").
    // -----------------------------------------------------------------------
    pause() {
      if (this.status !== 'playing') return;
      this._clearWatch();
      this._gen += 1; // the in-flight utterance's onend/onerror must not advance us
      try { this.synth.cancel(); } catch (_) { /* ignore */ }
      this.status = 'paused';
      this._dirty = false; // continuing always re-speaks, so nothing is stale
      this._emit();
    },

    resume() {
      if (this.status !== 'paused') return;
      this.status = 'playing';
      this._dirty = false;
      this._retried = false;
      this._voiceWaited = 0;
      // Un-suspend first: a synth parked by the OS (backgrounding, a prior
      // cancel) accepts speak() and stays silent until it is resumed.
      try { if (typeof this.synth.resume === 'function') this.synth.resume(); } catch (_) { /* ignore */ }
      this._armBackground();
      this._speakSegment();
    },

    stop() {
      // ONLY SILENCE WHAT THIS ENGINE IS SAYING (Darrell 2026-09-24: "Leaving
      // a tab should not make the player stop playing... It is like a radio
      // in the background"). speechSynthesis is ONE object for the whole page,
      // and several surfaces hold their own engine (a lesson's quiz, the
      // lesson teacher, a study). Each stops its engine when it unmounts — and
      // this line used to cancel UNCONDITIONALLY, so leaving the Learn tab
      // unmounted an idle quiz engine whose stop() silenced the reader's
      // voice mid-sentence. An engine that is idle has nothing to cancel.
      if (this.status !== 'idle') {
        try { this.synth.cancel(); } catch (_) { /* ignore */ }
      }
      this._gen += 1; // invalidate any pending callbacks
      this._finish();
    },

    setRate(r) {
      this.rate = clampRate(r);
      if (this.status === 'playing') this._restartCurrent();
      else { if (this.status === 'paused') this._dirty = true; this._emit(); }
    },

    setPitch(pitch) {
      const n = Number(pitch);
      this.pitch = Number.isFinite(n) ? n : DEFAULT_PITCH;
      if (this.status === 'playing') this._restartCurrent();
      else { if (this.status === 'paused') this._dirty = true; this._emit(); }
    },

    setVoice(voice) {
      this.voice = voice || null;
      this.chosen = voice && voice.voiceURI
        ? { uri: voice.voiceURI, name: voice.name || '', lang: voice.lang || '' }
        : null;
      if (this.status === 'playing') this._restartCurrent();
      else { if (this.status === 'paused') this._dirty = true; this._emit(); }
    },

    /**
     * Choose a voice by its URI when the list does not hold it right now (it
     * is being rebuilt). Each sentence looks for it; none is spoken in another
     * voice meanwhile (DR-1482). An empty URI means the device default.
     */
    wantVoice(uri, { name = '', lang = '' } = {}) {
      if (!uri) { this.setVoice(null); return; }
      const keep = this.chosen && this.chosen.uri === uri ? this.chosen : null;
      this.voice = null;
      this.chosen = { uri, name: name || (keep && keep.name) || '', lang: lang || (keep && keep.lang) || '' };
      if (this.status === 'playing') this._restartCurrent();
      else { if (this.status === 'paused') this._dirty = true; this._emit(); }
    },
  };
  return engine;
}

/**
 * React glue. Returns the live state + plain controls. The engine lives in a ref
 * (created once) so callbacks never go stale. Voices load async — the hook wires
 * `voiceschanged` and resolves the saved/most-natural default once they arrive.
 * On an unsupported device it returns `supported: false` and no-op controls, so a
 * caller can render nothing (or a quiet note) without any guard of its own.
 */
export function useTextToSpeech() {
  const supported = useMemo(() => isTTSSupported(), []);
  const [prefs, setPrefs] = useState(() => loadTTSPrefs());
  const [voices, setVoices] = useState([]);
  const [state, setState] = useState({ status: 'idle', rate: prefs.rate, pitch: prefs.pitch, voiceURI: prefs.voiceURI, segmentIndex: 0, segmentCount: 0, failed: false, heldAt: null, heldWhy: null });
  const engineRef = useRef(null);

  // Create the engine once, on a supported device.
  if (supported && !engineRef.current && typeof window !== 'undefined') {
    engineRef.current = createBrowserTTS({
      synth: window.speechSynthesis,
      Utterance: window.SpeechSynthesisUtterance,
      onState: setState,
      prefs,
      doc: typeof document !== 'undefined' ? document : null,
    });
  }

  // Enumerate voices (async on most browsers) and keep them fresh.
  useEffect(() => {
    if (!supported) return undefined;
    const synth = window.speechSynthesis;
    const refresh = () => setVoices(synth.getVoices() || []);
    refresh();
    if ('onvoiceschanged' in synth) synth.onvoiceschanged = refresh;
    synth.addEventListener && synth.addEventListener('voiceschanged', refresh);
    // Some mobile engines (Android Chrome, iOS Safari) populate getVoices() a beat
    // AFTER load WITHOUT firing voiceschanged — so a one-shot read leaves the list
    // empty and a male/female pick can't resolve (falls back to the default voice).
    // Poll briefly until voices appear so the assignment + picker have the FULL list.
    let tries = 0;
    let poll = null;
    if (typeof setInterval === 'function' && !(synth.getVoices() || []).length) {
      poll = setInterval(() => {
        tries += 1;
        const v = synth.getVoices() || [];
        if (v.length) { setVoices(v); if (poll) { clearInterval(poll); poll = null; } }
        else if (tries >= 12 && poll) { clearInterval(poll); poll = null; }
      }, 250);
    }
    return () => {
      if (poll) clearInterval(poll);
      synth.removeEventListener && synth.removeEventListener('voiceschanged', refresh);
      if (synth.onvoiceschanged === refresh) synth.onvoiceschanged = null;
    };
  }, [supported]);

  // Once voices exist, resolve the active voice: saved choice, else most natural.
  // Persist a first-run natural pick so the choice is stable across sessions.
  //
  // NEVER MID-READING (DR-0654, Darrell 2026-09-25: "the voices change on
  // their own at times... female to male etc.. different female voices").
  // Android fires voiceschanged more than once, and each refresh set the
  // engine's voice back to the saved default. A reading is speaking in the
  // voice speak() handed it (a man's stand-in, a pinned voice), and setVoice()
  // restarts the current sentence, so every refresh restarted the sentence in
  // a different voice. A reading keeps its voice; the default is resolved
  // again only while nothing is being read.
  useEffect(() => {
    if (!supported || !engineRef.current || !voices.length) return;
    if (engineRef.current.status !== 'idle') return;
    const chosen = pickDefaultVoice(voices, prefs.voiceURI);
    engineRef.current.setVoice(chosen);
    if (prefs.voiceURI == null && chosen) {
      const next = { ...prefs, voiceURI: chosen.voiceURI };
      saveTTSPrefs(next);
      setPrefs(next);
    }
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [supported, voices]);

  // A speed picked ANYWHERE on this device reaches this reader (DR-1575): the
  // Personalize sheet, another reader's chips, another tab. The engine takes
  // the new speed at once (it restarts the sentence being spoken at it), and
  // this copy follows the store, so a later save from here can never write an
  // old speed back. The voice is not touched here: a reading keeps the voice
  // it started in (DR-0654), and picks travel by lib/reading-voice.js.
  useEffect(() => subscribeTTSPrefs((now) => {
    const eng = engineRef.current;
    if (eng && Number.isFinite(now.rate) && Math.abs((Number(eng.rate) || 0) - now.rate) > 0.001) eng.setRate(now.rate);
    setPrefs((prev) => (prev.rate === now.rate && prev.pitch === now.pitch && prev.voiceURI === now.voiceURI ? prev : now));
  }), []);

  // Cancel any speech if the component using the hook unmounts.
  useEffect(() => {
    return () => { if (supported && engineRef.current) engineRef.current.stop(); };
  }, [supported]);

  // speak(text) uses the engine's current voice. speak(text, voiceURI) speaks THIS
  // utterance in a specific device voice WITHOUT persisting it as the saved default —
  // this is how a gendered stand-in (a male system voice for a male person, a
  // different voice per person) is honored per-play without clobbering the user's
  // chosen browser-voice pref. Passing voiceURI null/'' forces the device default.
  // speak(text, voiceURI, pitch) additionally speaks at a per-read PITCH — the
  // prosody diversifier for devices whose voice list is one-female-voice-only
  // (DR-0145 follow-through: a man reads low, two people read distinct, on ANY
  // device). Transient: the next pitch-less speak reverts to the saved pref.
  const speak = useCallback((text, voiceURI, pitch) => {
    const eng = engineRef.current;
    if (!eng) return;
    if (voiceURI !== undefined) {
      // null / '' / the phone-default sentinel → leave utterance.voice unset so the
      // browser uses the OS default voice (the Android male path). Otherwise resolve
      // the specific device voice by URI.
      const useDefault = !voiceURI || voiceURI === PHONE_DEFAULT_VOICE;
      const v = useDefault
        ? null
        : ((window.speechSynthesis.getVoices() || []).find((x) => x.voiceURI === voiceURI) || null);
      // Transient: does not touch saved prefs. A URI the list does not hold
      // right now is WANTED, not dropped: a missed lookup used to set no voice
      // at all, and the whole piece read in the phone's default (DR-1482).
      if (useDefault || v) eng.setVoice(v);
      else eng.wantVoice(voiceURI);
    }
    // NOBODY NAMED A VOICE, SO THE LISTENER'S PICK READS (DR-2426). The children's stories, the quiz
    // answers and the study pages call speak(text) alone, and read in the phone's default whatever was picked.
    let like = null;
    if (voiceURI === undefined) {
      like = myPhoneVoice(window.speechSynthesis.getVoices() || [], { preferredURI: prefs.voiceURI });
      if (like.voice) eng.setVoice(like.voice);
    }
    eng.pitch = Number.isFinite(Number(pitch)) || (like && Number.isFinite(like.pitch))
      ? Number(Number.isFinite(Number(pitch)) ? pitch : like.pitch)
      : (Number.isFinite(Number(prefs.pitch)) ? Number(prefs.pitch) : DEFAULT_PITCH);
    eng.load(text);
    eng.play();
  }, [prefs.pitch, prefs.voiceURI]);

  const pause = useCallback(() => { engineRef.current && engineRef.current.pause(); }, []);
  const resume = useCallback(() => { engineRef.current && engineRef.current.resume(); }, []);
  const stop = useCallback(() => { engineRef.current && engineRef.current.stop(); }, []);

  // Saved even with no device engine (DR-1688): a television's web view has no
  // speechSynthesis, but the recorded voice still reads there at this speed, and
  // returning before the save let the next render put the old speed back.
  const setRate = useCallback((r) => {
    const eng = engineRef.current;
    if (eng) eng.setRate(r);
    setPrefs((prev) => { const next = { ...prev, rate: clampRate(r) }; saveTTSPrefs(next); return next; });
  }, []);

  // PITCH, THE SAME WAY AS RATE (DR-0801). The engine has always carried a
  // pitch and applied it to the live utterance; nothing exposed a way to set
  // one, so the saved pref could never change. Darrell: "different pitches...
  // to get a unique voice that has the right sound for each individual."
  const setPitch = useCallback((pitch) => {
    const eng = engineRef.current;
    if (!eng) return;
    eng.setPitch(pitch);
    setPrefs((prev) => {
      const n = Number(pitch);
      const next = { ...prev, pitch: Number.isFinite(n) ? n : DEFAULT_PITCH };
      saveTTSPrefs(next);
      return next;
    });
  }, []);

  const setVoiceURI = useCallback((uri) => {
    const eng = engineRef.current;
    if (!eng) return;
    const v = (window.speechSynthesis.getVoices() || []).find((x) => x.voiceURI === uri) || null;
    // A pick the list does not hold this instant (Android rebuilding it) is
    // kept as the pick, never saved over with '' (DR-1482).
    if (v || !uri) eng.setVoice(v);
    else eng.wantVoice(uri);
    setPrefs((prev) => { const next = { ...prev, voiceURI: v ? v.voiceURI : (uri || '') }; saveTTSPrefs(next); return next; });
  }, []);

  return {
    supported,
    status: state.status,
    isReading: state.status !== 'idle',
    isPaused: state.status === 'paused',
    // True when the last Read produced no audio at all (mobile blocked/suspended) —
    // the caller shows an honest retry hint instead of a dead, silent button.
    failed: !!state.failed,
    // The sentence a reading stopped on after an engine fault, and the
    // engine's word for it (DR-1251); null otherwise. A caller that sees it
    // neither moves on to the next piece nor calls the lesson finished.
    heldAt: state.heldAt != null ? state.heldAt : null,
    heldWhy: state.heldWhy || null,
    rate: prefs.rate,
    voices,
    voiceURI: state.voiceURI != null ? state.voiceURI : prefs.voiceURI,
    // Which sentence is being spoken right now — lets a caller highlight-as-it-reads
    // (the segments are deterministic via segmentText, so the caller can map index
    // -> sentence without the engine handing back the text).
    segmentIndex: state.segmentIndex || 0,
    segmentCount: state.segmentCount || 0,
    pitch: prefs.pitch,
    speak, pause, resume, stop, setRate, setPitch, setVoiceURI,
    // Register the follow-along word-boundary listener (cb(segmentIndex,
    // charIndex, charLength)); pass null to clear. Boundary support varies by
    // device engine — the segmentIndex state above is the guaranteed floor.
    setBoundaryHandler: (cb) => { if (engineRef.current) engineRef.current.onBoundary = typeof cb === 'function' ? cb : () => {}; },
  };
}
