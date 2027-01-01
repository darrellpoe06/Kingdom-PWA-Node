// =============================================================================
// use-cast-read — PLAY a dramatized reading: each speaker heard in their own
// voice (Darrell 2026-07-04: "a different voice depends on the person speaking —
// that would be fire"). It speaks a cast SCRIPT (scripture-voice-cast) where every
// line already carries its verified speaker, and gives each speaker a distinct,
// gender-correct device voice via the same tested engine that colors the text.
//
// Playback rides the browser's native speech QUEUE: utterances queued in order
// play in order, each with its own voice — no custom scheduler to get wrong. The
// engine is dependency-injected (createCastPlayer) so the queueing + voice
// assignment are unit-tested with a mock synth; the hook is the thin window glue.
// Fail-soft: no speech support → supported:false and play() is a no-op.
// =============================================================================

import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { buildCast, castVoiceURI, castPitch } from './scripture-voice-cast.js';
import { myPhoneVoice } from './whose-voice.js';
import { segmentText, loadTTSPrefs, subscribeTTSPrefs, saveTTSRate, clampRate } from './tts.js';
import { toSpokenForm } from './speech-text.js';

/**
 * A pure, injectable cast player, HARDENED like the main engine (DR-0138 — the
 * un-hardened bulk-queue was the app's most fragile speech path):
 *   - SEQUENTIAL chaining: one utterance in flight, the next spoken from onend
 *     (never bulk-queued — iOS caps the native queue and drops later lines).
 *   - Long lines are segmented (segmentText) so Chrome's ~15 s / iOS truncation
 *     never eats the middle of a chapter.
 *   - The in-flight utterance is RETAINED on the player (Chrome/Android GC an
 *     unreferenced speaking utterance into silence).
 *   - cancel() only when the synth is actually busy (the "tap Read, nothing
 *     happens" race), plus a resume() kick for Chrome's paused-start.
 *   - onerror advances to the next line instead of dying silently.
 * `synth` is SpeechSynthesis-like; `Utterance` is the utterance constructor.
 */
