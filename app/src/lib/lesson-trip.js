// lesson-trip — the lesson player says why it stopped (DR-2443).
//
// Darrell 2026-12-27, 3:59 AM: why did the lesson stop in the background? Nobody could say, because the lesson player
// kept no record. The page reader has kept one since DR-0738 (reader-trip.js) and a feedback note already carries the
// last line of it (DR-0744). This writes the lesson player's readings into that same log, on the device, sent nowhere.
//
// It adds the one ending the page reader's log could not tell: the phone shutting the app down. Nothing runs at that
// moment, so each sentence is kept as it starts, and a reading found still open the next time was ended by the phone.
import { createTripLog, reasonText } from './reader-trip.js';

/** A sentence this long after the last one, with the app off the screen, means the phone had frozen the app. */
export const FROZEN_MS = 90 * 1000;

const clock = (ms) => new Date(ms).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit' });
const span = (ms) => (ms < 90000 ? `${Math.round(ms / 1000)} seconds` : `${Math.round(ms / 60000)} minutes`);
const place = (t) => (t.piece >= 0 && t.pieces > 0 ? ` at sentence ${Math.min(t.piece + 1, t.pieces)} of ${t.pieces}` : '');

/** One plain sentence for the lesson's own screen, or '' when there is nothing the listener needs told. Pure. */
export function stopLine(trip) {
  if (!trip) return '';
  const go = 'Press Play to go on from there.';
  const last = trip.lastAt || trip.endedAt || trip.startedAt;
  if (trip.end === 'closed') return `Last time, the app was closed while the lesson was reading, at ${clock(last)}${place(trip)}.`;
  if (trip.end === 'held') return `The lesson stopped at ${clock(trip.endedAt)}${place(trip)}: ${reasonText(trip.endDetail && trip.endDetail.reason)}. ${go}`;
  if (trip.end) return '';
  const e = [...(trip.events || [])].reverse().find((x) => x.kind === 'phone-paused' || x.kind === 'frozen');
  if (!e) return '';
  if (e.kind === 'frozen') return `The phone froze the app for ${span(e.ms)} while the lesson was reading${place(trip)}.`;
  return `The phone paused the lesson at ${clock(trip.startedAt + e.at)}${place(trip)}, as it does for a call or another sound. ${go}`;
}

/**
 * The record for one open lesson. `say(line)` puts one line on the lesson's screen, and '' takes it off. Every call is safe on a device that
 * cannot keep a log. Drive it with: opened, loaded(count), asked(what), state({status, segmentIndex}), event(kind, detail).
 */
export function createLessonTrip({
  title = '',
  say = () => {},
  log = createTripLog(),
  now = () => Date.now(),
  doc = typeof document !== 'undefined' ? document : null,
  win = typeof window !== 'undefined' ? window : null,
} = {}) {
  let whole = 0; // sentences in the whole lesson
  let part = 0; // sentences in what is loaded: a reading taken up midway loads the rest of the lesson only
  let status = 'idle';
  let voice = '';
  let asked = ''; // what the listener just did: 'pause' | 'stopped' | 'left'
  let lastAt = 0;
  let listening = false;
  let said = false;
  let away = null; // a reading that ended off the screen, told when the listener is back
  const hidden = () => !!doc && doc.visibilityState === 'hidden';

  const tell = (line) => {
    if (!line) return;
    said = true;
    say(line);
  };
  const seen = () => {
    if (hidden()) {
      if (log.open()) log.note('hidden');
      return;
    }
    if (away) {
      tell(stopLine(away));
      away = null;
      return;
    }
    if (!log.open()) return;
    const gap = now() - lastAt;
    if (status === 'playing' && gap >= FROZEN_MS) {
      log.note('frozen', { ms: gap });
      tell(stopLine(log.last()));
    } else if (status === 'paused' && log.last().phonePaused) tell(stopLine(log.last()));
    log.note('visible');
  };
  const gone = () => {
    if (log.open()) log.note('pagehide');
  };
  const listen = () => {
    if (listening || !doc) return;
    listening = true;
    doc.addEventListener('visibilitychange', seen);
    if (win) win.addEventListener('pagehide', gone);
  };
  const unlisten = () => {
    if (!listening) return;
    listening = false;
    doc.removeEventListener('visibilitychange', seen);
    if (win) win.removeEventListener('pagehide', gone);
  };
  const end = (why, detail = null) => {
    if (!log.open()) return null;
    return log.end(why, detail);
  };

  return {
    /** The lesson opened: a reading the phone cut off last time is closed in the log, and told once. */
    opened() {
      const t = log.closeCutOff('lesson');
      // Leaving the page tells the app it is going; the phone shutting it down does not.
      const at = (kind) => (t.events || []).map((e) => e.kind).lastIndexOf(kind);
      const left = t && at('pagehide') > at('visible') && at('pagehide') >= 0;
      if (t && !left) tell(stopLine(t));
    },
    loaded(count) {
      part = Number(count) || 0;
      whole = Math.max(whole, part);
    },
    voice(kind) {
      voice = kind;
      if (log.open()) log.note('voice', { kind });
    },
    asked(what) {
      asked = what;
      if (what !== 'pause' && status === 'idle') unlisten();
    },
    event(kind, detail = {}) {
      if (!log.open()) return;
      if (kind === 'held') {
        const t = end('held', { reason: detail.reason });
        if (hidden()) away = t;
      } else {
        log.note(kind, { ...detail, hidden: hidden() });
        if (kind === 'handoff') log.note('voice', { kind: 'device' });
      }
    },
    state({ status: s, segmentIndex }) {
      const before = status;
      status = s;
      if (s === 'playing') {
        asked = '';
        listen();
        if (said && !hidden()) {
          said = false;
          say('');
        }
        if (!log.open()) {
          log.start({ title, pieces: whole, who: 'lesson' });
          if (voice) log.note('voice', { kind: voice });
          if (hidden()) log.note('hidden');
        }
        log.phonePaused(false);
        lastAt = now();
        log.keep(whole - part + (Number(segmentIndex) || 0));
      } else if (s === 'paused') {
        if (before === 'playing' && asked !== 'pause' && log.open()) {
          log.phonePaused(true);
          log.note('phone-paused', { hidden: hidden() });
        }
        asked = '';
      } else {
        end(asked === 'stopped' || asked === 'left' ? asked : 'ended');
        if (asked) unlisten();
        asked = '';
      }
    },
  };
}
