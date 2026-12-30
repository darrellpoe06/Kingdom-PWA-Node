// =============================================================================
// TTSControl — the floating READ-ALOUD control (the HEAR half of see/hear a11y)
// =============================================================================
// "Read anywhere": this floating control is on every page, and it reads in the
// user's ONE chosen reading voice (lib/reading-voice via use-read-aloud). Pick a
// voice once (here, in the header, or in the Voice tab) and every page reads in
// it — no re-picking. Big, obvious controls for a non-technical, elderly reader:
// a play button, then a Pause/Stop pair, plain speed steps (incl. SLOWER), and the
// same global voice picker. Reads the visible page so anyone can conduct business
// without reading the screen (COMMUNITY-FIRST-MISSION).
//
// On a device without speech support the hook reports supported:false and this
// renders nothing — no crash (unbreakable). Status is announced for screen
// readers; every control is keyboard reachable; the panel is a high-contrast
// (WCAG AA) white card regardless of app theme.
import VoiceShelf from './VoiceShelf.jsx';
import { noteUse } from '../lib/usage-events.js';
import React, { useCallback, useEffect, useRef, useState, useSyncExternalStore } from 'react';
import { tripSummary } from '../lib/reader-trip.js';
import { newReaderId, registerReader, subscribeReaders, chosenReader } from '../lib/one-reader.js';
import { RATE_STEPS, segmentText } from '../lib/tts.js';
import { useReadAloud } from '../lib/use-read-aloud.js';
import LessonRemote, { lessonHolds, lessonStatusWord } from './LessonRemote.jsx'; // DR-1753: the panel drives the lesson's own player
import {
  buildFollowMap, wordRange, wordRangeIn, highlightSegment, highlightWord,
  clearReadingHighlights, followRange, rangeFor,
  segmentIndexAtDomPoint, alignSegmentSpans, segmentIndexAtFraction, startIndexForFraction,
  paragraphStarts, paragraphJumpTarget, paragraphBackTarget,
} from '../lib/read-follow.js';
import { readFromPoint } from '../lib/read-from-here.js';
import { getReadTarget, subscribeReadTarget, pendingRead, takeRead, subscribeRead, requestRead, isReadDoor } from '../lib/read-target.js';
import { useShowTheWord, toggleShowTheWord } from '../lib/show-the-word.js';
import { getPlace, getPlaceFor, recordPlace, sentenceKeyOf, findSentence, finishPlace, placeIsFinished } from '../lib/learn-resume.js';
import { IDLE as RETURN_IDLE, foldReturn, offersReturn, returnPlan, returnLabel } from '../lib/reader-return.js';
import { getBookmark, saveBookmark, offersResume, resumeLabel, paragraphOf, paragraphLabels } from '../lib/reader-bookmarks.js';
import { subscribeReadRequest } from '../lib/read-request.js'; import { revealAllForReading, settled, afterRender } from '../lib/read-reveal.js';
import UiIcon from './UiIcon.jsx'; import BrowserDarkNote from './BrowserDarkNote.jsx';
import { helpFor } from '../lib/help-content.js';
import { buildSurfaceDigest } from '../lib/surface-digest.js';
import { talkAboutSurface } from '../lib/talk-about.js';
import { useIdleReveal } from '../lib/use-idle-reveal.js';
import { motionBehavior } from '../lib/gentle-motion.js';
// THE BAR, NOT THE CORNER (DR-0716): when the app's bottom bar is mounted its
// reader slot takes this control's button, mini-bar and pill (a portal); a
// surface with no bar keeps the corner stack exactly as before.
import { createPortal } from 'react-dom';
import { useDockSlot, useScrolledDeep, DOCK_BTN, DOCK_BTN_ON, DOCK_LABEL, DOCK_ICON } from '../lib/chrome-dock.js';
import { useScreenAwake, NO_WAKE_LOCK_HINT } from '../lib/screen-awake.js';
import { mayTryLiteVoice } from '../lib/voice-service.js';
import { standInWords } from '../lib/my-voice.js';
import { openReadingSource, registerReadingOpener } from '../lib/reading-source.js';
import FloatingReader from './FloatingReader.jsx'; import { useCloudWordFollow } from '../lib/use-cloud-word-follow.js';
import { loadFloat, saveFloat, clampRect, avoidRects, defaultRect } from '../lib/float-geometry.js';
import { loadFollowPrefs, saveFollowPrefs } from '../lib/reader-follow-prefs.js';
import { useDeviceClass } from '../lib/use-device-class.js';
import { PITCH_STEPS, pitchStep } from '../lib/voice-shape.js';
// A POINTER FOR A REMOTE (DR-0802): an option, off by default, offered on a TV.
import RemotePointer from './RemotePointer.jsx';
import { loadPointerPref, savePointerPref } from '../lib/remote-pointer.js';
import { loadControllerPref, saveControllerPref, controllerLayout, flippedControllerPref, controllerToggleLabel, controllerToggleTitle, railWidth, railButtonIds, nextInCycle, railWord, markRails, enterFullScreen, exitFullScreen, leavesFullScreen, FULLSCREEN_ATTR, hearFullScreen } from '../lib/reader-controller.js';
import { deviceClipCache, rememberReadingKeys, recallReadingKeys, formatSaved, loadCapMb, saveCapMb, CAP_CHOICES_MB } from '../lib/clip-cache.js';
// THE ONE LESSON LANDING (lib/learn-open.js, DR-0642): opens a lesson at a
// saved sentence, scrolls it under the top bars and marks it. Read through a
// glob so this file does not fork it or break before it lands: while the
// module is absent the map is empty and "Show the text" says it cannot open
// the page from here, rather than pretending.
const LEARN_OPEN = Object.values(import.meta.glob('../lib/learn-open.js', { eager: true }))[0] || null;
// COMFORT CONTROLS IN THE READER (DR-0524). Darrell, reading L179 on his phone:
// "Can't change the text side nor etc on o cellphone reader fix it."
// WHAT WAS ACTUALLY WRONG, measured at 360px mid-lesson after a first reading
// of the code got it wrong. The first trace said the header scrolls away; it
// does not -- the header is position:sticky at top 0, so with the top bar OPEN
// five text-size controls stay on screen the whole way down a lesson. The real
// trap is the HIDEAWAY, which is the state his screenshot shows:
//
//     header OPEN       -> 5 text-size controls, all 5 on screen
//     header TUCKED AWAY -> ZERO text-size controls in the DOM, at Normal size
//
// The hideaway unmounts the comfort row, and TextSizeEscapeHatch rendered
// nothing at Normal on the reasoning that "at 1x there is no trap" -- true of
// getting OUT of big text, false of getting INTO it. Two fixes, both measured:
// the hatch now renders at every size while the header is tucked away, and this
// panel carries its own copy so the lesson reader is covered whatever the
// header is doing.
//
// This panel is the one reading-settings surface reachable from anywhere in a
// lesson, and it is where he went looking -- his second screenshot is it, open,
// with speed and voice in it and no text size.
import { useTextSize } from '../lib/text-size.js';
// A- / A+ beside the read-aloud button on every screen, so text size no
// longer needs the reader opened (DR-0724). Same store as the panel's row.
import { TextSizeQuick } from './TextSizeControl.jsx';
import { countWords, fractionOf, createPaceMeter, announceReaderProgress } from '../lib/reading-progress.js';
import { themesForScope, useThemePref, THEMES } from '../lib/theme-css.js';

// After the page comes back from dark, the engine's own foreground recovery
// (lib/tts.js _recoverForeground) gets this long to bring the audio back before
// the reader is offered ▶ Continue (DR-0439).
export const INTERRUPT_GRACE_MS = 1500;
// How long a reading must stay continuously live before the "screen went dark"
// offer is taken down. Shorter than this and an engine flicker on wake dismisses
// the offer (Darrell 2026-09-17: it "flashes and leaves pretty quickly").
export const RESUME_CONFIRM_MS = 1200;

// CONTROLS ARE NOT CONTENT — the reader must not read the buttons.
//
// Darrell 2026-08-13, listening on the Scripture tab: "The reader reads the
// Highlight Up Arrow... etc... I want the content."
//
// This is the page-read FALLBACK, used on any surface that has not registered a
// read target (lib/read-target.js). Scripture is one of those surfaces, so its
// reading was the whole of <main>.innerText — and innerText includes every
// control label. A listener heard "↑ HIDE OTHER TRANSLATIONS · ESV · NIV · NKJV
// · AMP · CLEAR HIGHLIGHT · GIVE · FEEDBACK · × HIDE" threaded through the Word.
// On a platform whose point is hearing Scripture, that is the reading itself
// being corrupted by furniture.
//
// So the fallback now strips the interactive layer: navigation, menus, tab
// strips, dialogs, form controls, and buttons. A surface that genuinely renders
// reading material inside a control can opt that node back in with
// `data-read-keep`, and anything can opt out with `data-read-skip` — but the
// DEFAULT is that chrome is silent, because the default was the bug.
//
// This is a fallback, not the destination: the real fix for a surface is to
// register its own reading, which also gets follow-along highlighting and
// hands-free continuation. Stripping here is what makes the fallback honest in
// the meantime.
const CHROME_SELECTOR = [
  '.tts-controls', '.feedback-modal', '[aria-hidden="true"]', '[data-read-skip]',
  'nav', 'button', 'select', 'input', 'textarea',
  '[role="menu"]', '[role="menubar"]', '[role="tablist"]', '[role="dialog"]',
  '[role="listbox"]', '[role="toolbar"]', '[role="navigation"]',
].join(', ');

// THE ONE ROOT BOTH HALVES OF THE READER USE.
//
// Darrell 2026-08-14: "this page just reads without a reader highlighting the
// words and following the word we currently read."
//
// That was this: the TEXT extractor fell back to `document.body` when a surface
// renders no <main>, but the FOLLOW MAP did not — it was built only when
// `querySelector('main')` returned an element, and was left null otherwise. So
// on every surface without a <main> (only six files in the app render one) the
// reader spoke the page perfectly and highlighted nothing, because there was no
// map to highlight from. Reading worked, following did not, and the two were
// reading off different roots.
//
// This is the same shape as SKIP_SELECTOR vs CHROME_SELECTOR earlier the same
// day: two places that must agree, kept in agreement by nobody. One function,
// called by both, is the fix — not a comment asking the next person to
// remember.
export function readingRoot(doc = (typeof document === 'undefined' ? null : document)) {
  if (!doc) return null;
  return doc.querySelector('main') || doc.body || null;
}

function readablePageText() {
  if (typeof document === 'undefined') return '';
  const main = readingRoot();
  if (!main) return '';
  const clone = main.cloneNode(true);
  clone.querySelectorAll(CHROME_SELECTOR).forEach((el) => {
    // An explicit opt-in wins, so a surface that really does render its reading
    // inside a control is not silently truncated by this rule.
    try { if (el.matches && el.matches('[data-read-keep]')) return; } catch (_) { /* fall through to remove */ }
    el.remove();
  });
  return (clone.innerText || '').trim().replace(/\s+/g, ' ').slice(0, 32000);
}

// WHAT HAPPENS WHEN YOU SWITCH APPS — said per voice, never one claim for all
// (Darrell 2026-09-24: "Why doesn't the player remain playing in the background
// when I switch between apps?!!? Fix it."). The panel used to promise "the
// reading carries on when you leave the app" whatever was speaking. That is
// true of a real audio clip and FALSE of the phone's own Web Speech voice,
// which Android stops when the app leaves the screen — and the phone's voice
// is exactly what spoke on the night the studio was offline.
export const BACKGROUND_LINES = {
  audio: 'This voice keeps playing when you switch apps — your phone’s own play/pause controls it.',
  device: 'This voice stops when you switch apps — the audio voice is offline.',
  idle: 'The audio voice keeps playing when you switch apps. If it is offline, the phone’s own voice reads instead, and that one stops when you switch apps.',
  // SAID BEFORE HE PRESSES PLAY (DR-0718; Darrell 2026-10-01: "it stops each
  // time on the downloaded version?!"). Which voice will read is known before
  // the press, so the panel says it then, not after the reading has stopped.
  saved: 'This lesson is saved on this phone. It plays as one recording and keeps playing when you switch apps or turn the screen off, with or without a connection.',
  phone: 'The voice picked is this phone’s own voice, and Android stops it when you switch apps. Pick the System voice to keep listening with the screen off.',
};
export function backgroundLine({ isReading, audioVoice, usesNasVoice = true, saved = false } = {}) {
  if (isReading && audioVoice === 'device') return BACKGROUND_LINES.device;
  if (isReading && audioVoice === 'audio') return saved ? BACKGROUND_LINES.saved : BACKGROUND_LINES.audio;
  if (!usesNasVoice) return BACKGROUND_LINES.phone;
  if (saved) return BACKGROUND_LINES.saved;
  return BACKGROUND_LINES.idle;
}

// ONE READER ON THE SCREEN (DR-0718; lib/one-reader.js). Two mounted readers
// drew two panels in the same corner, stacked: the "sections drawn two and
// three times" in Darrell's screenshot. Every reader registers; only the
// chosen one renders. The app-level reader (handed the view) outranks one a
// surface mounts for itself.
// Running word counts for a reading's sentences, cached on its follow map:
// prefix[i] is the words of sentences 0..i-1, prefix[n] the whole reading.
function wordPrefixOf(f) {
  if (f.wordPrefix && f.wordPrefix.length === f.follow.segments.length + 1) return f.wordPrefix;
  const out = [0];
  for (const sg of f.follow.segments) out.push(out[out.length - 1] + countWords(sg ? sg.text : ''));
  f.wordPrefix = out;
  return out;
}

export default function TTSControl(props) {
  const [id] = useState(newReaderId);
  const priority = props && (props.view !== undefined || typeof props.onOpenLearn === 'function') ? 1 : 0;
  const chosen = useSyncExternalStore(subscribeReaders, chosenReader, chosenReader);
  useEffect(() => registerReader(id, priority), [id, priority]);
  if (chosen !== null && chosen !== id) return null;
  return <ReaderInstance {...props} />;
}