export function createCastPlayer({ synth, Utterance }) {
  let gen = 0;
  let playing = false;
  let paused = false;
  // The reading in hand (DR-2027): its pieces, where the voice is, and how to
  // speak from any of them, so pause, a verse step and a speed change all work
  // on the same reading instead of starting it over.
  let segs = [];
  let at = -1;
  let speakFrom = null;
  let _current = null; // GC-retain the in-flight utterance (held, never read — the retention IS the use)
  const busy = () => { try { return !!(synth.speaking || synth.pending); } catch (_) { return false; } };
  return {
    isPlaying() { return playing; },
    isPaused() { return paused; },
    /** The piece being spoken: { index, ref, voice, text } or null. */
    current() { return playing && segs[at] ? { index: at, ...segs[at] } : null; },
    stop() {
      gen += 1; playing = false; paused = false; _current = null; segs = []; at = -1; speakFrom = null;
      try { synth.cancel(); } catch (_) { /* ignore */ }
    },
    /** Hold the voice where it is. The piece in flight is spoken again on resume. */
    pause() {
      if (!playing || paused) return;
      paused = true; gen += 1;
      try { synth.cancel(); } catch (_) { /* ignore */ }
    },
    resume() {
      if (!playing || !paused || !speakFrom) return;
      paused = false; speakFrom(Math.max(0, at));
    },
    /** Speak the piece in hand again from its start: a speed change takes hold now. */
    again() {
      if (!playing || paused || !speakFrom) return;
      gen += 1; // the piece being cut must not advance the reading from its onend
      try { synth.cancel(); } catch (_) { /* ignore */ }
      speakFrom(Math.max(0, at));
    },
    /**
     * Step by verse: +1 to the next verse's first piece, -1 to the start of
     * this verse, or of the one before when the voice is already at its start.
     */
    jump(dir) {
      if (!playing || !speakFrom || !segs.length) return;
      const here = Math.max(0, at);
      const ref = segs[here].ref;
      let first = here;
      while (first > 0 && segs[first - 1].ref === ref) first--;
      let to;
      if (dir > 0) {
        to = here;
        while (to < segs.length && segs[to].ref === ref) to++;
        if (to >= segs.length) return; // the last verse: nothing after it here
      } else if (here > first || first === 0) {
        to = first;
      } else {
        to = first - 1;
        while (to > 0 && segs[to - 1].ref === segs[first - 1].ref) to--;
      }
      const wasPaused = paused;
      gen += 1;
      try { synth.cancel(); } catch (_) { /* ignore */ }
      if (wasPaused) { at = to; if (speakFrom.note) speakFrom.note(to); return; }
      speakFrom(to);
    },
    play(lines, voiceForKey, onDone, opts = {}) {
      const myGen = (gen += 1);
      const { rate = null, onSeg = null, onBoundary = null } = opts || {};
      paused = false;
      if (busy()) { try { synth.cancel(); } catch (_) { /* ignore */ } }
      // Flatten to speakable segments, each carrying its line's voice.
      segs = [];
      for (const l of (Array.isArray(lines) ? lines : [])) {
        if (!l || !String(l.text || '').trim()) continue;
        for (const piece of segmentText(String(l.text))) segs.push({ text: piece, voice: l.voice, ref: l.ref || '' });
      }
      if (!segs.length) { playing = false; if (onDone) onDone(); return; }
      playing = true;
      let run = myGen;
      const note = (i) => { if (onSeg && segs[i]) { try { onSeg(i, segs[i]); } catch (_) { /* a listener never stops the voice */ } } };
      const speakAt = (i) => {
        if (run !== gen) return; // superseded by a newer play()/stop()/pause()
        if (i >= segs.length) { playing = false; _current = null; at = -1; if (onDone) onDone(); return; }
        at = i;
        note(i);
        // "3rd John chapter 1 verse 5", never "3 John" (DR-2621). The page keeps its own letters, so a place in
        // the spoken words is carried back to the same place in the written ones.
        const spoken = toSpokenForm(segs[i].text) || segs[i].text;
        const onPage = segs[i].text.length / spoken.length;
        const u = new Utterance(spoken);
        // The device's one speed (DR-1575), read as each piece starts.
        const r = typeof rate === 'function' ? Number(rate()) : Number(rate);
        if (Number.isFinite(r) && r > 0) u.rate = r;
        if (onBoundary) u.onboundary = (e) => { if (run === gen) { try { onBoundary(i, Math.round((Number(e && e.charIndex) || 0) * onPage)); } catch (_) { /* ignore */ } } };
        const v = typeof voiceForKey === 'function' ? voiceForKey(segs[i].voice) : null;
        // voiceForKey may return a plain voice OR { voice, pitch } — the pitch is
        // the prosody diversifier for one-voice devices (a man reads LOW even when
        // the only device voice is female; two speakers stay audibly distinct).
        const voice = v && v.voice !== undefined ? v.voice : v;
        if (voice) u.voice = voice;
        if (v && Number.isFinite(Number(v.pitch))) u.pitch = Number(v.pitch);
        const mine = run;
        const next = () => { if (mine === gen) speakAt(i + 1); };
        u.onend = next;
        u.onerror = next; // a failed line never kills the reading
        _current = u;
        try { synth.speak(u); } catch (_) { next(); return; }
        // Chrome sometimes starts the synth paused; a kick is a no-op elsewhere.
        try { if (typeof synth.resume === 'function') synth.resume(); } catch (_) { /* ignore */ }
      };
      // Pause, a verse step and a speed change re-enter here under a fresh generation.
      speakFrom = (i) => { run = (gen += 1); speakAt(i); };
      speakFrom.note = note;
      speakAt(0);
    },
  };
}

// The React hook: enumerate the device voices, assign the cast, and expose
// play(lines) / stop(). supported is false where the browser has no speech.
export function useCastRead() {
  const supported = typeof window !== 'undefined'
    && !!window.speechSynthesis && !!window.SpeechSynthesisUtterance;
  const [voices, setVoices] = useState([]);
  const [playing, setPlaying] = useState(false);
  const [paused, setPaused] = useState(false);
  // Where the voice is: { index, ref, voice, text, charIndex } or null (DR-2027).
  const [at, setAt] = useState(null);
  // The device's one speed, heard by this reader as by every other (DR-1575).
  const [rate, setRateState] = useState(() => loadTTSPrefs().rate);
  const rateRef = useRef(rate);
  rateRef.current = rate;
  useEffect(() => subscribeTTSPrefs(() => setRateState(loadTTSPrefs().rate)), []);
  const playerRef = useRef(null);

  useEffect(() => {
    if (!supported) return undefined;
    const synth = window.speechSynthesis;
    const load = () => setVoices(synth.getVoices() || []);
    load();
    // addEventListener, never `.onvoiceschanged =` — the main engine (tts.js)
    // listens too, and property assignment clobbers whichever hook mounted first
    // (a real both-readers-on-one-page failure). Poll as the fallback for engines
    // that populate late without firing the event (Android WebView).
    let polls = 0;
    const timer = setInterval(() => {
      polls += 1;
      const got = synth.getVoices() || [];
      if (got.length || polls >= 12) { clearInterval(timer); if (got.length) setVoices(got); }
    }, 250);
    try { synth.addEventListener('voiceschanged', load); } catch (_) { /* ignore */ }
    return () => {
      clearInterval(timer);
      try { synth.removeEventListener('voiceschanged', load); } catch (_) { /* ignore */ }
      // Silence only what THIS cast is saying (DR-0633): speechSynthesis is
      // one object for the page, and an unconditional cancel on unmount
      // killed the app-wide reader when the Bible tab was left.
      const p = playerRef.current;
      if (p && p.isPlaying()) { try { p.stop(); } catch (_) { /* ignore */ } }
    };
  }, [supported]);

  const assignments = useMemo(() => buildCast(voices), [voices]);
  const voiceForKey = useCallback((key) => {
    // The narrator is the voice the listener picked, not the phone's default (DR-2426).
    if (!key || key === 'narrator') { const mine = myPhoneVoice(voices); return { voice: mine.voice, pitch: Number.isFinite(mine.pitch) ? mine.pitch : 1 }; }
    const uri = castVoiceURI(assignments, key);
    const voice = uri ? (voices.find((v) => v && v.voiceURI === uri) || null) : null;
    // { voice, pitch }: the pitch diversifies speakers on devices whose voice
    // list can't (the 2026-07-10 Android one-female-voice report). Neutral when
    // the device supplied a matched, distinct voice.
    return { voice, pitch: castPitch(assignments, key) };
  }, [assignments, voices]);

  const play = useCallback((lines, { onDone = null } = {}) => {
    if (!supported) return;
    if (!playerRef.current) {
      playerRef.current = createCastPlayer({ synth: window.speechSynthesis, Utterance: window.SpeechSynthesisUtterance });
    }
    setPlaying(true); setPaused(false);
    playerRef.current.play(lines, voiceForKey, () => {
      setPlaying(false); setPaused(false); setAt(null);
      if (onDone) onDone();
    }, {
      rate: () => rateRef.current,
      onSeg: (index, seg) => setAt({ index, ref: seg.ref, voice: seg.voice, text: seg.text, charIndex: -1 }),
      onBoundary: (index, charIndex) => setAt((a) => (a && a.index === index ? { ...a, charIndex } : a)),
    });
  }, [supported, voiceForKey]);

  const stop = useCallback(() => {
    if (playerRef.current) playerRef.current.stop();
    setPlaying(false); setPaused(false); setAt(null);
  }, []);
  const pause = useCallback(() => { if (playerRef.current) { playerRef.current.pause(); setPaused(playerRef.current.isPaused()); } }, []);
  const resume = useCallback(() => { if (playerRef.current) { playerRef.current.resume(); setPaused(playerRef.current.isPaused()); } }, []);
  const back = useCallback(() => { if (playerRef.current) playerRef.current.jump(-1); }, []);
  const next = useCallback(() => { if (playerRef.current) playerRef.current.jump(1); }, []);
  // A new speed is saved for every reader on the device and heard at once.
  const setRate = useCallback((r) => {
    const v = clampRate(r);
    rateRef.current = v; setRateState(v);
    try { saveTTSRate(v); } catch (_) { /* a speed that cannot be saved is still heard */ }
    if (playerRef.current) playerRef.current.again();
  }, []);

  return { supported, playing, paused, at, rate, play, stop, pause, resume, back, next, setRate };
}