function ReaderInstance({ isOwner = false, view, churchView, booksView, onOpenLearn = null }) {
  const [isOpen, setIsOpen] = useState(false);
  // Same switch as the in-lesson bar: one module store, never two states.
  const showWord = useShowTheWord();
  // WHILE READING, THE PANEL GETS OUT OF THE WAY (Darrell 2026-08-03: "the
  // read along blocks the readers page with the data being read"): once
  // reading starts, the full card collapses to a slim pill (pause/stop/
  // expand) so the page — and its moving highlight — stays visible. Expanding
  // re-opens the full card; stopping restores it.
  const [minimized, setMinimized] = useState(false);
  // Both are module-published (text-size.js / theme-css.js), so these pickers
  // and the header's are the SAME switch and can never disagree -- the same
  // reason show-the-word.js is reused below rather than re-implemented.
  const [textSize, setTextSizeKey, textSizeSteps] = useTextSize();
  const [theme, setTheme] = useThemePref('cream');
  // "Talk about this" state: thinking, and the source of the last explanation
  // (live NAS A.I. vs on-device authored) so the user knows which they heard.
  const [talking, setTalking] = useState(false);
  const [talkSource, setTalkSource] = useState('');
  const {
    supported, isReading, isPaused, rate, read, pause, resume, stop, setRate, claimAudio,
    // THE SOUND SHAPED ONTO THIS VOICE (DR-0801): pitch is kept per voice.
    pitch, setPitch, stepPitch,
    catalog, voiceId, setVoiceId, currentItem,
    segmentIndex: enginePiece, setBoundaryHandler, deviceRead, cloudProgress, cloudPiece, cloudWithin,
    // How many pieces of this reading come before the text now playing
    // (DR-1254; optional in mocks): a hand-off's pieces count from 0 again.
    pieceOffset = 0,
    // `notice` WAS NOT TAKEN HERE until 2026-09-20, and that single omission
    // broke the engine's own guarantee at its very last hop. tts.js runs a
    // start watchdog whose comment reads "Truly silent after a retry — report
    // it. Never a dead, silent button," and use-read-aloud turns that into
    // 'Audio didn't start…'. The message was computed on every failure and
    // then thrown away, because this component — the one behind the READ
    // ALOUD button — never destructured it. Darrell hit it on a Fire TV:
    // pressed read, heard nothing, was told nothing.
    notice,
    // 'audio' | 'device' | '' — only an audio voice survives switching apps.
    // Kept on the device (DR-0659; optional in mocks).
    offline, saveForListening, usesNasVoice, liteVoice,
    audioVoice,
    // The last reading's trip (DR-0738; optional in mocks).
    lastTrip,
    // The OS skip buttons get the bar's paragraph step (optional in mocks).
    setSkipHandlers,
    // Where the device voice stopped on a fault (DR-1251; optional in mocks).
    engineHeldAt,
    setNotice,
    noticeAction,
    standInWhy,
    myVoice,
  } = useReadAloud({ isOwner });
  // The speed the words are being read at, for the pace meter (a ref, so the
  // sentence callback keeps its empty dependency list honest).
  const rateRef = useRef(rate);
  rateRef.current = rate;
  const paceRef = useRef(null);
  if (!paceRef.current) paceRef.current = createPaceMeter();
  const engineHeldRef = useRef(null);
  engineHeldRef.current = engineHeldAt != null ? engineHeldAt : null;
  const pieceOffsetRef = useRef(0);
  pieceOffsetRef.current = Math.max(0, Number(pieceOffset) || 0);
  // A JUMP IN FLIGHT IS A READING IN FLIGHT (2026-10-07; Darrell: "can't be
  // pushed again before it reads the exact same paragraph"). Between a step
  // and the voice's first word — seconds, on the NAS voice — isReading is
  // false, and every reading-only surface (the bar, the pill, the step
  // buttons) used to fold away and come back only once the new paragraph was
  // already being read. This state keeps them on screen for that window.
  // State, not the ref, so the render sees it; cleared when the voice speaks,
  // by Stop, or by a 20 s backstop so a read that never starts cannot leave
  // the bar claiming a reading forever (DR-0076: the surface says what is).
  const [jumpLive, setJumpLive] = useState(false);
  useEffect(() => { if (isReading) setJumpLive(false); }, [isReading]);
  useEffect(() => {
    if (!jumpLive) return undefined;
    const t = setTimeout(() => setJumpLive(false), 20000);
    return () => clearTimeout(t);
  }, [jumpLive]);
  const live = isReading || jumpLive;

  // THE SCREEN STAYS ON WHILE IT READS (DR-0439; Darrell 2026-09-16: his phone
  // goes black at 10 minutes and cuts the lesson). One shared wake-lock holder
  // named for the reader; the lesson space holds its own while a lesson is
  // open (ChurchLearn). Per-device switch in the panel below.
  const awake = useScreenAwake(isReading, 'read-aloud');
  // WENT DARK MID-READING → ▶ CONTINUE (Darrell: "a prompt to users... so it
  // doesn't cut out their lesson and they can push play and it will continue").
  // If the page hid while a reading was live and, on return, the engine's own
  // recovery did not bring it back within the grace period, offer the way on —
  // from the held sentence, never the top. A reader's own pause is never nagged
  // (paused still counts as reading, so nothing was lost).
  const [interrupted, setInterrupted] = useState(false);
  const readingRef = useRef(false);
  readingRef.current = isReading;
  // LIKE A RADIO (Darrell 2026-09-24: "the player should be able to play no
  // matter what's going on... It is like a radio in the background... Stop
  // trying to constrain it."). Which voice is speaking decides what the dark
  // screen does: a real audio clip plays on through it, the phone's own
  // speech engine is stopped by the OS. So on the way into the dark the
  // phone's voice hands over to the audio voice when there is one, and on the
  // way back a reading that died is picked up again without being asked.
  const deviceVoiceRef = useRef(false);
  deviceVoiceRef.current = isReading && !isPaused && (audioVoice === 'device' || (audioVoice !== 'audio' && deviceRead));
  const pausedRef = useRef(false);
  pausedRef.current = isPaused;
  const handOverRef = useRef(null);   // phone voice -> audio voice, same sentence
  const pickUpRef = useRef(null);     // a reading that died in the dark, continued
  const hidWhileReadingRef = useRef(false);

  // A NOTICE IS NOT A POPUP (Darrell 2026-09-23, a lesson page with the
  // studio's HTTP 404 floating over it: "Popup's?!!!"). The 2026-09-22 answer
  // was a twelve-second timer that took the floating box down; that treated
  // the symptom -- the box still appeared over the Word, and a message that
  // vanishes while you are reading it is its own kind of unintuitive. The
  // notice now lives INSIDE the reader's own chrome: a line in the open panel,
  // a small mark on the pill and on the speaker button when the panel is
  // closed. Nothing new is painted over the page, so nothing needs a timer;
  // the person dismisses it, or the next read replaces it (use-read-aloud.js).
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    let timer = null;
    const onVis = () => {
      if (document.visibilityState === 'hidden') {
        hidWhileReadingRef.current = readingRef.current;
        // The phone's own voice is about to be stopped by the OS: hand the
        // same sentence to the audio voice, which a phone keeps playing.
        if (deviceVoiceRef.current && mayTryLiteVoice() && handOverRef.current) {
          try { handOverRef.current(); } catch (_) { /* the backstop below still runs */ }
        }
        return;
      }
      if (!hidWhileReadingRef.current) return;
      hidWhileReadingRef.current = false;
      if (timer) clearTimeout(timer);
      timer = setTimeout(() => {
        if (readingRef.current) return;
        // Picked up again without being asked (never a deliberate pause —
        // paused still counts as reading). The offer shows too, and clears
        // itself once the reading has stayed live.
        if (pickUpRef.current) { try { pickUpRef.current(); } catch (_) { /* offer below */ } }
        setInterrupted(true);
      }, INTERRUPT_GRACE_MS);
    };
    document.addEventListener('visibilitychange', onVis);
    return () => { document.removeEventListener('visibilitychange', onVis); if (timer) clearTimeout(timer); };
  }, []);
  // WHY THIS IS NOT `if (isReading) setInterrupted(false)` (Darrell 2026-09-17:
  // "the continue button flashes and leaves pretty quickly"). That one-line
  // effect cleared the offer on the FIRST tick of isReading - and on waking a
  // dark screen the speech engine frequently performs its own brief recovery,
  // flickers alive, and then dies again. So the notice appeared and vanished
  // within a frame or two, leaving the reader with no reading AND no way back
  // to the sentence they lost. The offer was being dismissed by the very
  // failure it exists to recover from.
  //
  // It now clears only once reading has been continuously live for
  // RESUME_CONFIRM_MS - long enough that a flicker cannot claim success - and
  // any drop inside that window cancels the clear and leaves the offer
  // standing. Once shown, nothing auto-hides it: only the reader pressing
  // Continue or the dismiss X takes it away. An offer to restore a lost place
  // must not evaporate on its own, because the reader may be looking at the
  // screen rather than at it.
  useEffect(() => {
    if (!isReading) return undefined;
    const t = setTimeout(() => { if (readingRef.current) setInterrupted(false); }, RESUME_CONFIRM_MS);
    return () => clearTimeout(t);
  }, [isReading]);

  // FOLLOW-ALONG (DR-0264, Darrell 2026-08-03: readers "could be 6 or 60 years
  // old... highlighted as it reads so users can see their place and the screen
  // should move with the location of the words"). When Play starts from the
  // visible page, the SAME normalized text handed to the engine is mapped to
  // live DOM ranges (read-follow.js — alignment by construction). The engine's
  // segmentIndex then drives a sentence highlight + centered auto-scroll, and
  // word boundaries (where the device fires them) drive the word highlight.
  // followRef holds { ranges (Range|null per SPOKEN segment), lens (spoken
  // segment char lengths — cloud fraction mapping), follow + base (word-level
  // mapping where the mode supports it), wordable }.
  const followRef = useRef(null);
  const lastCloudIdxRef = useRef(-1);
  // HOW FAR INTO *THIS* RUN THE VOICE HAS REACHED (DR-0764).
  //
  // The absolute place is `base + local`, and `local` used to be read live from
  // whichever of two counters the CURRENT mode pointed at —
  // `deviceRead ? segmentIndex : lastCloudIdxRef.current`. Neither belongs to
  // the run whose `base` it is added to: a jump sets a new `base` at once,
  // while the piece/segment counter still holds the position of the run that
  // just ended, and `deviceRead` itself flips (it is `!cloudPlaying`) for the
  // seconds the NAS voice takes to answer. So the jump AFTER a jump was
  // computed from base-of-the-new-run + position-in-the-old-one. Measured in
  // jsdom: reading at sentence 3 of a four-paragraph lesson, Forward landed
  // correctly on paragraph 3, and Back then went FORWARD to paragraph 4.
  //
  // One counter, owned by the run: set by whichever follow effect is driving,
  // and put back to 0 by beginRun() the moment a new base is set. It is NOT
  // cleared when the voice stops — a stop is where Continue picks the place up.
  const runLocalRef = useRef(0);
  /** Start a run from a known base: the follow state and its local position move together. */
  const beginRun = (next) => {
    followRef.current = next;
    runLocalRef.current = 0;
    lastCloudIdxRef.current = -1;
    return next;
  };
  // FOLLOWING SURVIVES THE PAGE RE-RENDERING UNDER IT (DR-1327).
  //
  // Darrell 2026-11-05, from his phone, mid-lesson: "After finding the reader
  // the voice is overreacting... won't follow because of something... it shows
  // this after it finds the text and can't keep going because of this!!!!!!"
  // The screenshot: a paced CHILD-pace lesson at STEP 45 OF 52, the words
  // plainly on the screen, and the reader's button saying TEXT — the reader's
  // own word for "those words are on another page".
  //
  // WHAT WAS ACTUALLY WRONG. The follow map is built ONCE per run and its
  // ranges are live DOM Ranges. A paced step view re-renders as the reading
  // advances (each step revealed is a React update), React replaces the text
  // nodes, and every stored Range detaches onto a surviving ancestor and reads
  // `collapsed`. There was no code anywhere in this file or read-follow.js that
  // ever rebuilt a range — measured: the only two `isConnected` reads were the
  // two that GAVE UP. So following died silently, the button relabelled itself
  // from "Following" to "TEXT", and the words sat there on screen.
  //
  // A detached range is not a reason to stop; it is a reason to look again. The
  // map is rebuilt from the LIVE DOM — from the SAME container this run was
  // mapped from, never the whole page (re-mapping `readingRoot()` is what put
  // the highlight on another lesson card's identical sentence, DR-0722) — and
  // the sentence being spoken is found in it BY ITS OWN TEXT. `findSentence`
  // already answers exactly this question for a resumed lesson, and its
  // `moved` verdict IS this case: the sentence is still here, at a different
  // index, because the step list grew. Same primitive, same policy as
  // savedStartIndex; nothing new invented.
  /** A range still over real, attached words — the one test both halves share. */
  const rangeAlive = (r) => !!(r && !r.collapsed && r.startContainer && r.startContainer.isConnected);
  /** The container this run's map came from, re-resolved if React replaced it. */
  const followRootNow = () => {
    const f = followRef.current;
    if (!f) return null;
    // By id first: a lesson element keeps its id across a re-render even when
    // the node itself is replaced.
    if (f.rootId && typeof document !== 'undefined') {
      const byId = document.getElementById(f.rootId);
      if (byId) return byId;
    }
    // Still attached is still the right root. A root that is GONE is honestly
    // gone — we do not fall back to the page, because a sentence found on a
    // different surface is a wrong answer, not a recovery.
    return f.root && f.root.isConnected ? f.root : null;
  };
  /** The words the voice is on right now, as text — the fingerprint to re-find. */
  const spokenSentenceNow = () => {
    const f = followRef.current;
    if (!f || !f.follow) return '';
    const local = Math.max(0, runLocalRef.current);
    if (f.spans) {
      const sp = f.spans[local];
      if (sp && f.follow.text) return f.follow.text.slice(sp.start, sp.end);
      return (f.spoken && f.spoken[local]) || '';
    }
    const seg = f.follow.segments ? f.follow.segments[(f.base || 0) + local] : null;
    return (seg && seg.text) || '';
  };
  /**
   * Rebuild this run's follow map from the live DOM and re-find the sentence
   * being spoken. Returns its fresh Range, or null when the words genuinely are
   * not on this page any more — which is the one case the TEXT button is for.
   */
  const reanchorFollow = () => {
    const f = followRef.current;
    if (!f || !f.follow) return null;
    const root = followRootNow();
    if (!root) return null;
    const local = Math.max(0, runLocalRef.current);
    let follow = null;
    try { follow = buildFollowMap(root); } catch (_) { return null; }
    if (!follow || !follow.segments || !follow.segments.length) return null;
    const keep = { root, rootId: root.id || f.rootId || '', paraStarts: null };
    // A run that speaks its OWN registered text (DR-0722) is re-found the way
    // it was found the first time: the alignment walk. Its spans ARE its
    // ranges, so one walk restores both, and `base` stays 0 by construction.
    if (f.spans && Array.isArray(f.spoken) && f.spoken.length) {
      const spans = alignSegmentSpans(follow, f.spoken);
      const here = spans[local] ? rangeFor(follow, spans[local].start, spans[local].end) : null;
      if (!rangeAlive(here)) return null;
      followRef.current = {
        ...f, ...keep, follow, base: 0,
        ranges: spans.map((s) => (s ? rangeFor(follow, s.start, s.end) : null)),
        spans,
        wordable: spans.some(Boolean),
      };
      return here;
    }
    // The common case: the spoken text IS the mapped text, so the sentence is
    // found by its own fingerprint.
    const want = spokenSentenceNow();
    if (!want) return null;
    const hit = findSentence(follow.segments.map((g) => (g && g.text) || ''), {
      sentence: (f.base || 0) + local, sentenceKey: sentenceKeyOf(want),
    });
    if (hit.how !== 'exact' && hit.how !== 'moved' && hit.how !== 'index-only') return null;
    // THE BASE HAS TO MOVE, NOT THE LOCAL POSITION. `local` belongs to the
    // ENGINE — the sentence effects set it from the piece playing — so the
    // ranges array must stay indexed by it. Re-seat `base` instead, so
    // `base + local` is still the true global sentence and the bookmark
    // placeLessonIfMine writes stays the sentence actually being heard.
    const base = hit.index - local;
    if (follow.segments.length - base <= 0) return null;
    const ranges = []; const lens = [];
    for (let i = 0; i < follow.segments.length - base; i += 1) {
      const s = base + i >= 0 ? follow.segments[base + i] : null;
      ranges.push(s ? rangeFor(follow, s.start, s.end) : null);
      lens.push(s ? s.text.length : 0);
    }
    if (!rangeAlive(ranges[local])) return null;
    followRef.current = { ...f, ...keep, follow, base, ranges, lens };
    return ranges[local];
  };
  // FOLLOW ALONG, BUT NEVER YANK (DR-0633; Darrell: "need to be able to go
  // back to the reading page to see the text when I want"). The highlight
  // always follows the voice; the SCROLL follows only until the listener
  // scrolls on their own. Then a "Back to the voice" chip offers the way back
  // instead of pulling the page out from under them.
  const awayRef = useRef(false);
  const [userAway, setUserAway] = useState(false);
  // THE LISTENER'S OWN FOLLOW CHOICES (DR-0659): follow the voice or not,
  // light the sentence or not, and where on the screen it lands. Kept on this
  // device; read through a ref inside the per-sentence effects so a change
  // takes hold on the very next sentence without re-running them.
  const [followPrefs, setFollowPrefs] = useState(() => loadFollowPrefs());
  // THE CONTROLS ON THE SIDES OF A TV (2026-10-07, DR-0785; Darrell on the
  // Firestick: "it doesn't show all control options... maybe we need to pull
  // out the controller for TV?" then "put the other reader options on the
  // sides in the black space... so all options are always there... unless we
  // go to full screen"). A Firestick's pointer scrolls only the page, never a
  // 260px box, so on a TV the same panel is split across the two margins
  // beside the Word's column: play on the left rail, how-it-sounds-and-looks
  // on the right — always there, no opening, no scroll. 'auto' follows the
  // measured device class; one tap in the header flips it and the choice is
  // kept on this device. Full screen takes the rails, dock and header away
  // (index.css reads the html attribute) until Back, Esc or the corner mark.
  // lib/reader-controller.js.
  const deviceClass = useDeviceClass();
  const [controllerPref, setControllerPref] = useState(() => loadControllerPref());
  const controller = controllerLayout({ pref: controllerPref, deviceClass, width: typeof window !== 'undefined' ? window.innerWidth : 0 });
  const flipController = useCallback(() => {
    setControllerPref(saveControllerPref(flippedControllerPref(controller)));
  }, [controller]);
  const [pointerOn, setPointerOn] = useState(() => loadPointerPref());
  const flipPointer = useCallback(() => { noteUse('reader.pointer'); setPointerOn((p) => savePointerPref(!p)); }, []);
  const [fullScreen, setFullScreen] = useState(false); useEffect(() => hearFullScreen(setFullScreen), []); // DR-2519
  const goFullScreen = useCallback(() => { setFullScreen(true); enterFullScreen(typeof document !== 'undefined' ? document : null); }, []);
  const leaveFullScreen = useCallback(() => { setFullScreen(false); exitFullScreen(typeof document !== 'undefined' ? document : null); }, []);
  useEffect(() => {
    if (typeof document === 'undefined') return undefined;
    if (!fullScreen) { try { document.documentElement.removeAttribute(FULLSCREEN_ATTR); } catch { /* ignore */ } return undefined; }
    try { document.documentElement.setAttribute(FULLSCREEN_ATTR, 'true'); } catch { /* ignore */ }
    // The browser's own exit (Back on the remote, Esc) is honoured as ours.
    const onChange = () => { if (!document.fullscreenElement && !document.webkitFullscreenElement) setFullScreen(false); };
    const onKey = (e) => { if (e && leavesFullScreen(e.key)) setFullScreen(false); };
    document.addEventListener('fullscreenchange', onChange);
    document.addEventListener('webkitfullscreenchange', onChange);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('fullscreenchange', onChange);
      document.removeEventListener('webkitfullscreenchange', onChange);
      document.removeEventListener('keydown', onKey);
      try { document.documentElement.removeAttribute(FULLSCREEN_ATTR); } catch { /* ignore */ }
    };
  }, [fullScreen]);
  const prefsRef = useRef(followPrefs);
  const setFollowPref = (key, value) => {
    const next = saveFollowPrefs({ ...prefsRef.current, [key]: value });
    prefsRef.current = next;
    setFollowPrefs(next);
    return next;
  };
  const lightSentence = (r) => highlightSegment(prefsRef.current.highlight === 'off' ? null : r);
  // AFTER BACK / NEXT THE SCREEN STAYS STILL (DR-0790). A manual jump puts
  // the follow into 'reveal': the page moves only when the sentence is
  // hidden or off the fold, and by the least that shows it; the first move
  // that was genuinely needed hands the chosen place back.
  const settleRef = useRef(false);
  const jumpingRef = useRef(false); // a jump in flight (declared here: the effect below reads it)
  const scrollToVoice = (r) => {
    if (!prefsRef.current.follow || awayRef.current) return;
    const mode = settleRef.current ? 'reveal' : 'place';
    const moved = followRange(r, { place: prefsRef.current.place, mode });
    if (settleRef.current && moved) settleRef.current = false;
  };
  // FOLLOWING PICKS ITSELF BACK UP (DR-1327). No dependency array on purpose:
  // this runs after EVERY commit, which is exactly when a re-render can have
  // detached the ranges — including a re-render the reader did not cause (a
  // paced step revealing itself as the voice reaches it). While nothing is
  // detached it is one cheap property read and returns; when something is, the
  // map is rebuilt, the sentence is lit and followed again, and the state bump
  // relabels the button from "Text" back to "Following" without a tap. A
  // failed re-anchor changes no state, so there is no loop either way.
  const [, markReanchored] = useState(0);
  // Through a ref, the pattern this file already uses to keep a sentence
  // callback's dependency list honest.
  const reanchorRef = useRef(null);
  reanchorRef.current = reanchorFollow;
  // eslint-disable-next-line react-hooks/exhaustive-deps -- runs every commit BY DESIGN (see above); the bump is reached only while a range is detached, and the re-anchor it follows makes that false, so the chain is exactly one render long.
  useEffect(() => {
    if (!isReading) return;
    const f = followRef.current;
    if (!f || !f.ranges) return;
    const local = Math.max(0, runLocalRef.current);
    if (rangeAlive(f.ranges[local])) return;
    const r = reanchorRef.current();
    if (!r) return;
    lightSentence(r);
    scrollToVoice(r);
    markReanchored((n) => n + 1);
  });
  useEffect(() => {
    if (!isReading) { awayRef.current = false; setUserAway(false); if (!jumpingRef.current) settleRef.current = false; return undefined; }
    if (typeof window === 'undefined') return undefined;
    const away = (e) => {
      if (e && e.type === 'keydown' && !['PageDown', 'PageUp', 'ArrowDown', 'ArrowUp', 'Home', 'End', ' '].includes(e.key)) return;
      if (e && e.target && e.target.closest && e.target.closest('.tts-controls')) return;
      if (!awayRef.current) { awayRef.current = true; setUserAway(true); }
    };
    window.addEventListener('wheel', away, { passive: true });
    window.addEventListener('touchmove', away, { passive: true });
    window.addEventListener('keydown', away);
    return () => {
      window.removeEventListener('wheel', away);
      window.removeEventListener('touchmove', away);
      window.removeEventListener('keydown', away);
    };
  }, [isReading]);
  // A LEVEL SWITCH MID-READ KEEPS THE PLACE (DR-0426). When the listener picks
  // a level from this panel while a lesson is being read, the lesson
  // re-registers its target with the new level's words; this remembers how
  // far through the OLD words the reader was, so the new read can begin at
  // the same fraction (half-way stays half-way — DR-0418's law, per sentence).
  const relevelRef = useRef(null);
  // DECLARED ABOVE THE EFFECT THAT LISTS IT. A dependency array is evaluated
  // DURING RENDER, so this const sitting below the effect put it in the
  // temporal dead zone and every mount of the reader threw
  // "Cannot access 'rememberSentence' before initialization" -- 67 render
  // failures across 12 files, on a change whose own unit tests were green.
  // STABLE BY CONSTRUCTION: this runs inside the per-sentence effect, so a new
  // identity every render would re-fire that effect on every render instead of
  // only when the sentence changes. It closes over nothing from this render --
  // the guard is re-read from the registry each call -- so the empty dep list
  // is honest rather than a lint silencer.
  const versionNotedRef = useRef('');
  const rememberSentence = useCallback((absIndex, text) => {
    if (!text) return;
    // THE PLACE NEVER WALKS BACKWARDS ON ITS OWN (DR-1254). Within one run
    // the sentences only move forward; a write far behind the furthest one
    // reached is a run that lost its count (a hand-off, a restarted engine),
    // never the listener, and it is refused. A new run (beginRun — Start, a
    // paragraph pick, Back, a tap) is a new object, so its own count starts
    // clean and a deliberate return is honoured.
    const run = followRef.current;
    if (run) {
      const high = typeof run.highWater === 'number' ? run.highWater : -1;
      if (absIndex < high - 2) return;
      run.highWater = Math.max(high, absIndex);
    }
    // THE BOOKMARK FOR THIS READING (Darrell 2026-09-24: "start where I left
    // off"). Written for the reading the follow map was built from — never for
    // a tap-started or whole-page read that happens to run while a lesson is
    // registered — so each lesson, chapter or page keeps its own place.
    try {
      const f = followRef.current;
      const t = getReadTarget();
      if (f && f.owner && t && t.owner === f.owner && f.follow && f.follow.segments) {
        if (!f.paraStarts) f.paraStarts = paragraphStarts(f.follow);
        const total = f.follow.segments.length;
        saveBookmark(f.owner, {
          sentence: absIndex,
          key: sentenceKeyOf(text),
          para: paragraphOf(f.paraStarts, absIndex),
          paras: f.paraStarts.length,
          done: total > 0 && absIndex >= total - 1,
        });
      }
    } catch { /* a bookmark that cannot be written never breaks a read */ }
    try {
      const t = getReadTarget();
      const place = getPlace();
      if (!t || !t.owner || !place || !place.lessonId || t.owner !== place.lessonId) return;
      // WHICH VERSION IS BEING READ (DR-1255): the target names the words it
      // serves; noted on the place once per reading (and again when the
      // level is switched mid-read), so the finish below counts the version.
      if (t.version && versionNotedRef.current !== `${t.owner}:${t.version}`) {
        versionNotedRef.current = `${t.owner}:${t.version}`;
        recordPlace({ version: t.version });
      }
      // HEARD, IN WORDS (Darrell 2026-10-29: "timed perfectly with the words
      // in each lesson no matter the speed"). The sentences BEFORE this one
      // have been spoken; their words over the reading's words is how much
      // has been heard, the same at 0.75x as at 2x. Kept as the place's
      // `heard` witness (it only rises), and announced with a pace measured
      // from this reading at this speed, so the lesson can say how long is
      // left without guessing (lib/reading-progress.js).
      const fw = followRef.current;
      const prefix = fw && fw.follow && fw.follow.segments ? wordPrefixOf(fw) : null;
      const wordsTotal = prefix ? prefix[prefix.length - 1] : 0;
      const wordsHeard = prefix ? prefix[Math.max(0, Math.min(prefix.length - 1, absIndex))] : 0;
      const heard = fractionOf(wordsHeard, wordsTotal);
      recordPlace({ sentence: absIndex, sentenceKey: sentenceKeyOf(text) });
      // Its own write, so the sentence write above stays exactly what it was:
      // a patch carrying only `heard` is not a move (learn-resume.js).
      recordPlace({ heard });
      const wpm = paceRef.current.mark(wordsHeard, Date.now(), rateRef.current);
      announceReaderProgress({ lessonId: t.owner, wordsHeard, wordsTotal, rate: rateRef.current, wpm });
      // IF IT IS OVER, IT IS OVER (Darrell 2026-09-16, from his phone at part
      // 7/7: "can't re-listen to the lesson after the lesson is over because
      // it's allowing the lesson to keep starting at the end because it thinks
      // it's finished because it's starting where it left off at").
      //
      // The line above is the whole trap: every sentence is remembered, the
      // LAST one included, so a lesson heard to its end saved its end. The
      // next press resolved that sentence, spoke it, and stopped.
      //
      // The final sentence is the one moment that means HEARD TO THE END, and
      // it needs no guess about whether the engine finished or the listener
      // pressed Stop on the closing words — either way they heard it all, and
      // either way the next start belongs at the top. Read from the follow map
      // through the ref, so this keeps its empty dependency list honest.
      const st = followRef.current;
      const total = st && st.follow && st.follow.segments ? st.follow.segments.length : 0;
      if (total > 0 && absIndex >= total - 1) finishPlace();
      // The last sentence is heard to the end: every word of the reading.
      if (total > 0 && absIndex >= total - 1) {
        recordPlace({ heard: 1 });
        announceReaderProgress({ lessonId: t.owner, wordsHeard: wordsTotal, wordsTotal, rate: rateRef.current, wpm: null, done: true });
      }
    } catch { /* a place that cannot be written never breaks a read */ }
  }, []);

  useEffect(() => {
    if (!isReading || !deviceRead || !followRef.current) {
      if (!isReading) { clearReadingHighlights(); highlightWord(null); lastCloudIdxRef.current = -1; }
      return;
    }
    // A hand-off's engine counts its pieces from 0 again; the pieces before
    // it are added (DR-1254), so the sentence lit and kept is the one heard.
    const segmentIndex = pieceOffsetRef.current + Math.max(0, enginePiece);
    runLocalRef.current = segmentIndex;
    let r = followRef.current.ranges[segmentIndex] || null;
    // THE LIVE HIGHLIGHT LOOKS AGAIN (DR-1327). A paced view re-renders while
    // the voice is reading it, which detaches every stored range. Re-anchor
    // from the live DOM rather than light words that are no longer there.
    if (!rangeAlive(r)) r = reanchorRef.current() || r;
    lightSentence(r);
    highlightWord(null); // a new sentence clears the previous word
    scrollToVoice(r);
    // The sentence just reached IS the place. `base` is the offset this run
    // started at, so the stored index is absolute within the lesson.
    const st = followRef.current;
    const seg = st.follow && st.follow.segments ? st.follow.segments[st.base + segmentIndex] : null;
    if (seg && seg.text) rememberSentence(st.base + segmentIndex, seg.text);
  }, [enginePiece, pieceOffset, isReading, deviceRead, rememberSentence]);
  // CLOUD (cloned-voice) sentence-follow (DR-0265): the clip has no word
  // timings, but playback fraction → character position → sentence works at
  // sentence granularity. Only re-highlights when the sentence changes.
  useEffect(() => {
    if (!isReading || deviceRead || !followRef.current) return;
    // The NAS voice plays one piece per segment, so the piece playing IS the
    // sentence to light (DR-0653). The clip fraction stays for the studio's
    // single long clip, where there is nothing better to go on.
    const piece = typeof cloudPiece === 'number' && cloudPiece >= 0
      ? cloudPiece
      : segmentIndexAtFraction(followRef.current.lens, cloudProgress);
    if (piece < 0) return;
    // A resumed or handed-off rest counts its pieces from 0 again; the pieces
    // before it are added (DR-1254).
    const idx = pieceOffsetRef.current + piece;
    if (idx === lastCloudIdxRef.current) return;
    lastCloudIdxRef.current = idx;
    runLocalRef.current = idx;
    let r = followRef.current.ranges[idx] || null;
    if (!rangeAlive(r)) r = reanchorRef.current() || r; // the page may have re-rendered (DR-1327)
    lightSentence(r);
    scrollToVoice(r);
    // THE CLOUD VOICE KEEPS THE PLACE TOO (Darrell 2026-09-14: "Lessons keep
    // being interrupted and I'm loosing my exact location"). The sentence write
    // shipped only in the DEVICE-voice effect above, so listening in the
    // sovereign/cloned voice -- which is what the voice picker defaults people
    // into -- recorded nothing at all. Same absolute index convention as the
    // device path: base + local.
    const st = followRef.current;
    const seg = st.follow && st.follow.segments ? st.follow.segments[st.base + idx] : null;
    if (seg && seg.text) rememberSentence(st.base + idx, seg.text);
  }, [cloudProgress, cloudPiece, pieceOffset, isReading, deviceRead, rememberSentence]);
  useCloudWordFollow({ cloudWithin, isReading, deviceRead, followRef, pieceOffsetRef, prefsRef }); // DR-2027: the house voice lights each word
  useEffect(() => { if (!isReading && !jumpLive) setMinimized(false); }, [isReading, jumpLive]); // reading over → the full card comes back next open
  // PLAY MEANS READ IT. A Play press records a want (read-target.js) and this
  // starts that lesson's reading the moment its target registers -- which is
  // usually a frame or two later, because pressing Play also opens the lesson
  // whose component does the registering. Both the want arriving and the target
  // arriving are watched, since either can be second.
  useEffect(() => {
    const tryStart = () => {
      const t = getReadTarget();
      const w = pendingRead();
      if (!t || !w || t.owner !== w.owner) return;
      if (isReadDoor(t)) return; // wait for the full lesson, never re-open a door (DR-0702)
      const opts = w.opts || {};
      if (!takeRead(t.owner)) return;
      if (readTargetRef.current) readTargetRef.current(t, opts);
    };
    tryStart();
    const offWant = subscribeRead(tryStart);
    const offTarget = subscribeReadTarget(tryStart);
    return () => { offWant(); offTarget(); };
  }, []);

  useEffect(() => {
    if (!setBoundaryHandler) return undefined;
    setBoundaryHandler((segIdx, charIndex) => {
      const f = followRef.current;
      if (!f || !f.wordable) return;
      // TWO WAYS TO KNOW WHERE A SPOKEN SENTENCE SITS. When the voice reads the
      // mapped text itself, the engine's segment index IS an index into the map
      // (`base + segIdx`). When the voice reads its own registered text, LOCATED
      // in the page by search, the map has no such index — it has a span per
      // spoken segment, and a span is enough to find the word. The DR-0722
      // downloaded-lesson read is the second kind, and it ran with no word
      // highlight at all until 2026-10-09.
      const local = pieceOffsetRef.current + segIdx; // a hand-off counts from 0 again (DR-1254)
      const span = f.spans ? f.spans[local] : null;
      const r = f.spans
        ? (span ? wordRangeIn(f.follow, span, charIndex) : null)
        : wordRange(f.follow, f.base + local, charIndex);
      if (r && prefsRef.current.highlight !== 'off') highlightWord(r);
    });
    return () => setBoundaryHandler(null);
  }, [setBoundaryHandler]);

  // Builders for the three followable read modes (DR-0264/DR-0265).
  // RESUME AT THE SENTENCE (Darrell 2026-09-14: "Also need the lessons to begin
  // exactly where they left off at least the sentence....").
  //
  // The learner's place record already held the lesson and the paragraph
  // (`step`); what it could not hold was the SENTENCE, so reopening a lesson
  // restarted the paragraph you were in the middle of. Read aloud, on a long
  // teaching paragraph, that is most of a minute of hearing what you already
  // heard.
  //
  // The reader is the right place to write it from, because the reader is the
  // thing that knows which sentence is being spoken. It does NOT need the lesson
  // component to hand it down: recordPlace MERGES, so writing only
  // {sentence, sentenceKey} lands on the lesson the place already names — no
  // prop threaded through the app shell, and nothing added to the frozen
  // monolith.
  //
  // THE GUARD THAT KEEPS IT HONEST: only write when the registered reading's
  // owner IS the lesson the place names. Without that, reading a Bible chapter
  // or a public door would stamp a sentence onto whatever lesson happened to be
  // open last, and the next resume would jump somewhere the reader never was.
  const placeLessonIfMine = () => {
    try {
      const t = getReadTarget();
      const place = getPlace();
      if (!t || !t.owner || !place || !place.lessonId) return null;
      return t.owner === place.lessonId ? place : null;
    } catch { return null; }
  };


  /** Where a lesson read should START, or -1 for the top. */
  const savedStartIndex = (segments) => {
    // The reading being started is the run readTargetNow just set.
    const owner = runRef.current && runRef.current.owner;
    const place = placeLessonIfMine();
    if (!place) {
      // Not the lesson the app-wide place names: this reading's own bookmark.
      const b = owner ? getBookmark(owner) : null;
      if (!offersResume(b)) return -1;
      const hit = findSentence((segments || []).map((g) => (g && g.text) || ''), { sentence: b.sentence, sentenceKey: b.key });
      return hit.how === 'exact' || hit.how === 'moved' || hit.how === 'index-only' ? hit.index : -1;
    }
    // A FINISHED LESSON BEGINS AGAIN. Without this, the saved sentence IS the
    // last sentence, and "Read this lesson — start to finish" spoke one line
    // and stopped — which is exactly what re-listening looked like from his
    // phone. The flag is cleared by the first sentence this read then stores,
    // so an interrupted re-listen resumes normally (lib/learn-resume.js).
    if (placeIsFinished(place)) return -1;
    const found = findSentence((segments || []).map((g) => (g && g.text) || ''), place);
    // `gone` / `unknown` deliberately fall through to the top rather than guess.
    return found.how === 'exact' || found.how === 'moved' || found.how === 'index-only'
      ? found.index : -1;
  };

  // `root` is kept so the map can be REBUILT from the same container when a
  // re-render detaches its ranges (DR-1327, reanchorFollow above). The id is
  // kept beside it because a re-render can replace the node while keeping it.
  const pageFollowState = (follow, base = 0, root = null) => ({
    follow,
    base,
    ranges: follow.segments.slice(base).map((s) => (s ? rangeFor(follow, s.start, s.end) : null)),
    lens: follow.segments.slice(base).map((s) => (s ? s.text.length : 0)),
    wordable: true,
    root,
    rootId: (root && root.id) || '',
  });

  // START WHERE I TAP (DR-0144): "if Ari could start right at wherever users
  // want it to start... whatever word on the page" (Darrell, 2026-07-10). Arm a
  // one-shot capture listener; the next tap on the page becomes the reading
  // start — mapped to the exact word via lib/read-from-here, falling back to the
  // top of the page (never silence) when the device can't resolve the tap.
  const [armed, setArmed] = useState(false);
  // READ ONE FULL PIECE (Darrell 2026-07-30: "The reader reads different
  // lessons not one full one... Just the pages showing"): when a surface
  // registers its primary reading (e.g. the open Learn lesson, complete —
  // lib/read-target.js), reading THAT start-to-finish is the primary action;
  // whole-page reading stays as the fallback below it.
  const [target, setTarget] = useState(() => getReadTarget());
  // "Start at" — the paragraphs of the registered reading, listed on request.
  const [pickList, setPickList] = useState(null); // { owner, labels } | null
  // Re-read on subscribe: a reading registered before this mounted is not missed.
  useEffect(() => { setTarget(getReadTarget()); return subscribeReadTarget(setTarget); }, []);
  // DECLARED BELOW `target` ON PURPOSE. The first placement of this block sat
  // above the useState above — the same temporal-dead-zone trap this file
  // already records costing 67 render failures at rememberSentence. A
  // dependency array is evaluated DURING render, so a const listed there but
  // declared later throws on every mount of the reader.
  // THE WAY BACK WHEN YOU LEAVE THE PAGE (DR-0552; Darrell 2026-09-20: "if and
  // when you leave the page to do something necessary and want to come back in
  // and listen to what you were just listening to... move them back to the
  // highlighted sentences and pages right away from the reader").
  //
  // The screen-off recoveries above all hang off `visibilitychange`, and
  // IN-APP NAVIGATION FIRES NONE OF THEM. But a lesson's unmount already calls
  // clearReadTarget(owner), so the target going {owner: X} -> null WHILE the
  // place still names lesson X IS the departure event — no new bookkeeping.
  // reader-return.js decides when an offer is honest (it never restarts a
  // deliberate pause, and stays silent on a finished lesson); this only folds
  // observations in and renders what it decides.
  // A place that cannot be read is simply no place — never a throw that takes
  // the reader down with it.
  const readPlace = () => { try { return getPlace(); } catch { return null; } };
  const [ret, setRet] = useState(RETURN_IDLE);
  // TAKING THE WAY BACK. The plan always carries the SENTENCE — "move them back
  // to the highlighted sentences" is the half that did not exist — and `speak`
  // honours how they left, so a deliberate pause is never restarted for them.
  const takeMeBack = useCallback(() => {
    const plan = returnPlan(ret, readPlace());
    if (!plan) return;
    // The lesson's own space is the thing that knows how to open a lesson and
    // scroll within it; asking for the read re-arms the reader the moment that
    // lesson re-registers, and savedStartIndex() lands it on the sentence.
    try { requestRead(plan.lessonId); } catch { /* a way back that fails is never fatal */ }
    setRet(RETURN_IDLE);
  }, [ret]);

  useEffect(() => {
    setRet((prev) => foldReturn(prev, { target, isReading, paused: isPaused, place: readPlace() }));
  }, [target, isReading, isPaused]);
  // THE READER CAN SWITCH THE LEVEL TOO (Darrell 2026-09-15: "we would also
  // want the reader to be able to switch too" — DR-0426). The lesson hands
  // its "Who is learning?" choice to the target (level / levels / setLevel);
  // a pick here reaches the same remembered state the in-lesson row sets.
  // Mid-read, the current fraction is kept, the engine stops, and when the
  // lesson re-registers with the new words the reading resumes there.
  const pickLevel = (id) => {
    if (!target || !target.setLevel || !id || id === target.level) return;
    if (isReading && followRef.current && followRef.current.follow) {
      const total = followRef.current.follow.segments.length || 1;
      relevelRef.current = { owner: target.owner, fromLevel: target.level, fraction: Math.min(1, Math.max(0, currentGlobalSegment() / total)) };
      // Not an ended piece: the hands-free run must not advance to the next
      // lesson while the same lesson re-registers at the new level.
      jumpingRef.current = true;
      stop();
    }
    try { target.setLevel(id); } catch (_) { relevelRef.current = null; jumpingRef.current = false; }
  };
  useEffect(() => {
    const pending = relevelRef.current;
    if (!pending || !target || target.owner !== pending.owner || target.level === pending.fromLevel) return;
    relevelRef.current = null;
    if (readTargetRef.current) readTargetRef.current(target, { continuing: true, startFraction: pending.fraction });
  }, [target]);
  // ONE-BUTTON PLAY FROM ANY SURFACE (Darrell 2026-08-10: "speakers are
  // supposed to be able to push play for reading whatever"). A surface asks
  // (lib/read-request) and the reader answers with its full behavior — the
  // registered piece start to finish, the follow-along, and the hands-free run
  // to the next piece. No panel to find, no three taps.
  useEffect(() => subscribeReadRequest(() => {
    const t = getReadTarget();
    if (t && readTargetRef.current) { readTargetRef.current(t); return; }
    if (startRef.current) startRef.current();
  }), []);
  const startRef = useRef(null);
  // The target we asked to render in full (read-this-piece), so its paced view
  // can be restored when the reading ends. Declared with the other hooks —
  // above the unsupported-device early return — so hook order never varies.
  const preparedRef = useRef(null);
  // HANDS-FREE RUN (Darrell 2026-08-10: "can't read the whole lesson... without
  // a human turning the page!!! users should be able to listen to the whole
  // thing without needing to intervene"). While a target read is running, this
  // holds the piece being read; when it finishes on its own the reader asks the
  // surface for the NEXT piece, waits for it to register, and keeps reading.
  // Stop clears it — that is the difference between "it ended" and "you ended
  // it", and it is the only thing that ends the run.
  const runRef = useRef(null);
  const [runInfo, setRunInfo] = useState(null); // { label } while a run is live
  // A paragraph jump restarts the engine mid-piece; that restart can flicker
  // through a not-reading render, which the run-continuation effect below must
  // not mistake for "the piece ended on its own". Declared here — above the
  // unsupported-device early return — so hook order never varies.
  useEffect(() => { if (isReading) jumpingRef.current = false; }, [isReading]);
  // The previous Back's landing, for "tap again" (see jumpParagraph). A ref,
  // declared up here with jumpingRef so hook order never varies.
  const lastBackRef = useRef(null);
  // THE HEADSET'S, THE CAR'S AND THE LOCK SCREEN'S SKIP BUTTONS step one
  // paragraph, exactly as the bar's ↪¶ and ↩¶ do. Reached through a ref: the
  // step is defined below the unsupported-device early return.
  const jumpParaRef = useRef(null);
  // THE FLOATING READER (DR-0641; Darrell: "Maybe be a popout reader that
  // floating around? Then can be reset back to normal?"). Floating or docked,
  // and where, is remembered per device (lib/float-geometry.js).
  const [floatState, setFloatState] = useState(() => loadFloat());
  const floatRectRef = useRef(null);
  const [pipWin, setPipWin] = useState(null);
  useEffect(() => {
    if (typeof window === 'undefined') return undefined;
    // Rotate, or the Fold opening from 904 to 1812: the float stays on screen.
    const onResize = () => setFloatState((st) => {
      if (!st.rect) return st;
      const next = { ...st, rect: clampRect(st.rect, window.innerWidth, window.innerHeight) };
      saveFloat(next);
      return next;
    });
    window.addEventListener('resize', onResize);
    window.addEventListener('orientationchange', onResize);
    return () => { window.removeEventListener('resize', onResize); window.removeEventListener('orientationchange', onResize); };
  }, []);
  // "Show the text" for a LESSON: the Learn landing opens it at the sentence,
  // and the shell switches to Learn. Any other reading's page registers its
  // own opener in lib/reading-source.js.
  const onOpenLearnRef = useRef(onOpenLearn);
  onOpenLearnRef.current = onOpenLearn;
  useEffect(() => registerReadingOpener(({ owner, sentence }) => {
    if (!LEARN_OPEN || typeof LEARN_OPEN.requestOpenLesson !== 'function') return false;
    const f = followRef.current;
    const seg = f && f.follow && f.follow.segments ? f.follow.segments[sentence] : null;
    let ok;
    try { ok = !!LEARN_OPEN.requestOpenLesson({ lessonId: owner, sentence, sentenceKey: seg ? sentenceKeyOf(seg.text) : '' }); } catch (_) { ok = false; }
    if (ok && typeof onOpenLearnRef.current === 'function') onOpenLearnRef.current();
    return ok;
  }), []);
  useEffect(() => {
    if (typeof setSkipHandlers !== 'function') return undefined;
    setSkipHandlers({
      next: () => { if (jumpParaRef.current) jumpParaRef.current(1); },
      prev: () => { if (jumpParaRef.current) jumpParaRef.current(-1); },
    });
    return () => setSkipHandlers(null);
  }, [setSkipHandlers]);
  // readTargetNow is defined below the unsupported-device early return; the run
  // loop reaches it through this ref so the effect never depends on definition
  // order.
  const readTargetRef = useRef(null);
  // When the reading ends (finished or stopped), give the surface its paced
  // view back — the expansion belongs to the reading, not to the learner's
  // place. Only ever restores a target THIS control expanded.
  useEffect(() => {
    if (isReading) return;
    // A jump-in-progress is not an ended piece — the new read is about to
    // start; touching the run or the prepared surface here would double-read.
    if (jumpingRef.current) return;
    // A FAULT IS NOT AN ENDED PIECE (DR-1251). The device engine stopped on
    // an error it could not retry past and is holding the sentence; moving
    // on here is how one hiccup skipped the rest of a lesson. The run and
    // the prepared surface are kept: the next press of play continues the
    // same piece from its bookmark, and the run goes on from there.
    if (engineHeldRef.current != null) return;
    const prepared = preparedRef.current;
    // A run that is still live means the piece ENDED on its own (Stop clears
    // the run). Ask the surface for the next piece and keep reading.
    const run = runRef.current;
    if (run && run.next) {
      let advanced;
      try { advanced = !!run.next(); } catch (_) { advanced = false; }
      if (advanced) {
        // The next piece registers its own target; wait for it, then read it.
        // Bounded — a surface that advances without registering ends the run
        // quietly rather than hanging on a promise that never settles.
        const from = run.owner;
        (async () => {
          for (let i = 0; i < 12; i++) {
            await afterRender();
            const t = getReadTarget();
            if (t && t.owner !== from) {
              if (prepared && prepared !== t) { try { prepared.prepare(false); } catch (_) { /* best-effort */ } }
              preparedRef.current = null;
              if (readTargetRef.current) readTargetRef.current(t, { continuing: true });
              return;
            }
          }
          runRef.current = null;
          setRunInfo(null);
        })();
        return;
      }
    }
    // No next piece (the end of the series) or no run at all: the reading is
    // over — put the surface's paced view back.
    runRef.current = null;
    setRunInfo(null);
    if (!prepared) return;
    preparedRef.current = null;
    try { prepared.prepare(false); } catch (_) { /* restoring is best-effort */ }
  }, [isReading]);
  // The collapsed read-aloud button is a gentle reminder: it dims + settles when
  // idle and re-reveals on scroll/touch. Declared before the early return below
  // so the hook order is stable (rules-of-hooks). Applies to the collapsed button
  // only — an OPEN panel is in active use and must never fade.
  const revealFab = useIdleReveal();
  // BACK TO TOP (Darrell 2026-08-15: "a way to get back to the top"). A long
  // lesson leaves the reader far from the header with only a flick-scroll
  // marathon home. One button, shown once the page is more than a screen deep,
  // stacked above the read-aloud button so both thumbs find it in the same
  // corner. Rendered even on a device with no speech support — scrolling is
  // not a speech feature.
  // The rule lives in lib/chrome-dock.js now, shared with the bottom bar's
  // own Top (DR-0716), so the two can never disagree about "deep".
  const showTop = useScrolledDeep();
  // The bar's reader slot, or null on a surface with no bar.
  const dockSlot = useDockSlot();
  const docked = !!dockSlot;
  // Docked, the bar carries Top itself (ChromeDock); this corner copy is for
  // the surfaces with no bar.
  const scrollTopBtn = showTop && !isOpen && !docked ? (
    <button
      type="button"
      onClick={() => { try { window.scrollTo({ top: 0, behavior: motionBehavior() }); } catch (_) { window.scrollTo(0, 0); } }}
      aria-label="Back to the top of the page"
      title="Back to top"
      className="ts-chrome-region bg-[#FAF8F4] text-[#1A1815] w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-lg border-2 border-[#1A1815] hover:bg-[#1A1815] hover:text-white flex items-center justify-center text-xl sm:text-2xl focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
    >
      ↑
    </button>
  ) : null;
  useEffect(() => {
    if (!armed || typeof document === 'undefined') return undefined;
    const main = readingRoot();
    if (!main) return undefined;
    const onTap = (e) => {
      const inControls = e.target && e.target.closest && e.target.closest('.tts-controls');
      if (inControls) return; // panel taps (incl. Cancel) keep working normally
      e.preventDefault();
      e.stopPropagation();
      setArmed(false);
      // START-AT-TAP now FOLLOWS too (DR-0265): resolve the tapped character,
      // find its sentence in the page map, and read from that sentence with the
      // highlight tracking from there. Falls back to the unmapped legacy path
      // when the device can't resolve the tap into the map.
      const follow = buildFollowMap(main);
      let caret = null;
      try {
        if (document.caretRangeFromPoint) {
          const r = document.caretRangeFromPoint(e.clientX, e.clientY);
          if (r) caret = { node: r.startContainer, offset: r.startOffset };
        } else if (document.caretPositionFromPoint) {
          const p = document.caretPositionFromPoint(e.clientX, e.clientY);
          if (p) caret = { node: p.offsetNode, offset: p.offset };
        }
      } catch (_) { caret = null; }
      const segIdx = follow && caret ? segmentIndexAtDomPoint(follow, caret.node, caret.offset) : -1;
      if (follow && segIdx >= 0) {
        beginRun(pageFollowState(follow, segIdx, main));
        // Same law as Read-this-page: a tap-started read follows and highlights,
        // so the card must collapse to the pill or it covers the very words it
        // just lit up (reported 2026-08-06 — the panel sat over the read text).
        setMinimized(true);
        read(follow.text.slice(follow.segments[segIdx].start));
        return;
      }
      const hit = readFromPoint(main, e.clientX, e.clientY);
      const text = (hit && hit.text) || readablePageText();
      beginRun(null); // unresolvable tap reads unmapped — no stale highlight
      if (text) { setMinimized(true); read(text); }
    };
    const onKey = (e) => { if (e.key === 'Escape') setArmed(false); };
    document.addEventListener('click', onTap, true);
    document.addEventListener('keydown', onKey, true);
    return () => {
      document.removeEventListener('click', onTap, true);
      document.removeEventListener('keydown', onKey, true);
    };
  }, [armed, read]);

  // A device that can't speak still scrolls: the read-aloud card stays hidden
  // below but Back-to-top renders in the ONE corner wrapper (the fab-overlap
  // guard rightly counts anchors — one anchor, one wrapper, both features).
  // KEPT ON THE DEVICE (DR-0659): the panel's truthful count for a lesson.
  const [offlineNote, setOfflineNote] = useState(null);
  const saveSigRef = useRef(null);
  // While the NAS voice reads from the top, the fetch-ahead IS a save: its
  // count is the truth about this reading, and its keys are the lesson's.
  useEffect(() => {
    if (!offline) return;
    const f = followRef.current;
    const owner = f && f.owner;
    if (!owner) return;
    if (!f.base) rememberReadingKeys(owner, offline.voice, offline.keys);
    if (saveSigRef.current) return;
    setOfflineNote({ owner, saved: offline.saved, total: offline.total, bytes: offline.bytes, running: offline.saved < offline.total, partialRead: !!f.base });
  }, [offline]);
  // Opening the panel on a lesson: say what is on the device for it.
  const [cacheUse, setCacheUse] = useState(null);
  const [capMb, setCapMbState] = useState(() => loadCapMb());
  useEffect(() => {
    if (!isOpen || !target || !usesNasVoice) return undefined;
    let live = true;
    deviceClipCache().totalBytes().then((b) => { if (live) setCacheUse(b); });
    if (offlineNote && offlineNote.owner === target.owner) return () => { live = false; };
    const keys = recallReadingKeys(target.owner, liteVoice);
    if (!keys) setOfflineNote({ owner: target.owner, unknown: true });
    else deviceClipCache().status(keys).then((s) => { if (live) setOfflineNote({ owner: target.owner, ...s }); });
    return () => { live = false; };
    // offlineNote is read, not watched: a note for this lesson is kept as is.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isOpen, target, usesNasVoice, liteVoice]);
  // No early return when speech is unsupported: the text-size pair (DR-0724)
  // still belongs on the screen of a device that cannot speak.

  const start = async () => {
    // OPEN WHAT IS CLOSED FIRST (Darrell 2026-08-10: "deeper doesn't get read at
    // all" / "dropdown information need to be understood.... too"). This app's
    // disclosures are conditionally rendered, so a collapsed "About this" panel
    // has no text in the document — it could not be read because it was not
    // there. Reveal, let it paint, THEN map: what is heard is what is shown.
    // CLAIM THE AUDIO SESSION FIRST — before ANY await (Darrell 2026-08-13:
    // "I cant listen to a lesson in the background yet", "if the top tab is
    // moved the reader stops"). `settled()` waits up to ten double-rAF frames,
    // and a user gesture cannot be re-entered once awaited: claiming after it
    // is claiming after the browser has already stopped listening.
    claimAudio();
    const main = readingRoot();
    if (main) { await revealAllForReading(main); await settled(main); }
    // Build the follow map from the LIVE page and speak its exact normalized
    // text, so the engine's sentence N and the on-screen range N are the same
    // sentence by construction. Falls back to the plain extractor when the map
    // can't be built (empty page) — reading always still works.
    const follow = main ? buildFollowMap(main) : null;
    if (follow && follow.text) {
      beginRun(pageFollowState(follow, 0, main));
      setMinimized(true);
      read(follow.text);
      return;
    }
    beginRun(null);
    const text = readablePageText();
    if (text) { setMinimized(true); read(text); }
  };

  // READ-THIS-PIECE — now ALIGNED BY CONSTRUCTION (2026-08-10, DR-0285).
  //
  // What was wrong: this mode spoke the surface's COMPOSED text and tried to
  // find each spoken sentence back in the DOM (alignSegments). On a Learn
  // lesson almost nothing matched — the composed text carries connective
  // sentences that are not on screen ("Anchor scripture — …", "Questions to
  // think about:"), and the lesson renders ONE stage at a time, so four of five
  // stages were not in the document at all. Result, exactly as reported: the
  // Learn read highlighted NOTHING (while Eternal Algorithms, which has no
  // registered target and therefore maps the page itself, highlighted fine),
  // and the unrendered stages were never read.
  //
  // The fix is the same law the page read has always obeyed: make the DOM the
  // source of the spoken text. `prepare(true)` asks the surface to render the
  // WHOLE piece (every stage), collapsed disclosures inside it are opened, and
  // then the element is mapped and its own text is spoken — so every sentence
  // spoken has a range, word-level follow works again, and nothing deeper is
  // skipped. The composed text remains the honest fallback for a surface that
  // registers no element (or one that isn't in the DOM).
  // "START AT": map the piece to list its paragraphs, and read nothing — no
  // run, no audio claim, the surface's paced view put back afterwards.
  // Map a registered piece the way a read does, without reading it: the
  // surface renders the whole piece, it is mapped, and its paced view is put
  // back (unless it is being read). Used by "Start at" and by the offline save.
  const mapTarget = async (t) => {
    if (!t) return null;
    let el = typeof document !== 'undefined'
      ? ((t.elementId ? document.getElementById(t.elementId) : null) || (t.owner ? document.getElementById(`learn-lesson-${t.owner}`) : null))
      : null;
    if (t.prepare) {
      try { t.prepare(true); } catch (_) { /* never blocks */ }
      if (!el) { await afterRender(); el = t.elementId ? document.getElementById(t.elementId) : null; }
      await settled(el, { requireChange: true });
    }
    if (el) { await revealAllForReading(el); await settled(el); }
    const follow = el ? buildFollowMap(el) : null;
    if (t.prepare && !isReading) { try { t.prepare(false); } catch (_) { /* best-effort */ } }
    return follow;
  };
  const listParagraphs = async (t) => {
    if (!t) return;
    const follow = await mapTarget(t);
    const labels = follow && follow.segments && follow.segments.length
      ? paragraphLabels(follow.segments, paragraphStarts(follow)) : [];
    setPickList({ owner: t.owner, labels });
  };

  // SAVE THIS LESSON FOR LISTENING OFFLINE (DR-0659; Darrell: "Can't we give
  // everything it needs for quality without needing to reconnect with the
  // nas?"). The text is the one a read speaks (the mapped element), so the
  // pieces saved are exactly the pieces played.
  const saveOffline = async () => {
    const t = target;
    if (!t || typeof saveForListening !== 'function') return;
    const sig = { aborted: false };
    saveSigRef.current = sig;
    setOfflineNote({ owner: t.owner, saved: 0, total: 0, bytes: 0, running: true });
    const follow = await mapTarget(t);
    const text = follow && follow.text ? follow.text : t.text;
    const res = await saveForListening(text, {
      signal: sig,
      onProgress: (p) => { if (saveSigRef.current === sig) setOfflineNote({ owner: t.owner, ...p, running: true }); },
    });
    if (res && res.keys) rememberReadingKeys(t.owner, res.voice, res.keys);
    if (saveSigRef.current === sig) {
      saveSigRef.current = null;
      setOfflineNote({ owner: t.owner, saved: res.saved, total: res.total, bytes: res.bytes, failed: res.failed, running: false, cancelled: sig.aborted });
    }
  };
  const cancelSave = () => { if (saveSigRef.current) { saveSigRef.current.aborted = true; } };
  const pickCap = (mb) => {
    const n = saveCapMb(mb);
    setCapMbState(n);
    deviceClipCache().evict().then((b) => setCacheUse(b));
  };

  const readTargetNow = async (t, { continuing = false, startFraction = null, startSentence = null, resumePlace = null } = {}) => {
    if (!t) return;
    lastBackRef.current = null; // a new read closes the Back-again window
    // THE SPEAKER INSIDE AN OPEN LESSON (DR-0702; Darrell 2026-09-30: "the
    // reader should be asking me to read it from the beginning because I
    // pushed the speaker while inside the lesson... it only works after I hit
    // play... it should be both"). A lesson open with its guide closed has not
    // mounted its reading yet, so it registers a door. Opening it is exactly
    // what the lesson's own Play does (guide open, then a want the reader
    // answers when the full lesson registers); the audio session is claimed
    // HERE, inside the tap, so the screen-off / background path (DR-0627,
    // DR-0654) holds from the press, not from a frame later.
    if (isReadDoor(t)) {
      claimAudio(t.title || t.label);
      const opts = startSentence != null ? { startSentence } : (resumePlace ? { resumePlace } : null);
      try { t.open(opts); } catch (_) { /* a door that will not open reads nothing, and says nothing wrong */ }
      return;
    }
    // A target read is always a RUN: it keeps going to the next piece unless
    // the listener stops it.
    runRef.current = t;
    // Same reason as the page path: the reveal + settle below spend the tap.
    // A CONTINUING piece is not a new gesture, but the session is already held
    // from the first press and start() is idempotent, so this is safe either way.
    claimAudio(t.label);
    if (!continuing) setRunInfo({ label: t.label });
    let el = null;
    if (typeof document !== 'undefined') {
      // PREPARE CAN RENDER THE ELEMENT, NOT ONLY EXPAND IT — SO RE-RESOLVE.
      //
      // Darrell 2026-08-31, from the presenter console: "it doesn't follow the
      // text as it reads."
      //
      // The element was resolved ONCE, before prepare() ran. That holds for a
      // surface whose reading element is already mounted and prepare() merely
      // expands its stages (Learn). It is wrong for a surface whose reading is
      // not in the DOM at all until prepare() shows it — the presenter's class
      // mirror can be collapsed, and a collapsed mirror means getElementById
      // returned null, prepare() then mounted it, and nothing ever looked
      // again. `el` stayed null, so the mapped path was skipped and the read
      // fell through to page-level sentence alignment: it spoke correctly and
      // highlighted nothing, which is precisely the reported defect.
      //
      // Settling on a null element also measures nothing (textContent of null),
      // so with requireChange it could only spin out its tries — one more
      // reason the first resolve has to be allowed a second look.
      const resolveEl = () => (t.elementId ? document.getElementById(t.elementId) : null)
        || (t.owner ? document.getElementById(`learn-lesson-${t.owner}`) : null);
      el = resolveEl();
      if (t.prepare) {
        try { t.prepare(true); preparedRef.current = t; } catch (_) { /* never blocks the read */ }
        // Give the surface a frame to mount what it just revealed, then look
        // again before settling — otherwise we settle on nothing.
        if (!el) { await afterRender(); el = resolveEl(); }
        // requireChange: we just asked for more of the piece — do not accept
        // "nothing has happened yet" as "it is done".
        await settled(el, { requireChange: true }); // the whole piece is rendered before anything is mapped
        // prepare() may have replaced the node rather than grown it.
        el = resolveEl() || el;
      }
      if (el) { await revealAllForReading(el); await settled(el); }
    }
    // A DOWNLOADED LESSON WITH NO CONNECTION (DR-0722) speaks the exact text
    // whose voice pieces were saved (`preferText`), so every piece plays from
    // the device; the page is still followed below — now word by word, and
    // inside THIS lesson rather than across the whole page.
    //
    // WHAT WENT WRONG, and what each half of it looked like (2026-10-09).
    // Darrell, from the lesson reader: "Not keeping up with the words
    // anymore... reading something totally different from what's on the page."
    // Both came from this one branch. `preferText` skipped the map entirely, so
    // the read fell through to the tail of this function, which mapped
    // `readingRoot()` — the WHOLE page, every lesson card on it — and ran with
    // `wordable: false`. So the sentence highlight was hunted for across other
    // lessons' text (it can and does land on a different card's identical
    // sentence) and no word ever lit inside it. The element is right here; the
    // search just never used it.
    const mapped = el ? buildFollowMap(el) : null;
    // IS THE REGISTERED TEXT THIS PAGE'S TEXT? Measured, never assumed
    // (DR-0076 §4). A reading whose sentences are nowhere in this element is
    // not this lesson's reading, and speaking it is the defect he reported —
    // so the page wins and the mapped read below carries it. The trade-off is
    // named: offline, the saved clips are keyed on the registered text, so
    // falling back to the page can mean the device voice reads it instead. A
    // read that says the wrong words in the right voice is still the wrong
    // words.
    const ownSpoken = t.preferText && t.text ? segmentText(t.text) : null;
    const ownSpans = ownSpoken && mapped && mapped.text ? alignSegmentSpans(mapped, ownSpoken) : null;
    const speaksItsOwnText = !!(ownSpans && ownSpans.some(Boolean));
    if (speaksItsOwnText) {
      beginRun({
        follow: mapped,
        base: 0,
        // The spans ARE the ranges, and they are also what the word lookup
        // needs — one walk, one truth (read-follow.js).
        ranges: ownSpans.map((s) => (s ? rangeFor(mapped, s.start, s.end) : null)),
        spans: ownSpans,
        lens: ownSpoken.map((s) => s.length),
        wordable: true,
        owner: t.owner,
        // Kept so a re-render can be re-aligned by the same walk (DR-1327).
        spoken: ownSpoken,
        root: el,
        rootId: (el && el.id) || '',
      });
      setMinimized(true);
      read(t.text);
      return;
    }
    const follow = mapped;
    if (follow && follow.text) {
      // BEGIN WHERE HE LEFT OFF. A CONTINUING piece is a different lesson the
      // run advanced into, so it starts at its top; only a read the listener
      // themselves started resumes. Unresolvable saved sentence -> the top,
      // never a guess.
      const placed = resumePlace
        ? findSentence(follow.segments.map((g) => (g && g.text) || ''), resumePlace)
        : null;
      const at = startSentence != null
        ? Math.max(0, Math.min(follow.segments.length - 1, startSentence))
        : placed
          ? ((placed.how === 'exact' || placed.how === 'moved' || placed.how === 'index-only') ? placed.index : -1)
        : startFraction != null
          ? startIndexForFraction(startFraction, follow.segments.length)
          : (continuing ? -1 : savedStartIndex(follow.segments));
      if (at > 0 && follow.segments[at]) {
        beginRun({ ...pageFollowState(follow, at, el), owner: t.owner });
        setMinimized(true);
        read(follow.text.slice(follow.segments[at].start));
        return;
      }
      beginRun({ ...pageFollowState(follow, 0, el), owner: t.owner });
      setMinimized(true);
      read(follow.text);
      return;
    }
    // No element to map AT ALL: speak the registered text and align what can be
    // found on the page (unrendered passages carry no highlight). This is now
    // the only path that maps the whole page, because it is the only one with
    // nothing better — a surface that named its element is mapped above.
    const spoken = segmentText(t.text);
    const pageRoot = readingRoot();
    const pageFollow = pageRoot ? buildFollowMap(pageRoot) : null;
    const pageSpans = pageFollow ? alignSegmentSpans(pageFollow, spoken) : null;
    beginRun(pageFollow ? {
      follow: pageFollow,
      base: 0,
      ranges: pageSpans.map((s) => (s ? rangeFor(pageFollow, s.start, s.end) : null)),
      spans: pageSpans,
      lens: spoken.map((s) => s.length),
      // Word-following works here too now: a located sentence has a span, and a
      // span is all the lookup needs. Sentences that are not on screen stay
      // null and simply carry no highlight, as before.
      wordable: pageSpans.some(Boolean),
      // Kept so a re-render can be re-aligned by the same walk (DR-1327).
      spoken,
      root: pageRoot,
      rootId: (pageRoot && pageRoot.id) || '',
    } : null);
    setMinimized(true);
    read(t.text);
  };

  readTargetRef.current = readTargetNow;
  startRef.current = start;

  // TALK ABOUT THIS: build a grounded digest of the CURRENT surface (real
  // on-screen numbers via data-talk markers, else the surface's "?" help), have
  // Ari explain it (live NAS model when reachable, deterministic on-device
  // otherwise — never fabricated), then speak it in the chosen reading voice.
  const talkAbout = async () => {
    setTalking(true);
    setTalkSource('');
    // Same root as the reader (DR-0304): a surface with no <main> is still a
    // surface a person can ask about, and describing it from `null` gave the
    // help entry alone with none of the real on-screen numbers.
    const main = readingRoot();
    const helpEntry = helpFor({ view, churchView, booksView });
    const digest = buildSurfaceDigest({ root: main, helpEntry, title: helpEntry && helpEntry.title });
    const { text, source } = await talkAboutSurface(digest);
    setTalking(false);
    setTalkSource(source === 'live' ? 'Ari, live' : 'Ari, on-device');
    beginRun(null); // Ari's explanation isn't on-screen text — no highlight map
    if (text) read(text);
  };

  // CLOSING IS NOT SILENCING (Darrell 2026-08-10: "The reader can't be closed
  // after opening to change speed of the reader... we need that"). Closing used
  // to call stop(), so the only way out of the panel after adjusting the speed
  // was to kill the reading — the listener had to choose between the controls
  // and the Word. Now there is ONE thing that stops the voice: Stop. Close puts
  // the panel away; while reading, the collapsed button stays visibly in the
  // reading state so Stop is always one tap away.
  // The ONE thing that ends a hands-free run. Every Stop control routes here so
  // "it ended" and "you ended it" can never be confused.
  const stopAll = () => {
    runRef.current = null;
    setRunInfo(null);
    jumpingRef.current = false;
    setJumpLive(false);
    lastBackRef.current = null;
    stop();
  };

  // PARAGRAPH NAVIGATION + TOP (Darrell 2026-08-15: "a way to get back to the
  // top or relisten to the last paragraph or pages/s and forward to the
  // whatever number of page/s"). The reader restarts from a chosen sentence the
  // same way Start-where-I-tap always has (play() cancels the prior utterance
  // safely) — so Back re-listens the paragraph just heard (tap again to keep
  // walking back), Forward skips to the next paragraph, and Top restarts the
  // whole reading. Each tap moves ONE paragraph; several taps move several —
  // that is the "whatever number" without inventing a page unit a continuous
  // scroll does not have.
  const currentGlobalSegment = () => {
    const f = followRef.current;
    if (!f) return -1;
    return f.base + Math.max(0, runLocalRef.current);
  };
  const jumpToSegment = (globalIdx) => {
    const f = followRef.current;
    if (!f || !f.follow || globalIdx == null) return;
    const segs = f.follow.segments;
    const idx = Math.max(0, Math.min(segs.length - 1, globalIdx));
    const seg = segs[idx];
    if (!seg) return;
    const paraStarts = f.paraStarts || null;
    // A jump can flicker the engine through a not-reading render; the guard
    // keeps the hands-free run from mistaking that for "the piece ended".
    jumpingRef.current = true;
    settleRef.current = true;
    setJumpLive(true);
    beginRun({ ...pageFollowState(f.follow, idx, f.root), paraStarts, owner: f.owner, rootId: f.rootId || '' });
    read(f.follow.text.slice(seg.start));
  };
  // BACK, TAPPED AGAIN, KEEPS WALKING BACK (2026-10-07; lib/read-follow.js
  // paragraphBackTarget). A Back within BACK_AGAIN_MS of the previous Back is
  // judged from where that Back LANDED, so a fast voice already into the
  // paragraph's second sentence, or a NAS voice still preparing, cannot turn
  // every second tap into the same paragraph again. Forward, Top and a new
  // read all close the window.
  const jumpParagraph = (dir) => {
    const f = followRef.current;
    if (!f || !f.follow) return;
    if (!f.paraStarts) f.paraStarts = paragraphStarts(f.follow);
    const now = Date.now();
    const target = dir < 0
      ? paragraphBackTarget(f.paraStarts, currentGlobalSegment(), lastBackRef.current, now)
      : paragraphJumpTarget(f.paraStarts, currentGlobalSegment(), dir);
    lastBackRef.current = dir < 0 && target != null ? { at: now, target } : null;
    if (target != null) jumpToSegment(target);
  };
  const jumpTop = () => {
    const f = followRef.current;
    lastBackRef.current = null;
    try { window.scrollTo({ top: 0, behavior: motionBehavior() }); } catch (_) { /* best-effort */ }
    if (f && f.follow && isReading) jumpToSegment(0);
  };
  // THE STEPS STAY ON SCREEN WHILE A STEP IS IN FLIGHT (2026-10-07). A jump
  // restarts the voice, and the NAS voice takes seconds to answer; isReading
  // is false for all of them, and `canJump` used to follow it — so Back and
  // Next VANISHED the moment they were tapped and came back only once the
  // new paragraph was already being read. That is the "can't be pushed again
  // before it reads" in his words. A jump in flight is a reading in flight.
  const canJump = live && !!(followRef.current && followRef.current.follow);
  jumpParaRef.current = jumpParagraph;
  // ▶ Continue after the screen went dark: resume a pause, else re-speak from
  // the held sentence when a follow map exists, else start the page read.
  const continueReading = () => {
    setInterrupted(false);
    if (isPaused) { resume(); return; }
    const f = followRef.current;
    if (f && f.follow) jumpToSegment(currentGlobalSegment()); else start();
  };
  // The radio's two automatic moves (see the visibility effect above).
  handOverRef.current = () => {
    const f = followRef.current;
    if (f && f.follow) jumpToSegment(currentGlobalSegment());
  };
  pickUpRef.current = () => {
    const f = followRef.current;
    if (f && f.follow && !pausedRef.current) jumpToSegment(currentGlobalSegment());
  };

  // START WHERE I LEFT OFF, AND START ANYWHERE (Darrell 2026-09-24). The
  // bookmark is this reading's own (lib/reader-bookmarks.js); the paragraphs
  // come from the same follow map the paragraph steps use.
  const bookmarkNow = target ? getBookmark(target.owner) : null;
  // RESUME IS OFFERED ONLY FOR A REAL PLACE (DR-0702). This reading's own
  // bookmark first (the sentence the voice last reached); else, for a lesson,
  // its saved place past the start (the sentence the reader's eye reached).
  // Nothing saved, or saved at the very top, offers nothing: the primary
  // button already starts at the beginning.
  const resumeOffer = (() => {
    if (!target) return null;
    if (offersResume(bookmarkNow)) return { label: resumeLabel(bookmarkNow), opts: { startSentence: bookmarkNow.sentence } };
    let p;
    try { p = getPlaceFor(null, target.lessonId || target.owner); } catch (_) { p = null; }
    if (p && !p.done && p.sentence > 0) {
      return { label: 'Resume where you left off', opts: { resumePlace: { sentence: p.sentence, sentenceKey: p.sentenceKey || '' } } };
    }
    return null;
  })();
  const readingParagraphs = () => {
    const f = followRef.current;
    if (!isReading || !f || !f.follow || !f.follow.segments) return [];
    try {
      if (!f.paraStarts) f.paraStarts = paragraphStarts(f.follow);
      return paragraphLabels(f.follow.segments, f.paraStarts);
    } catch (_) { return []; }
  };
  const currentParagraph = () => {
    const f = followRef.current;
    return f && f.paraStarts ? paragraphOf(f.paraStarts, currentGlobalSegment()) : -1;
  };
  const selectClass = 'w-full text-[0.6875em] border border-[#1A1815] bg-white text-[#1A1815] px-[0.5em] py-[0.5em] min-h-[2.75em] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]';

  // SHOW THE TEXT (Darrell 2026-09-24, on his Fold: "Also need to be able
  // to go back to the reading page to see the text when I want or any
  // user!!!!!!!"). On the page being read: bring the spoken sentence into
  // view, lit, and let the scroll follow the voice again. From another tab:
  // open the reading's own page at that sentence (openReadingSource).
  const spokenRange = () => {
    const f = followRef.current;
    if (!f || !f.ranges) return null;
    return f.ranges[Math.max(0, runLocalRef.current)] || null;
  };
  const showTheText = () => {
    awayRef.current = false;
    setUserAway(false);
    // A range over words that left the page does not vanish: the browser
    // collapses it onto the nearest surviving ancestor. Collapsed means the
    // words moved — which is a re-render as often as it is a departure, so
    // LOOK AGAIN before deciding the text is somewhere else (DR-1327).
    const r = rangeAlive(spokenRange()) ? spokenRange() : reanchorFollow();
    if (rangeAlive(r)) { lightSentence(r); followRange(r, { place: prefsRef.current.place }); return; }
    // A TAP THAT DOES NOTHING IS THE DEFECT (DR-1327). Darrell, 2026-11-05:
    // "Also this happens after choosing to go to the text... it wont". This
    // return value was computed and thrown away: when no surface claims the
    // owner, openReadingSource opens nothing and said nothing, so the button
    // was dead under his thumb. The listener is told, in the reader, in plain
    // words — one line, no options, the way the rest of this panel speaks.
    const opened = openReadingSource(followRef.current && followRef.current.owner, currentGlobalSegment());
    if (opened) return;
    if (typeof setNotice === 'function') setNotice('The words being read are not on this screen — open the lesson or page they came from and the reader will follow them again.');
    // Said where the tap happened: the panel the message lives in comes open,
    // rather than a mark he has to go and find.
    setIsOpen(true);
    setMinimized(false);
  };
  // Is the text being read on THIS page? A range over words that left the page
  // is collapsed (see above). The re-anchor effect above has already looked
  // again by the time this renders, so "Text" now means the words really are
  // elsewhere.
  const textHere = rangeAlive(isReading ? spokenRange() : null);
  // FOLLOWING, SAID IN WORDS (Darrell 2026-09-24, from his phone: "text
  // orange means follow!!!!!" — he had read the focus ring as a state). The
  // mini-bar button and the panel's "Follow the voice" are ONE control: the
  // same stored choice, the same word on both.
  const following = followPrefs.follow && !userAway;
  const setFollow = (on) => {
    setFollowPref('follow', on);
    if (on) showTheText();
  };
  const onFollowButton = () => {
    noteUse('reader.follow');
    if (!textHere) { showTheText(); return; }
    setFollow(!following);
  };
  const setHighlight = (value) => {
    setFollowPref('highlight', value);
    if (value === 'off') { highlightSegment(null); highlightWord(null); return; }
    const r = spokenRange();
    if (r && !r.collapsed) highlightSegment(r);
  };
  const setPlace = (value) => {
    setFollowPref('place', value);
    const r = spokenRange();
    if (r && !r.collapsed && following) followRange(r, { place: value });
  };

  // --- the floating reader ---------------------------------------------------
  const floatAvoid = () => {
    if (typeof document === 'undefined') return [];
    return ['button[aria-label="Open feedback"]', '[data-testid="chrome-dock"]'].map((sel) => {
      const el = document.querySelector(sel);
      if (!el) return null;
      const b = el.getBoundingClientRect();
      return b.width > 0 && b.height > 0 ? { l: b.left, r: b.right, t: b.top, b: b.bottom } : null;
    }).filter(Boolean);
  };
  const viewW = typeof window !== 'undefined' ? window.innerWidth : 390;
  const viewH = typeof window !== 'undefined' ? window.innerHeight : 844;
  const floatRect = floatState.rect
    ? clampRect(floatState.rect, viewW, viewH)
    : avoidRects(defaultRect(viewW, viewH), floatAvoid(), viewW, viewH);
  floatRectRef.current = floatRect;
  const setFloat = (next) => { setFloatState(next); saveFloat(next); };
  const popOut = () => { setIsOpen(false); setArmed(false); setFloat({ floating: true, rect: floatState.rect || floatRect }); };
  const dock = () => {
    if (pipWin) { try { pipWin.close(); } catch (_) { /* already closed */ } }
    setPipWin(null);
    setFloat({ floating: false, rect: floatState.rect });
  };
  const floatSentences = () => {
    const f = followRef.current;
    if (!isReading || !f || !f.follow || !f.follow.segments) return [];
    try {
      if (!f.paraStarts) f.paraStarts = paragraphStarts(f.follow);
      const cur = currentGlobalSegment();
      const p = paragraphOf(f.paraStarts, cur);
      const from = f.paraStarts[p] || 0;
      const to = p + 1 < f.paraStarts.length ? f.paraStarts[p + 1] : f.follow.segments.length;
      return f.follow.segments.slice(from, to).map((sg, i) => ({ text: sg ? sg.text : '', current: from + i === cur }));
    } catch (_) { return []; }
  };
  const floatPlayPause = () => {
    if (isReading) { if (isPaused) resume(); else pause(); return; }
    if (target) readTargetNow(target); else start();
  };
  const pipSupported = typeof window !== 'undefined' && !!window.documentPictureInPicture
    && typeof window.documentPictureInPicture.requestWindow === 'function';
  const openPip = async () => {
    try {
      const w = await window.documentPictureInPicture.requestWindow({ width: floatRect.w, height: floatRect.h });
      // The app's styles travel with it, so the window looks like the app.
      [...document.querySelectorAll('link[rel="stylesheet"], style')].forEach((n) => { try { w.document.head.appendChild(n.cloneNode(true)); } catch (_) { /* one sheet */ } });
      w.addEventListener('pagehide', () => setPipWin(null));
      setPipWin(w);
    } catch (_) { /* refused or unsupported: it stays in the app */ }
  };
  const floatEl = supported && floatState.floating ? (
    <FloatingReader
      rect={floatRect}
      onMove={(r) => setFloatState((st) => ({ ...st, rect: r }))}
      onCommit={() => setFloat({ floating: true, rect: avoidRects(floatRectRef.current, floatAvoid(), viewW, viewH) })}
      onReset={() => setFloat({ floating: true, rect: avoidRects(defaultRect(viewW, viewH), floatAvoid(), viewW, viewH) })}
      onDock={dock}
      title={(target && (target.title || target.label)) || 'Read Aloud'}
      sentences={floatSentences()}
      place={followPrefs.place}
      placeholder={isReading ? 'Reading…' : 'Press play to start reading.'}
      pipSupported={pipSupported}
      onPip={openPip}
      pipWindow={pipWin}
      isReading={isReading}
      isPaused={isPaused}
      canJump={canJump}
      onPlayPause={floatPlayPause}
      onBack={() => jumpParagraph(-1)}
      onForward={() => jumpParagraph(1)}
      rate={rate}
      rateSteps={RATE_STEPS}
      onRate={setRate}
    />
  ) : null;

  const fabLabel = notice ? `A message is waiting: ${notice} — open read-aloud controls` : isReading ? (isPaused ? 'Reading paused — open read-aloud controls' : 'Reading aloud — open read-aloud controls') : 'Open read-aloud controls';
  // THE MARK ON THE BUTTON: a notice is waiting inside. One element for the
  // docked and the corner button alike.
  const fabMark = notice && !isReading ? (
    <span aria-hidden="true" data-testid="read-aloud-notice-mark" className={`absolute bg-[#B85838] text-white -top-1 -right-1 px-1.5 py-1 text-[0.625rem] font-bold leading-none rounded-full border border-[#FAF8F4]`}>!</span>
  ) : null;
  const fabTitle = notice ? notice : isReading ? 'Reading aloud — tap for pause, speed and stop' : 'Read aloud';
  // DOCKED (DR-0716): a square bar button in the text-size family, the
  // speaker with "Read" under it. Filled while the Word is playing, so the
  // state is still said; never dimmed, because a bar button covers nothing.
  const fab = docked ? (
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={fabLabel}
          title={fabTitle}
          data-testid="reader-dock-open"
          className={isReading ? DOCK_BTN_ON : DOCK_BTN}
        >
          <span aria-hidden="true" className={DOCK_ICON}><UiIcon name="volume" /></span>
          <span className={DOCK_LABEL}>Read</span>
          {fabMark}
        </button>
  ) : (
        // .ts-chrome-region caps it so it does NOT grow with the text-size
        // control — chrome, not reading text (Pattern 2b/2d). Idle-reveal dims +
        // settles it when idle, springs it back on scroll/touch.
        // While reading it never dims and never hides: it wears the reading
        // state (a live badge + an honest label) so a closed panel still shows
        // the Word is playing and Stop is one tap away — including after the
        // user has left the app and come back (background playback).
        // Only opacity and position ease (DR-0659): with transition-all the
        // focus ring faded in over half a second, and a Fire TV remote's user
        // landed on a button with no ring (measured 0 px, then 1 px).
        <button
          type="button"
          onClick={() => setIsOpen(true)}
          aria-label={fabLabel}
          title={fabTitle}
          className={`ts-chrome-region relative ${isReading ? 'bg-[#B85838]' : 'bg-[#1A1815]'} text-white w-12 h-12 sm:w-14 sm:h-14 rounded-full shadow-lg hover:bg-[#B85838] flex items-center justify-center text-xl sm:text-2xl border-2 border-[#FAF8F4] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] transition-[opacity,transform] duration-500 hover:opacity-100 focus:opacity-100 ${(revealFab || isReading) ? 'opacity-100 translate-y-0' : 'opacity-40 translate-y-2'}`}
        >
          🔊
          {/* No play/pause badge here: while reading this button sits inside
              the mini-player, whose own ❚❚ / ▶ says the state. A ▶ badge on
              a PLAYING reader read as "press to play" (Darrell's Fold). */}
          {/* THE MARK ON THE BUTTON: a notice is waiting inside. */}
          {fabMark}
        </button>
  );

  const close = () => {
    if (!isReading) stopAll(); // idle: also stands down an armed tap-to-start
    setArmed(false);
    setIsOpen(false);
  };

  // Grouped voice options (System / Your voices / Voices & accents) — same global
  // preference the header picker and Voice tab write.
  const groups = catalog.reduce((acc, item) => { (acc[item.group] = acc[item.group] || []).push(item); return acc; }, {});
  const order = ['Default', 'Your voices', 'Voices & accents'].filter((g) => groups[g] && groups[g].length);
  const onVoice = (e) => { const item = catalog.find((c) => c.id === e.target.value); if (item && !item.usable) return; setVoiceId(e.target.value); };
  // WHICH VOICE, AND WHY, on the status line (Darrell 2026-09-23: "No
  // headaches!!!!"). A dark studio is not a message to dismiss; it is a
  // word beside Reading.
  // When the voice picked is the listener's OWN and a stand-in is reading in
  // its place, the words say so: "not your voice" (DR-0721).
  const standInNote = standInWords(standInWhy, { mine: !!(myVoice && myVoice.picked) });
  const statusLabel = (isReading ? (isPaused ? 'Paused' : 'Reading…') : lessonStatusWord(target) || 'Ready') + standInNote; // DR-1753: never "Ready" while the lesson's own player holds the reading

  // Put back where the voice is (the page moved away while following). A
  // pill over the words in the corner; a bar button when docked (DR-0716).
  const backToVoice = isReading && userAway && followPrefs.follow ? (
    <button type="button" onClick={showTheText} data-testid="reader-back-to-voice" className={docked ? DOCK_BTN : 'ts-chrome-region bg-white text-[#1A1815] border-2 border-[#1A1815] rounded-full shadow-lg px-3 py-2 text-xs uppercase tracking-wider font-semibold hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-[#B85838]'}>
      {docked ? (<><span aria-hidden="true" className={DOCK_ICON}>↧</span><span className={DOCK_LABEL}>To voice</span></>) : 'Back to the voice'}
    </button>
  ) : null;

  const pillEl = (
        /* THE READING PILL (DR-0265): while the voice is reading, the full card
           would sit on top of the very words being read + highlighted — so it
           collapses to this slim pill. Pause/resume, stop, and expand only;
           everything else waits behind the ⌃.
           EVERY SIZE INSIDE IS EM (Darrell 2026-09-15, Big Print on Lesson
           127: the pill was huge). The pill's font-size is the capped chrome
           size, but its buttons carried a 2.75rem min-height — a REM, which reads
           the 2.75x root and escaped the cap: 44px tap floors became 121px.
           2.75em is the same 44px at Normal and follows the cap above it. The
           expanded panel's buttons had the same escape and the same fix. */
        <div
          className={docked ? 'flex flex-nowrap items-center gap-[0.375em]' : 'bg-white border-2 border-[#1A1815] shadow-lg px-[0.5em] py-[0.375em] flex flex-wrap justify-end items-center gap-[0.375em]'}
          // KEPT ON THE SCREEN (DR-0659): at 412 px and A+++ the pill measured
          // 462 px and ran 82 px off the left edge. It wraps inside the screen
          // instead. A floating control's clamp to the viewport, not a
          // surface width cap (the consistency guard's max-w rule).
          // Docked (DR-0716) it is one line in the bottom bar (the bar is not
          // zoomed, so the same capped em size holds), and scrolls sideways
          // inside the bar on the narrowest phone.
          style={docked ? { fontSize: 'calc(1rem * var(--ts-chrome-scale, 1))' } : { fontSize: 'calc(1rem * var(--ts-chrome-scale, 1))', maxWidth: 'calc(100vw - 2rem)' }}
          role="region"
          aria-label="Reading controls (minimized)"
        >
          <span className="text-[0.6875em] uppercase tracking-wider text-[#B85838] font-semibold" aria-live="polite">{isPaused ? 'Paused' : 'Reading…'}{runInfo ? ' · keeps going' : ''}</span>
          {/* THE MARK ON THE PILL: a notice is waiting in the panel. Tapping
              it expands the panel where the words are; nothing floats. */}
          {notice && (
            <button type="button" onClick={() => setMinimized(false)} data-testid="read-aloud-notice-mark" aria-label={`A message is waiting: ${notice}`} title={notice} className="px-[0.5em] py-[0.375em] min-h-[2.75em] text-[0.75em] font-bold border-2 border-[#B85838] text-[#B85838] hover:bg-[#B85838] hover:text-white focus:outline focus:outline-2 focus:outline-[#B85838]">!</button>
          )}
          {/* The level, one tap wide, on the pill too (DR-0426): the pill is
              what a listener sees for the whole reading. */}
          {target && target.setLevel && Array.isArray(target.levels) && target.levels.length > 0 && (
            <select aria-label="Who is learning? Switch the level — the reading keeps its place" value={target.level || ''} onChange={(e) => pickLevel(e.target.value)}
              className="min-h-[2.75em] text-[0.6875em] uppercase tracking-wider border-2 border-[#E8E4DC] bg-white text-[#1A1815] px-[0.25em] focus:outline focus:outline-2 focus:outline-[#B85838]" data-testid="reader-level-select">
              {target.levels.map((b) => <option key={b.id} value={b.id}>{b.label}</option>)}
            </select>
          )}
          {canJump && (
            <>
              <button type="button" onClick={() => jumpParagraph(-1)} aria-label="Back — re-listen this paragraph; tap again for the one before" title="Re-listen this paragraph (again = the one before)" className="px-[0.625em] py-[0.375em] min-h-[2.75em] text-[0.75em] border-2 border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] font-semibold focus:outline focus:outline-2 focus:outline-[#B85838]">
                ↩¶
              </button>
              <button type="button" onClick={() => jumpParagraph(1)} aria-label="Forward — skip to the next paragraph" title="Skip to the next paragraph" className="px-[0.625em] py-[0.375em] min-h-[2.75em] text-[0.75em] border-2 border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] font-semibold focus:outline focus:outline-2 focus:outline-[#B85838]">
                ↪¶
              </button>
            </>
          )}
          <button type="button" onClick={isPaused ? resume : pause} className="px-[0.625em] py-[0.375em] min-h-[2.75em] text-[0.75em] uppercase tracking-wider border-2 border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-white font-semibold focus:outline focus:outline-2 focus:outline-[#B85838]">
            {isPaused ? '▶' : '⏸'}
          </button>
          <button type="button" onClick={stopAll} aria-label="Stop reading" className="px-[0.625em] py-[0.375em] text-[0.75em] uppercase tracking-wider border-2 border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-white font-semibold focus:outline focus:outline-2 focus:outline-[#B85838]">
            ⏹
          </button>
          <button type="button" onClick={() => setMinimized(false)} aria-label="Expand reading controls" className="px-[0.5em] py-[0.375em] text-[0.75em] border-2 border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">
            ⌃
          </button>
          {/* Put the pill away without silencing the Word — the button it
              collapses into keeps reading and keeps Stop one tap away. */}
          <button type="button" onClick={close} aria-label="Hide reading controls — keeps reading" className="px-[0.5em] py-[0.375em] text-[0.75em] border-2 border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">
            ×
          </button>
        </div>
  );

  const miniBarEl = (
        /* THE MINI-PLAYER (DR-0633; "It is like a radio in the background").
           On every tab while the Word is playing: show the text, back a
           paragraph, play / pause, forward a paragraph, and the full panel.
           Icon-first so it fits at 320 px without reaching the Feedback
           button on the left or the Give button above. */
        <div data-testid="reader-mini-bar" role="group" aria-label="Now reading" className={docked ? 'flex items-center gap-[4px]' : 'ts-chrome-region flex items-center gap-[0.25rem] bg-white border-2 border-[#1A1815] rounded-full shadow-lg p-[0.125rem] pl-[0.25rem]'}>
          {/* DOCKED (DR-0716): the same five controls as square bar buttons
              in the text-size family, a word under each icon, 44px floors. */}
          {/* FOLLOW, AS A WORD AND A FILL (DR-0659). Three states, each said:
              "Following" (filled, pressed) — the page keeps the spoken
              sentence in view; "Follow" (outlined) — the sentence is lit but
              the page stays put, tap to follow again; "Text" — the words are
              on another page, tap to open them. The orange ring is only the
              focus ring (a remote's D-pad needs it), never the state. */}
          <button type="button" onClick={onFollowButton} data-testid="reader-show-text" data-state={!textHere ? 'elsewhere' : following ? 'following' : 'not-following'}
            aria-pressed={textHere ? following : undefined}
            aria-label={!textHere ? 'Show the text being read' : following ? 'Following the voice — tap to stop the page moving' : 'Not following — tap to follow the voice'}
            title={!textHere ? 'Show the text being read' : following ? 'Following the voice' : 'Follow the voice'}
            className={docked ? (textHere && following ? DOCK_BTN_ON : DOCK_BTN) : `h-10 min-w-10 px-2 rounded-full flex items-center justify-center gap-1 text-xs uppercase tracking-wider font-semibold focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] ${textHere && following ? 'bg-[#1A1815] text-white hover:bg-[#B85838]' : 'text-[#1A1815] hover:bg-[#1A1815] hover:text-white'}`}>
            {docked ? (
              <><span aria-hidden="true" className={DOCK_ICON}><UiIcon name="book" /></span><span className={DOCK_LABEL}>{!textHere ? 'Text' : following ? 'Following' : 'Follow'}</span></>
            ) : (
              <><UiIcon name="book" /><span className="hidden min-[360px]:inline">{!textHere ? 'Text' : following ? 'Following' : 'Follow'}</span></>
            )}
          </button>
          {canJump && (
            <button type="button" onClick={() => jumpParagraph(-1)} data-testid="reader-mini-back" aria-label="Back a paragraph" title="Back a paragraph" className={docked ? DOCK_BTN : 'h-10 w-10 rounded-full flex items-center justify-center text-[#1A1815] text-sm font-semibold hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-[#B85838]'}>{docked ? <><span aria-hidden="true" className={DOCK_ICON}>↩¶</span><span className={DOCK_LABEL}>Back</span></> : '↩¶'}</button>
          )}
          <button type="button" onClick={isPaused ? resume : pause} data-testid="reader-mini-playpause" aria-label={isPaused ? 'Play' : 'Pause'} title={isPaused ? 'Play' : 'Pause'} className={docked ? DOCK_BTN : 'h-10 w-10 rounded-full flex items-center justify-center bg-[#1A1815] text-white text-sm font-semibold hover:bg-[#B85838] focus:outline focus:outline-2 focus:outline-[#B85838]'}>{docked ? <><span aria-hidden="true" className={DOCK_ICON}>{isPaused ? '▶' : '❚❚'}</span><span className={DOCK_LABEL}>{isPaused ? 'Play' : 'Pause'}</span></> : (isPaused ? '▶' : '❚❚')}</button>
          {canJump && (
            <button type="button" onClick={() => jumpParagraph(1)} data-testid="reader-mini-forward" aria-label="Forward a paragraph" title="Forward a paragraph" className={docked ? DOCK_BTN : 'h-10 w-10 rounded-full flex items-center justify-center text-[#1A1815] text-sm font-semibold hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-[#B85838]'}>{docked ? <><span aria-hidden="true" className={DOCK_ICON}>↪¶</span><span className={DOCK_LABEL}>Next</span></> : '↪¶'}</button>
          )}
          <button type="button" onClick={popOut} data-testid="reader-mini-pop-out" aria-label="Pop out — a reader window you can move" title="Pop out" className={docked ? `${DOCK_BTN} max-[399.98px]:!hidden` : 'hidden min-[400px]:flex h-10 w-10 rounded-full items-center justify-center text-[#1A1815] text-base font-semibold hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-[#B85838]'}>{docked ? <><span aria-hidden="true" className={DOCK_ICON}>⧉</span><span className={DOCK_LABEL}>Window</span></> : '⧉'}</button>
          {fab}
        </div>
  );

  // THE RAILS STAND BESIDE THE WORD, NOT ON EVERY PAGE. A read target (a
  // lesson on screen), an open reader or a live reading brings them; the
  // Create station, the Learn tree and every other page keep their full
  // width and the ordinary button. The CI layout probe caught the first cut
  // squeezing the Create station to 512px on a 960px TV with nobody reading.
  const railsOn = controller === 'sides' && !fullScreen && (!!target || isOpen || isReading);
  // <main> makes room for the rails while they are on (index.css), so the
  // Word narrows between them instead of being covered at its edges.
  useEffect(() => {
    const d = typeof document !== 'undefined' ? document : null;
    markRails(d, railsOn && supported && !floatState.floating);
    return () => markRails(d, false);
  }, [railsOn, supported, floatState.floating]);

  // THE SIDE BUTTONS (DR-0800). Darrell on the Firestick: "the user just needs
  // the functions to look like the buttons below... just the missing ones...
  // in the small side spaces... until we say full screen." So each rail
  // control is one bottom-bar button — the same DOCK_BTN square, an icon and
  // ONE word — and a control with more than two settings cycles: the word IS
  // the setting it is on, a tap moves to the next, which is what a remote's
  // D-pad can drive. lib/reader-controller.js decides WHICH ids stand here
  // (that side's functions minus everything the bar already carries); this
  // decides what each one looks like and does. The tall panel is untouched:
  // every chip, list and line of prose still lives there for a mouse.
  const railSpec = (id) => {
    const levels = (target && target.setLevel && Array.isArray(target.levels) && target.levels.length > 0) ? target.levels : null;
    const themeNow = THEMES.find((t) => t.key === theme) || THEMES[0];
    const rateNow = RATE_STEPS.find((s) => Math.abs(rate - s.value) < 0.001) || RATE_STEPS[0];
    const usable = catalog.filter((c) => c.usable);
    const voiceNow = usable.find((c) => c.id === voiceId) || usable[0];
    const offlineReady = !!(target && usesNasVoice && typeof saveForListening === 'function');
    switch (id) {
      case 'level':
        if (!levels) return null;
        return {
          icon: <UiIcon name="users" />,
          word: railWord((levels.find((b) => b.id === target.level) || levels[0]).label),
          title: 'Who is learning — tap for the next one; the reading keeps its place',
          onClick: () => pickLevel(nextInCycle(levels.map((b) => b.id), target.level)),
        };
      case 'start':
        if (!target || isReading) return null;
        return { icon: '▶', word: 'Start', title: `Read ${target.label} from the beginning`, onClick: () => readTargetNow(target, { startSentence: 0 }) };
      case 'resume':
        if (!target || !resumeOffer || isReading) return null;
        return { icon: '▶', word: 'Resume', title: resumeOffer.label, onClick: () => readTargetNow(target, resumeOffer.opts) };
      case 'tap':
        if (isReading) return null;
        return { icon: <UiIcon name="pin" />, word: armed ? 'Cancel' : 'Tap', on: armed, title: armed ? 'Now tap the word to start from — or tap here to stand down' : 'Start where I tap: the next word you tap is where reading begins', onClick: () => setArmed(!armed) };
      case 'stop':
        if (!isReading) return null;
        return { icon: '⏹', word: 'Stop', title: 'Stop reading', onClick: stopAll };
      case 'talk':
        return { icon: <UiIcon name="volume" />, word: talking ? 'Thinking' : 'Talk', disabled: talking, title: 'Talk about this — Ari says what is on this screen', onClick: talkAbout };
      case 'awake':
        if (!awake.supported) return null;
        return { icon: '◎', word: awake.enabled ? 'Screen on' : 'Screen off', on: awake.enabled, title: 'Keep the screen on while it reads', onClick: () => awake.setEnabled(!awake.enabled) };
      case 'panel':
        return { icon: '⇕', word: 'Panel', title: controllerToggleTitle(controller), onClick: flipController };
      case 'pointer':
        // DR-0802. Off by default because a Silk browser drives a pointer of
        // its own and two would fight; on, the D-pad moves ours and OK clicks.
        return { icon: '◉', word: pointerOn ? 'Pointer on' : 'Pointer', on: pointerOn, title: pointerOn ? 'The pointer is on: the arrows move it, OK presses what is under it, Back puts it away' : 'Show a pointer the remote can move, for a screen with no pointer of its own', onClick: flipPointer };
      case 'full':
        return { icon: '⤢', word: 'Full', title: 'Full screen — only the Word and the voice; Back, Esc or the corner mark brings the controls back', onClick: goFullScreen };
      case 'speed':
        return { icon: '⏱', word: rateNow.label, title: `Speed: ${rate.toFixed(1)}× — tap for the next`, onClick: () => setRate((RATE_STEPS.find((s) => s.value === nextInCycle(RATE_STEPS.map((s2) => s2.value), rateNow.value)) || RATE_STEPS[0]).value) };
      case 'pitch': {
        // THE SOUND OF THIS VOICE (DR-0801). One button, five named steps, the
        // word IS the step. The pitch is kept per voice, so picking a voice
        // brings its own sound back.
        const step = pitchStep(pitch);
        return { icon: '◢', word: step.label, title: `${step.name} — tap for the next; kept for this voice`, onClick: stepPitch };
      }
      case 'voice':
        if (usable.length < 2 || !voiceNow) return null;
        return { icon: <UiIcon name="volume" />, word: railWord(voiceNow.label), title: `Voice: ${voiceNow.label} — tap for the next`, onClick: () => setVoiceId(nextInCycle(usable.map((c) => c.id), voiceNow.id)) };
      case 'colors': if (themesForScope().length < 2) return null; // one look, no switch
        return { icon: '◐', word: railWord(themeNow.label), title: `Colors: ${themeNow.label} — tap for the next; dark reads easier at night`, onClick: () => setTheme(nextInCycle(themesForScope().map((t) => t.key), themeNow.key)) };
      case 'highlight':
        return { icon: '▮', word: followPrefs.highlight === 'off' ? 'No light' : 'Lit', on: followPrefs.highlight !== 'off', title: 'Light the sentence being read', onClick: () => setHighlight(followPrefs.highlight === 'off' ? 'sentence' : 'off') };
      case 'place':
        return { icon: '↕', word: followPrefs.place === 'centre' ? 'Centre' : 'Top', title: 'Where the spoken sentence sits on the screen', onClick: () => setPlace(followPrefs.place === 'centre' ? 'top' : 'centre') };
      case 'word':
        return { icon: <UiIcon name="book" />, word: showWord ? 'Word on' : 'Word off', on: showWord, title: showWord ? 'Hide the Word — read without the verses open' : 'Show the Word — open every verse', onClick: toggleShowTheWord };
      case 'offline':
        if (!offlineReady) return null;
        return { icon: '⤓', word: 'Keep', title: `Save ${target.label} for listening offline`, onClick: saveOffline };
      default:
        return null;
    }
  };
  const RailButton = ({ id }) => {
    const spec = railSpec(id);
    if (!spec) return null;
    return (
      <button type="button" onClick={spec.onClick} disabled={spec.disabled} data-testid={`reader-rail-${id}`} title={spec.title} aria-label={spec.title}
        aria-pressed={typeof spec.on === 'boolean' ? spec.on : undefined}
        className={`${spec.on ? DOCK_BTN_ON : DOCK_BTN} w-full disabled:opacity-50 focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]`}>
        <span aria-hidden="true" className={DOCK_ICON}>{spec.icon}</span>
        <span className={DOCK_LABEL}>{spec.word}</span>
      </button>
    );
  };

  // THE PANEL'S TWO HALVES (DR-0785). The same JSX in both shapes: stacked in
  // the corner column (tall), or one on each side of the Word (sides). Written
  // as functions so a half is only evaluated where it is rendered.
  const renderRailLeft = () => (
    <>
          <div className="flex items-baseline justify-between mb-[0.75em]">
            <div>
              <div className="text-[0.5625em] uppercase tracking-[0.25em] text-[#B85838] font-semibold">🔊 Read Aloud</div>
              <div className="text-[0.625em] text-[#5A5751]" role="status" aria-live="polite" style={{ fontFamily: '"Fraunces", serif' }}>{armed ? 'Tap any word on the page — reading starts there' : (talking ? 'Ari is looking at this screen…' : (talkSource && !isReading ? talkSource : (isReading && runInfo ? `${statusLabel} — keeps going to the next one` : statusLabel)))}</div>
            </div>
            <div className="flex items-center gap-[0.375em]">
              {/* TOP LIVES IN THE HEADER (Darrell 2026-09-19: "sometimes I can't
                  find the back to the Top button... why?"). He was right and the
                  cause was structural, not his memory. The floating ↑ is hidden
                  whenever this panel is open — it shares a bottom-anchored
                  flex column with the panel and a tall card would push it off
                  the top of the screen — so with the panel open the ONLY way
                  back was ⏮ Top down in the second button row, which on a phone
                  is below the fold of the panel itself. The header never
                  scrolls away, so a Top here is always findable. jumpTop only
                  re-seeks the voice when a reading is actually running, so for
                  a reader using their eyes this is a plain scroll home. */}
              <button type="button" onClick={jumpTop} data-testid="tts-header-top" aria-label="Back to the top of the lesson" title="Back to the top" className="text-[0.625em] uppercase tracking-wider text-[#5A5751] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">↑ Top</button>
              <button type="button" onClick={flipController} data-testid="reader-controller-toggle" aria-label={controllerToggleTitle(controller)} title={controllerToggleTitle(controller)} className="text-[0.625em] uppercase tracking-wider text-[#5A5751] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">{controllerToggleLabel(controller)}</button>
              {isReading && (
                <button type="button" onClick={() => setMinimized(true)} aria-label="Collapse to the reading pill — keeps reading" className="text-[0.625em] uppercase tracking-wider text-[#5A5751] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">⌄ Smaller</button>
              )}
              {controller === 'sides' ? (
                <button type="button" onClick={goFullScreen} data-testid="reader-fullscreen" title="Full screen — only the Word and the voice; Back, Esc or the corner mark brings the controls back" aria-label="Full screen — only the Word and the voice" className="text-[0.625em] uppercase tracking-wider text-[#5A5751] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">⤢ Full screen</button>
              ) : (
              <button type="button" onClick={close} title={isReading ? 'Closes the panel — the reading keeps going' : 'Close'} className="text-[0.625em] uppercase tracking-wider text-[#5A5751] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">× Close</button>
              )}
            </div>
          </div>

          {/* THE NOTICE, IN THE PANEL THE PERSON OPENED — not over the Word.
              role="status" announces it the moment it appears; the door
              (noticeAction, 2026-09-22) is an anchor because this panel is
              mounted on three surfaces with no nav shell to call into. */}
          {notice && (
            <div role="status" data-testid="read-aloud-notice" className="border-2 border-[#B85838] bg-[#FAF8F4] px-[0.5em] py-[0.375em] mb-[0.75em] flex items-start gap-[0.5em]">
              <span className="text-[0.6875em] text-[#1A1815] text-left" style={{ fontFamily: '"Fraunces", serif' }}>{notice}</span>
              {noticeAction?.href && (
                <a
                  href={noticeAction.href}
                  data-testid="read-aloud-notice-action"
                  className="shrink-0 px-[0.625em] py-[0.375em] text-[0.6875em] uppercase tracking-wider border-2 border-[#1A1815] bg-[#1A1815] text-white hover:bg-[#B85838] hover:border-[#B85838] font-semibold whitespace-nowrap focus:outline focus:outline-2 focus:outline-[#B85838]"
                >{noticeAction.label || 'Open'}</a>
              )}
              <button
                type="button"
                onClick={() => setNotice('')}
                aria-label="Dismiss this message"
                data-testid="read-aloud-notice-dismiss"
                className="shrink-0 px-[0.5em] py-[0.25em] text-[0.75em] border-2 border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
              >×</button>
            </div>
          )}
          {/* SAID WHERE IT IS SEEN: while the phone's own voice is reading, the
              one fact that matters most on a phone is that it will stop if
              they switch apps. Not a popup — a line in the panel they opened. */}
          {isReading && audioVoice === 'device' && (
            <div data-testid="reader-device-voice-warning" className="text-[0.625em] text-[#1A1815] border-l-4 border-[#B85838] pl-[0.5em] mb-[0.75em]" style={{ fontFamily: '"Fraunces", serif' }}>
              {BACKGROUND_LINES.device}
            </div>
          )}
          {/* WHO IS LEARNING — the level, switchable from the reader (DR-0426).
              Same row the lesson shows at every stage; a pick mid-read keeps
              the place and resumes in the new words.
              FIRST IN THE PANEL (DR-0717). Darrell 2026-10-01: "In the
              reader.... at the beginning before the lesson starts". It sat
              below Text size, Colors and Follow along, under everything a
              reader scrolls past; it now comes before Keep screen on and the
              Read buttons, so the level is picked and THEN the reading starts. */}
          {target && target.setLevel && Array.isArray(target.levels) && target.levels.length > 0 && (
            <div className="mb-[0.5em]" data-testid="reader-level-control">
              <div className="text-[0.5625em] uppercase tracking-wider text-[#5A5751] mb-[0.25em]">Who is learning?{isReading ? ' — switch and it keeps your place' : ' — sets the words and the pace'}</div>
              <div className="flex flex-wrap gap-[0.25em]" role="radiogroup" aria-label="Who is learning? Sets the words and the pace">
                {target.levels.map((b) => {
                  const on = b.id === target.level;
                  return (
                    <button key={b.id} type="button" role="radio" aria-checked={on} onClick={() => pickLevel(b.id)}
                      className={`px-[0.5em] py-[0.5em] min-h-[2.25em] text-[0.625em] uppercase tracking-wider border focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] ${on ? 'border-[#1A1815] bg-[#1A1815] text-white' : 'border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815]'}`}>
                      {b.label}{b.range ? <span className="opacity-70"> {b.range}</span> : null}
                    </button>
                  );
                })}
              </div>
            </div>
          )}
          {/* THE SCREEN STAYS ON WHILE IT READS (DR-0439) — the per-device switch,
              and the honest line where the browser has no wake lock. */}
          <div className="flex items-center justify-between gap-[0.5em] mb-[0.75em]" data-testid="screen-awake-row">
            <span className="text-[0.625em] text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>{awake.supported ? 'Keeps the screen on while it reads' : NO_WAKE_LOCK_HINT}</span>
            {awake.supported && (
              <button type="button" role="switch" aria-checked={awake.enabled} onClick={() => awake.setEnabled(!awake.enabled)} aria-label="Keep the screen on while reading" className={`px-[0.625em] py-[0.375em] min-h-[2.75em] text-[0.625em] uppercase tracking-wider border-2 font-semibold whitespace-nowrap focus:outline focus:outline-2 focus:outline-[#B85838] ${awake.enabled ? 'border-[#1A1815] bg-[#1A1815] text-white' : 'border-[#E8E4DC] text-[#5A5751]'}`}>{awake.enabled ? 'On' : 'Off'}</button>
            )}
          </div>
          <div className="grid grid-cols-3 gap-[0.25em] mb-[0.75em]">
            {lessonHolds(target, isReading) ? <LessonRemote target={target} /> : !isReading ? (
              <>
                {/* One full piece, start to finish — primary when a surface has
                    registered its reading (the open lesson). Never the page mix. */}
                {/* FROM THE BEGINNING — the first choice, always (DR-0702):
                    "start to finish" means the top. Where the reader left off
                    is its own button just below, and only when there is one. */}
                {target && (
                  <button type="button" data-testid="reader-read-target" onClick={() => { noteUse('reader.read'); readTargetNow(target, { startSentence: 0 }); }} className="col-span-3 bg-[#5A6E3D] text-white px-[0.75em] py-[0.625em] text-[0.75em] uppercase tracking-wider font-semibold hover:bg-[#B85838] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">▶ Read {target.label} — start to finish</button>
                )}
                {/* RESUME — where this reading was left, said in paragraphs. */}
                {target && resumeOffer && (
                  <button type="button" data-testid="reader-resume" onClick={() => readTargetNow(target, resumeOffer.opts)} className="col-span-3 border-2 border-[#5A6E3D] text-[#1A1815] px-[0.75em] py-[0.625em] text-[0.75em] uppercase tracking-wider font-semibold hover:bg-[#5A6E3D] hover:text-white focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">▶ {resumeOffer.label}</button>
                )}
                {/* START AT ANY PARAGRAPH — listed on request, because listing
                    means laying the whole piece out first. */}
                {target && !isReadDoor(target) && (pickList && pickList.owner === target.owner && pickList.labels.length ? (
                  <label className="col-span-3 block">
                    <span className="block text-[0.5625em] uppercase tracking-wider text-[#5A5751] mb-[0.25em]">Start at</span>
                    <select data-testid="reader-start-at" aria-label="Start reading at this paragraph" className={selectClass} value="" onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n)) readTargetNow(target, { startSentence: n }); }}>
                      <option value="" disabled>Pick a paragraph…</option>
                      {pickList.labels.map((l) => <option key={l.index} value={l.sentence}>{l.label}</option>)}
                    </select>
                  </label>
                ) : (
                  <button type="button" data-testid="reader-start-at-open" onClick={() => listParagraphs(target)} className="col-span-3 border border-[#1A1815] text-[#1A1815] px-[0.75em] py-[0.625em] text-[0.75em] uppercase tracking-wider font-semibold hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">Start at a paragraph…</button>
                ))}
                <button type="button" onClick={start} className={`col-span-3 px-[0.75em] py-[0.625em] text-[0.75em] uppercase tracking-wider font-semibold focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] ${target ? 'border border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-white' : 'bg-[#1A1815] text-white hover:bg-[#B85838]'}`}>▶ Read this page</button>
                {/* START WHERE I TAP — arm, then the next tap on the page picks
                    the word reading begins from (Esc or Cancel to stand down). */}
                {!armed ? (
                  <button type="button" onClick={() => setArmed(true)} className="col-span-3 flex items-center justify-center gap-[0.375em] border border-[#1A1815] text-[#1A1815] px-[0.75em] py-[0.625em] text-[0.75em] uppercase tracking-wider font-semibold hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]"><UiIcon name="pin" /> Start where I tap</button>
                ) : (
                  <button type="button" onClick={() => setArmed(false)} className="col-span-3 bg-[#B85838] text-white px-[0.75em] py-[0.625em] text-[0.75em] uppercase tracking-wider font-semibold focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#1A1815]">Now tap the word to start from — or Cancel</button>
                )}
                {/* TALK ABOUT THIS — Ari explains the current screen (its real
                    numbers, or what the tab is), spoken in the chosen voice. */}
                <button type="button" onClick={talkAbout} disabled={talking} className="col-span-3 flex items-center justify-center gap-[0.375em] border border-[#B85838] text-[#B85838] px-[0.75em] py-[0.625em] text-[0.75em] uppercase tracking-wider font-semibold hover:bg-[#B85838] hover:text-white disabled:opacity-50 focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]"><UiIcon name="volume" /> {talking ? 'Thinking…' : 'Talk about this'}</button>
                <button type="button" onClick={popOut} data-testid="reader-pop-out" aria-label="Pop out — a reader window you can move" className="col-span-3 flex items-center justify-center gap-[0.375em] border-2 border-[#1A1815] text-[#1A1815] px-[0.75em] py-[0.625em] min-h-[2.75em] text-[0.75em] uppercase tracking-wider font-semibold hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">⧉ Pop out</button><button type="button" onClick={close} data-testid="reader-close-middle" title={isReading ? 'Closes the panel — the reading keeps going' : 'Close'} aria-label={isReading ? 'Close the panel — the reading keeps going' : 'Close the reader panel'} className="col-span-3 flex items-center justify-center gap-[0.375em] border border-[#E8E4DC] text-[#1A1815] px-[0.75em] py-[0.625em] min-h-[2.75em] text-[0.75em] uppercase tracking-wider font-semibold hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">× Close{isReading ? ' — keeps reading' : ''}</button>{/* DR-1680: a second close where the thumb already is (Darrell 2026-11-26: "put a close button in the middle of the screen... less stressful close") */}
              </>
            ) : (
              <>
                <button type="button" onClick={isPaused ? resume : pause} className="bg-[#1A1815] text-white px-[0.5em] py-[0.625em] min-h-[2.75em] text-[0.75em] uppercase tracking-wider font-semibold hover:bg-[#B85838] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">{isPaused ? '▶ Resume' : '⏸ Pause'}</button>
                <button type="button" onClick={stopAll} className="col-span-2 border border-[#1A1815] text-[#1A1815] px-[0.5em] py-[0.625em] min-h-[2.75em] text-[0.75em] uppercase tracking-wider hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">⏹ Stop</button>
                <button type="button" onClick={popOut} data-testid="reader-pop-out" aria-label="Pop out — a reader window you can move" className="col-span-3 flex items-center justify-center gap-[0.375em] border-2 border-[#1A1815] text-[#1A1815] px-[0.75em] py-[0.625em] min-h-[2.75em] text-[0.75em] uppercase tracking-wider font-semibold hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">⧉ Pop out</button><button type="button" onClick={close} data-testid="reader-close-middle" title={isReading ? 'Closes the panel — the reading keeps going' : 'Close'} aria-label={isReading ? 'Close the panel — the reading keeps going' : 'Close the reader panel'} className="col-span-3 flex items-center justify-center gap-[0.375em] border border-[#E8E4DC] text-[#1A1815] px-[0.75em] py-[0.625em] min-h-[2.75em] text-[0.75em] uppercase tracking-wider font-semibold hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">× Close{isReading ? ' — keeps reading' : ''}</button>{/* DR-1680: a second close where the thumb already is (Darrell 2026-11-26: "put a close button in the middle of the screen... less stressful close") */}
                {/* Move by the unit a listener thinks in: re-listen the
                    paragraph just heard (again = further back), skip the next,
                    or start the whole reading over from the top. */}
                {canJump && (
                  <>
                    <button type="button" onClick={() => jumpParagraph(-1)} aria-label="Back — re-listen this paragraph; tap again for the one before" className="border border-[#E8E4DC] text-[#5A5751] px-[0.5em] py-[0.625em] min-h-[2.75em] text-[0.6875em] uppercase tracking-wider hover:border-[#1A1815] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">↩¶ Back</button>
                    <button type="button" onClick={() => jumpParagraph(1)} aria-label="Forward — skip to the next paragraph" className="border border-[#E8E4DC] text-[#5A5751] px-[0.5em] py-[0.625em] min-h-[2.75em] text-[0.6875em] uppercase tracking-wider hover:border-[#1A1815] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">↪¶ Next</button>
                    <button type="button" onClick={jumpTop} aria-label="Back to the top — and if a reading is running, it starts again from the first line" className="border border-[#E8E4DC] text-[#5A5751] px-[0.5em] py-[0.625em] min-h-[2.75em] text-[0.6875em] uppercase tracking-wider hover:border-[#1A1815] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]">⏮ Top</button>
                    {(() => {
                      const paras = readingParagraphs();
                      if (paras.length < 2) return null;
                      const cur = currentParagraph();
                      return (
                        <label className="col-span-3 block">
                          <span className="block text-[0.5625em] uppercase tracking-wider text-[#5A5751] mb-[0.25em]">Go to{cur >= 0 ? ` — now paragraph ${cur + 1} of ${paras.length}` : ''}</span>
                          <select data-testid="reader-go-to" aria-label="Jump the reading to this paragraph" className={selectClass} value="" onChange={(e) => { const n = Number(e.target.value); if (Number.isFinite(n)) jumpToSegment(n); }}>
                            <option value="" disabled>Pick a paragraph…</option>
                            {paras.map((l) => <option key={l.index} value={l.sentence}>{l.label}</option>)}
                          </select>
                        </label>
                      );
                    })()}
                  </>
                )}
              </>
            )}
          </div>

    </>
  );
  const renderRailRight = () => (
    <>
          {/* HOW IT LOOKS — text size and theme, reachable while READING (DR-0524).
              Darrell, on his phone in L179: "Can't change the text side nor etc
              on o cellphone reader fix it." Both controls existed only in the
              header's comfort row, which the header HIDEAWAY unmounts — and
              measured at 360px mid-lesson, header tucked away, Normal size:
              ZERO text-size controls in the DOM. (With the header open there
              are five, on screen, because the header is sticky; the first
              reading of this got that backwards and a measurement fixed it.)
              Theme rides along because reading at night is precisely when a
              person reaches for Midnight.

              FIRST among the settings on purpose: it is the one he went looking
              for and did not find, so it does not go below Speed and Voice.

              RE-RENDERED, NOT IMPORTED, for the reason the Show-the-Word comment
              below records: TextSizeControl sizes its labels in fixed px and its
              panel box in rem, and this panel is deliberately em-sized so its
              chrome rides the CAPPED chrome multiplier. Importing it would break
              at A+++/A44, which is the exact defect that comment exists about.
              The STORES are shared (text-size.js / theme-css.js), so this and
              the header are one switch -- there is no second source of truth. */}
          <div className="mb-[0.5em]" data-testid="reader-look-and-feel">
            <div className="text-[0.5625em] uppercase tracking-wider text-[#5A5751] mb-[0.25em]">Text size — make the words bigger</div>
            <div className="grid grid-cols-5 gap-[0.25em]" role="group" aria-label="Text size — make reading text larger" data-testid="reader-text-size">
              {textSizeSteps.map((st) => {
                const on = textSize === st.key;
                return (
                  <button
                    key={st.key}
                    type="button"
                    onClick={() => { noteUse('textsize.change'); setTextSizeKey(st.key); }}
                    aria-pressed={on}
                    aria-label={`${st.name} text size${on ? ' (current)' : ''}`}
                    title={`${st.name} text`}
                    className={`px-[0.25em] py-[0.5em] min-h-[2.25em] text-[0.625em] font-semibold leading-none border focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] ${on ? 'border-[#1A1815] bg-[#1A1815] text-white' : 'border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815]'}`}
                  >{st.label}</button>
                );
              })}
            </div>
            <div className="text-[0.5625em] uppercase tracking-wider text-[#5A5751] mt-[0.5em] mb-[0.25em]">Colors — dark for night reading</div>
            <div className="flex flex-wrap items-center gap-[0.375em]" role="group" aria-label="Theme selector" data-testid="reader-theme">
              {themesForScope().map((t) => (
                <button
                  key={t.key}
                  type="button"
                  onClick={() => setTheme(t.key)}
                  aria-pressed={theme === t.key}
                  aria-label={`${t.label} theme${theme === t.key ? ' (currently selected)' : ''}`}
                  title={t.label}
                  className={`w-[1.75em] h-[1.75em] rounded-full transition-all focus:outline focus:outline-2 focus:outline-[#B85838] ${theme === t.key ? 'ring-2 ring-[#B85838] ring-offset-1 scale-110' : 'opacity-70 hover:opacity-100 hover:scale-105'}`}
                  style={{ backgroundColor: t.color, border: `1.5px solid ${t.border}` }}
                />
              ))}
            </div>
            <BrowserDarkNote theme={theme} />
          </div>

          {/* FOLLOW ALONG (DR-0659; Darrell: "Still need the reader to keep up
              with the sentence when users want to... do we have all options?").
              The listener's choices, kept on this device. "Follow the voice"
              is the same choice as the mini-bar's Following button. */}
          <div className="mb-[0.5em]" data-testid="reader-follow-options" role="group" aria-label="Follow along">
            <div className="text-[0.5625em] uppercase tracking-wider text-[#5A5751] mb-[0.25em]">Follow along</div>
            <button type="button" onClick={() => setFollow(!followPrefs.follow)} aria-pressed={followPrefs.follow} data-testid="reader-follow-toggle"
              className={`w-full mb-[0.375em] px-[0.5em] py-[0.375em] min-h-[2.75em] text-[0.6875em] uppercase tracking-wider font-semibold border-2 text-left focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] ${followPrefs.follow ? 'border-[#1A1815] bg-[#1A1815] text-white' : 'border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815]'}`}>
              Follow the voice: {followPrefs.follow ? 'On — the page keeps the sentence in view' : 'Off — the page stays where you put it'}
            </button>
            <div className="flex flex-wrap items-center gap-[0.25em] mb-[0.25em]" role="group" aria-label="Highlight">
              <span className="text-[0.5625em] uppercase tracking-wider text-[#5A5751] mr-[0.25em]">Highlight</span>
              {[['sentence', 'The sentence'], ['off', 'Off']].map(([v, label]) => (
                <button key={v} type="button" onClick={() => setHighlight(v)} aria-pressed={followPrefs.highlight === v} data-testid={`reader-highlight-${v}`}
                  className={`px-[0.5em] py-[0.375em] min-h-[2.25em] text-[0.625em] font-semibold border focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] ${followPrefs.highlight === v ? 'border-[#1A1815] bg-[#1A1815] text-white' : 'border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815]'}`}>{label}</button>
              ))}
            </div>
            <div className="flex flex-wrap items-center gap-[0.25em]" role="group" aria-label="Where the sentence sits on the screen">
              <span className="text-[0.5625em] uppercase tracking-wider text-[#5A5751] mr-[0.25em]">Sentence sits</span>
              {[['top', 'Top of the screen'], ['centre', 'Centre']].map(([v, label]) => (
                <button key={v} type="button" onClick={() => setPlace(v)} aria-pressed={followPrefs.place === v} data-testid={`reader-place-${v}`}
                  className={`px-[0.5em] py-[0.375em] min-h-[2.25em] text-[0.625em] font-semibold border focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] ${followPrefs.place === v ? 'border-[#1A1815] bg-[#1A1815] text-white' : 'border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815]'}`}>{label}</button>
              ))}
            </div>
          </div>

          {/* ON THIS DEVICE (DR-0659; Darrell: "Can't we give everything it
              needs for quality without needing to reconnect with the nas?").
              Says plainly whether this lesson is kept here, and saves it. */}
          {target && usesNasVoice && typeof saveForListening === 'function' && (() => {
            const note = offlineNote && offlineNote.owner === target.owner ? offlineNote : null;
            const whole = note && !note.unknown && note.total > 0 && note.saved === note.total;
            const line = !note || note.unknown
              ? 'Not saved on this device yet — it needs the NAS to play.'
              : note.running
                ? `Saving for listening offline: ${formatSaved(note)}`
                : whole
                  ? `The whole ${target.label.replace(/^this /, '')} is on this device (${formatSaved(note)}) — it plays without the NAS.`
                  : `On this device: ${formatSaved(note)}${note.partialRead ? ' of the part being read' : ''} — the rest still needs the NAS.`;
            return (
              <div className="mb-[0.5em]" data-testid="reader-offline" role="group" aria-label="Kept on this device">
                <div className="text-[0.5625em] uppercase tracking-wider text-[#5A5751] mb-[0.25em]">On this device</div>
                <p className="text-[0.625em] text-[#1A1815] mb-[0.375em]" data-testid="reader-offline-status" aria-live="polite" style={{ fontFamily: '"Fraunces", serif' }}>
                  {line}{note && note.failed ? ` ${note.failed} piece${note.failed === 1 ? '' : 's'} could not be fetched; each is asked for again when it is reached.` : ''}
                </p>
                {note && note.running && !isReading ? (
                  <button type="button" onClick={cancelSave} data-testid="reader-offline-cancel" className="px-[0.625em] py-[0.375em] min-h-[2.75em] text-[0.6875em] uppercase tracking-wider border-2 border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">Stop saving</button>
                ) : !whole && !(note && note.running) ? (
                  <button type="button" onClick={saveOffline} data-testid="reader-offline-save" className="w-full px-[0.625em] py-[0.375em] min-h-[2.75em] text-[0.6875em] uppercase tracking-wider font-semibold border-2 border-[#1A1815] text-[#1A1815] hover:bg-[#1A1815] hover:text-white focus:outline focus:outline-2 focus:outline-[#B85838]">
                    Save {target.label} for listening offline
                  </button>
                ) : null}
                <label className="flex flex-wrap items-center gap-[0.375em] mt-[0.375em] text-[0.5625em] text-[#5A5751]">
                  <span>Keep up to</span>
                  <select value={capMb} onChange={(e) => pickCap(Number(e.target.value))} data-testid="reader-offline-cap" aria-label="How much reading voice to keep on this device" className="min-h-[2.25em] border-2 border-[#E8E4DC] bg-white text-[#1A1815] px-[0.25em] focus:outline focus:outline-2 focus:outline-[#B85838]">
                    {CAP_CHOICES_MB.map((mb) => <option key={mb} value={mb}>{mb >= 1000 ? `${mb / 1000} GB` : `${mb} MB`}</option>)}
                  </select>
                  <span>of reading voice{cacheUse != null ? ` · using ${Math.round(cacheUse / (1024 * 1024))} MB` : ''}. The oldest is cleared first.</span>
                </label>
              </div>
            );
          })()}

          {/* SHOW / HIDE THE WORD LIVES WITH THE PLAY CONTROLS (Darrell
              2026-09-14, from the lesson with this panel open: "I want that bar
              to be where the play button is or have the same impact").
              It was a bar in the lesson BODY -- and it is a READING preference,
              so it belongs where the reading is controlled, at the same weight
              as the read buttons rather than buried in the prose above them.
              The STORE is reused, not the component: show-the-word.js is a
              module store, so this button and the in-lesson bar are the same
              switch and can never disagree. It is re-rendered here rather than
              imported because ShowTheWordToggle sizes in rem, and this panel is
              deliberately em-sized so its chrome scales with the capped chrome
              multiplier (see the panel comment above) -- importing it would
              break at A+++/A44, which is the exact defect that comment records. */}
          <button
            type="button" onClick={toggleShowTheWord} aria-pressed={showWord}
            className={`w-full mb-[0.5em] px-[0.75em] py-[0.625em] text-[0.6875em] uppercase tracking-wider font-semibold border focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] ${
              showWord ? 'bg-[#5A6E3D] text-white border-[#5A6E3D]' : 'bg-white text-[#5A6E3D] border-[#5A6E3D] hover:text-[#1A1815] hover:border-[#1A1815]'}`}
          >
            {showWord ? 'Hide the Word — read without the verses open' : 'Show the Word — open every verse'}
          </button>

          <div className="mb-[0.5em]">
            <div className="text-[0.5625em] uppercase tracking-wider text-[#5A5751] mb-[0.25em]">Speed: {rate.toFixed(1)}×</div>
            <div className="grid grid-cols-4 gap-[0.25em]" role="group" aria-label="Reading speed">
              {RATE_STEPS.map((s) => {
                const selected = Math.abs(rate - s.value) < 0.001;
                return (
                  <button
                    key={s.value}
                    type="button"
                    onClick={() => setRate(s.value)}
                    aria-pressed={selected}
                    aria-label={`${s.name} (${s.label})${selected ? ' — current' : ''}`}
                    title={s.name}
                    className={`px-[0.25em] py-[0.5em] text-[0.625em] uppercase tracking-wider border min-h-[2.25em] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] ${selected ? 'border-[#1A1815] bg-[#1A1815] text-white' : 'border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815]'}`}
                  >{s.label}</button>
                );
              })}
            </div>
          </div>

          {/* THE SOUND OF THIS VOICE (DR-0801). Darrell 2026-10-07: "Can we
              choose different male and female voices... different pitches...
              to get a unique voice that has the right sound for each
              individual?" The Web Speech API has no gender field - male and
              female come only from which named voices a device offers, and a
              TV browser offers almost none. Pitch is the lever we own, and
              the engine has carried one all along (the Scripture cast tells
              its characters apart with it); nothing ever exposed a control.
              Kept PER VOICE, so picking a voice brings back the sound shaped
              for it: one engine voice at five pitches is five readers a
              listener can tell apart, with no studio and no 4070. */}
          <div className="mb-[0.5em]" data-testid="reader-pitch">
            <div className="text-[0.5625em] uppercase tracking-wider text-[#5A5751] mb-[0.25em]">The sound of this voice{currentItem && currentItem.label ? ` — kept for ${currentItem.label}` : ''}</div>
            <div className="grid grid-cols-5 gap-[0.25em]" role="group" aria-label="The sound of this voice — how high or low it reads">
              {PITCH_STEPS.map((st) => {
                const on = Math.abs(pitch - st.value) < 0.001;
                return (
                  <button
                    key={st.value}
                    type="button"
                    onClick={() => { noteUse('reader.pitch'); setPitch(st.value); }}
                    aria-pressed={on}
                    aria-label={`${st.name}${on ? ' — current' : ''}`}
                    title={st.name}
                    data-testid={`reader-pitch-${st.label.toLowerCase()}`}
                    className={`px-[0.25em] py-[0.5em] min-h-[2.25em] text-[0.5625em] uppercase tracking-wider border leading-none focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838] ${on ? 'border-[#1A1815] bg-[#1A1815] text-white' : 'border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815]'}`}
                  >{st.label}</button>
                );
              })}
            </div>
          </div>

          {catalog.length > 1 ? (
            <div className="mb-[0.5em]">
              <label htmlFor="tts-voice" className="block text-[0.5625em] uppercase tracking-wider text-[#5A5751] mb-[0.25em]">Voice (used everywhere)</label>
              <select
                id="tts-voice"
                value={voiceId}
                onChange={onVoice}
                className="w-full text-[0.6875em] border border-[#E8E4DC] bg-white text-[#1A1815] px-[0.5em] py-[0.5em] focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]"
              >
                {order.map((g) => (
                  <optgroup key={g} label={g}>
                    {groups[g].map((item) => (
                      <option key={item.id} value={item.id} disabled={!item.usable}>
                        {item.label}{item.ai ? ' · AI' : ''}{item.standIn ? ' (stand-in)' : ''}{!item.usable ? ' — subscriber' : ''}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>
              {/* Every voice of ours, downloaded once and kept (DR-2533). */}
              <details className="mt-[0.5em]" data-testid="reader-voices">
                <summary className="min-h-[44px] flex items-center cursor-pointer text-[0.6875em] font-semibold underline text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">Download voices to this phone</summary>
                <VoiceShelf voiceId={voiceId} onPick={setVoiceId} className="mt-[0.25em]" />
              </details>
              {/* MY VOICE, SAID BEFORE PLAY (DR-0721; Darrell 2026-10-01: "my
                  recorded voice still will not work as my reader voice… why?").
                  Whether his own voice can read now, and if not, why, in one
                  sentence under the list he picks it from. */}
              {myVoice && (myVoice.picked || myVoice.mine) && (
                <p data-testid="my-voice-status" data-status={myVoice.status} role="status"
                  className={`mt-[0.375em] text-[0.5625em] leading-snug ${myVoice.ready ? 'text-[#5A6E3D]' : 'text-[#1A1815]'}`}
                  style={{ fontFamily: '"Fraunces", serif' }}>
                  {myVoice.picked ? myVoice.line : `${myVoice.label} is in this list: pick it to hear lessons in your recorded voice.`}
                </p>
              )}
            </div>
          ) : null}

          <p className="text-[0.5625em] text-[#5A5751] leading-snug" style={{ fontFamily: '"Fraunces", serif' }}>
            {target ? `Read ${target.label} opens every part of that one piece and reads it start to finish — nothing else on the page mixed in. ` : ''}Read this page opens what is collapsed on it and recites it from the top; Start where I tap begins at the word you touch; Talk about this has Ari explain what is on it — all in your chosen voice{currentItem && currentItem.ai ? ' (AI-generated)' : ''}, on every page.
          </p>
          <p className="text-[0.5625em] text-[#5A5751] leading-snug mt-[0.375em]" style={{ fontFamily: '"Fraunces", serif' }}>
            Only <strong>Stop</strong> stops the voice. Close puts this panel away and keeps reading. <span data-testid="reader-background-line">{backgroundLine({ isReading, audioVoice, usesNasVoice, saved: !!(target && offlineNote && offlineNote.owner === target.owner && offlineNote.total > 0 && offlineNote.saved === offlineNote.total && !offlineNote.running) })}</span>
          </p>
          {/* WHAT THE LAST READING DID (DR-0738): one line from the device's
              own trip log, so "it stopped" comes with which voice, which
              sentence, the dark, and the reason — a screenshot is a report. */}
          {!isReading && typeof lastTrip === 'function' && lastTrip() ? (
            <p className="text-[0.5625em] text-[#5A5751] leading-snug mt-[0.375em]" data-testid="reader-last-trip" style={{ fontFamily: '"Fraunces", serif' }}>
              {tripSummary(lastTrip())}
            </p>
          ) : null}
    </>
  );

  return (
    // THE READER MUST OUTRANK A FULL-SCREEN PRESENTING SURFACE.
    //
    // Darrell 2026-08-31, from the live presenter console: "we dont have control
    // over the voice... the controls dont show on the screen to even have a
    // chance of adjustment."
    //
    // This control sat at z-40 while Presenter.jsx paints its console at
    // zIndex 60 and its on-screen presenting mode at zIndex 70. So on exactly
    // the surface that offers a "Read it aloud" button, pressing it started a
    // reading whose voice, speed, pause and stop controls were painted
    // UNDERNEATH the overlay — audible, and unreachable. A speaker standing in
    // front of a room could start the reader and then could not adjust or stop
    // it.
    //
    // 80 is the deliberate slot: above the presenting overlays (60/70) so the
    // reader stays reachable wherever it can be started, and still below the
    // true modal layer — HelpWalkthrough (110), Modal/Lightbox (120) — which
    // must keep covering it.
    <div className="tts-controls fixed bottom-4 right-4 z-[80] print:hidden flex flex-col items-end gap-2">
      {/* THE FAILURE THE ENGINE ALREADY DETECTED, finally shown. Fire TV is the
          case that exposed it: Silk exposes speechSynthesis and
          SpeechSynthesisUtterance, so isTTSSupported() answers true, but the
          device carries no voice engine — getVoices() stays empty, the
          utterance produces no audio, and the watchdog flips `failed`. Every
          piece worked except the last one. role="status" so a screen reader
          announces it, and it sits ABOVE the panel so it cannot be missed. */}
      {/* A NOTICE MAY NOT SIT ON THE WORD (Darrell 2026-09-22): "these types
          of words covering the Word and perspectives being explained are not
          wanted." And 2026-09-23, when the same box came back with an HTTP
          404 in it: "Popup's?!!!" The notice used to be its own floating box
          in this fixed stack, painted over the prose by construction. It is
          no longer rendered here at all: it lives inside the open panel (below,
          under the header), and while the panel is a pill or a button it is a
          small mark on that pill or button. See the panel for the block. */}
      {interrupted && (
        <div role="status" data-testid="reading-interrupted" className="bg-white border-2 border-[#1A1815] shadow-lg px-[0.75em] py-[0.5em] flex items-center flex-wrap justify-end gap-[0.5em]" style={{ fontSize: 'calc(1rem * var(--ts-chrome-scale, 1))' }}>
          <span className="text-[0.75em] text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>The screen went dark and the reading stopped.</span>
          <button type="button" onClick={continueReading} className="px-[0.625em] py-[0.375em] min-h-[2.75em] text-[0.75em] uppercase tracking-wider border-2 border-[#1A1815] bg-[#1A1815] text-white hover:bg-[#B85838] hover:border-[#B85838] font-semibold whitespace-nowrap focus:outline focus:outline-2 focus:outline-[#B85838]">▶ Continue</button>
          <button type="button" onClick={() => setInterrupted(false)} aria-label="Dismiss" className="px-[0.5em] py-[0.375em] text-[0.75em] border-2 border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">×</button>
        </div>
      )}
      {offersReturn(ret) && (
        <div role="status" data-testid="reading-way-back" className="bg-white border-2 border-[#1A1815] shadow-lg px-[0.75em] py-[0.5em] flex items-center flex-wrap justify-end gap-[0.5em]" style={{ fontSize: 'calc(1rem * var(--ts-chrome-scale, 1))' }}>
          <span className="text-[0.75em] text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>{returnLabel(ret)}</span>
          <button type="button" onClick={takeMeBack} data-testid="reading-way-back-go" className="px-[0.625em] py-[0.375em] min-h-[2.75em] text-[0.75em] uppercase tracking-wider border-2 border-[#1A1815] bg-[#1A1815] text-white hover:bg-[#B85838] hover:border-[#B85838] font-semibold whitespace-nowrap focus:outline focus:outline-2 focus:outline-[#B85838]">↩ Take me back</button>
          <button type="button" onClick={() => setRet(RETURN_IDLE)} aria-label="Dismiss" className="px-[0.5em] py-[0.375em] text-[0.75em] border-2 border-[#E8E4DC] text-[#5A5751] hover:border-[#1A1815] hover:text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">×</button>
        </div>
      )}
      {scrollTopBtn}
      {!docked && backToVoice}
      {floatEl}
      {supported && !floatState.floating && (railsOn ? null : isOpen && minimized && live ? (docked ? null : pillEl)
      : isOpen ? (
        /* THE PANEL IS CHROME, NOT READING TEXT (Pattern 2b; Darrell 2026-07-27:
           "The sizes of text makes the talk section not useful" — at A+++/A44
           the rem-based labels ballooned inside the fixed 260px box: buttons
           wrapped to three lines, the five speed chips crushed together, and
           the panel clipped off-screen). Fix, same law as the collapsed FAB's
           ts-chrome-region: the panel's font-size is the CAPPED chrome size
           (1rem × --ts-chrome-scale = the capped chrome multiplier — ~1.1x at
           A+++, ~1.4x at A44, exactly 1x at Normal), and EVERYTHING inside is
           sized in em so text, padding, and the box grow together, bounded.
           Width is em too (16.25em = 260px at Normal) so the panel widens in
           step with its own capped text; max-h + scroll keep it on-screen at
           any size instead of clipping controls off the top. */
        <div
          data-testid="reader-panel"
          data-layout="tall"
          className="bg-white border-2 border-[#1A1815] p-[0.75em] shadow-lg w-[16.25em] max-w-[calc(100vw-2rem)] max-h-[calc(100dvh-7rem)] overflow-y-auto"
          style={{ fontSize: 'calc(1rem * var(--ts-chrome-scale, 1))' }}
        >
          {renderRailLeft()}
          {renderRailRight()}
        </div>
      ) : docked ? null : live ? miniBarEl : (
        <div className="flex items-end gap-2" data-testid="reader-idle-row">
          <TextSizeQuick dim={!revealFab} />
          {fab}
        </div>
      ))}
      {/* A- / A+ with the reader closed on a device that cannot speak (DR-0724).
          In the bottom bar (DR-0716) the bar carries text size itself. */}
      {!supported && !isOpen && !docked && <TextSizeQuick dim={!revealFab} />}
      {/* THE BAR TAKES THE READER (DR-0716): the button, the mini-bar and
          the pill render in the bottom bar's slot, where nothing covers
          the Word. The open panel above stays a panel. The wrapper keeps
          .tts-controls so the reading engine still counts it as the
          reader's own chrome (never read aloud, never a tap-to-start). */}
      {/* THE RAILS: the bottom bar's own buttons, standing up the two sides of
          the Word (DR-0785, re-cut DR-0800). Only what the bar does not have. */}
      {supported && !floatState.floating && railsOn && typeof document !== 'undefined' && createPortal(
        <div className="tts-controls print:hidden" data-testid="reader-rails" data-layout="sides" style={{ fontSize: 'calc(1rem * var(--ts-chrome-scale, 1))' }}>
          <div data-testid="reader-rail-left" role="group" aria-label="Reading controls — the voice" className="fixed top-2 bottom-14 left-2 z-[80] overflow-y-auto flex flex-col items-stretch gap-[4px]" style={{ width: railWidth() }}>
            {railButtonIds('left').map((id) => <RailButton key={id} id={id} />)}
          </div>
          <div data-testid="reader-rail-right" role="group" aria-label="Reading controls — how it sounds and looks" className="fixed top-2 bottom-14 right-2 z-[80] overflow-y-auto flex flex-col items-stretch gap-[4px]" style={{ width: railWidth() }}>
            {railButtonIds('right').map((id) => <RailButton key={id} id={id} />)}
          </div>
        </div>,
        document.body,
      )}
      {/* THE POINTER A REMOTE MOVES (DR-0802). Draws nothing until it is
          switched on AND woken, so every other device pays nothing. */}
      <RemotePointer on={pointerOn} />
      {/* FULL SCREEN: only the Word and the voice. A faint mark brings the controls back. */}
      {fullScreen && typeof document !== 'undefined' && createPortal(
        <button type="button" onClick={leaveFullScreen} data-testid="reader-fullscreen-exit" aria-label="Show the controls again" title="Show the controls again (Back or Esc also does)" className="tts-controls fixed top-2 right-2 z-[80] opacity-40 hover:opacity-100 focus:opacity-100 px-[0.5em] py-[0.25em] text-[0.625em] uppercase tracking-wider border-2 border-[#1A1815] bg-white text-[#1A1815] print:hidden focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]" style={{ fontSize: 'calc(1rem * var(--ts-chrome-scale, 1))' }}>⤡ Controls</button>,
        document.body,
      )}
      {docked && createPortal(
        <div className="tts-controls tts-docked flex items-center gap-[4px]" data-testid="reader-docked">
          {backToVoice}
          {supported && !floatState.floating && (isOpen && minimized && live ? pillEl : isOpen ? null : live ? miniBarEl : fab)}
        </div>,
        dockSlot,
      )}
    </div>
  );
}