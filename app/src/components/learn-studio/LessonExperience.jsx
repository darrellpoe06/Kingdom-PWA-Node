// =============================================================================
// Lesson Experience — PRIVATE PROTOTYPE, ONE lesson only (Darrell, 2026-11-25).
// =============================================================================
// "I want the actual lesson experience to combine YouTube, a beautifully
// illustrated digital book and an audiobook... four modes: Watch, Read,
// Listen, Study... build ONE complete lesson as a private prototype for my
// approval before expanding across all 994 lessons."
//
// What this reuses, on purpose, so nothing new is invented or paid for:
//   - the SAME 150 approved cinematic images (no new art, no new video)
//   - lib/tts.js's createBrowserTTS -- the same production speech engine
//     already driving Listen/Read-to-me everywhere else in the app (no new
//     audio, no new paid narration)
//   - the lesson's OWN words, verbatim, at every reading level -- nothing
//     summarized, shortened or rewritten
//
// Gated to ONE lesson id (PROTOTYPE_LESSON_ID) and rendered only from a
// button this file itself adds nowhere near the existing Read/Listen/chip
// wiring -- LearnStudio.jsx and LearnStudioPreview.jsx's tested, deployed
// hand-off are untouched. This is additive and removable with one import.
// =============================================================================
import React, { useEffect, useMemo, useRef, useState, useCallback } from 'react';
import { useReadingClock } from '../../lib/reading-clock.js';
import { readingReached } from '../../lib/test-integrity.js';
import { createBrowserTTS, segmentText } from '../../lib/tts.js';
import { useLessonSpeed, giveSpeed, speedLabelFor } from './lesson-speed.js';
import { useLessonBackground, paragraphStep } from './lesson-background.js'; // the lock screen + screen-off playback (DR-1705)
import { mapSegmentsToParagraphs } from './lesson-paragraphs.js';
export { mapSegmentsToParagraphs };
import { motionBehavior } from '../../lib/gentle-motion.js';
import { buildFollowMap, alignSegmentSpans, rangeFor, highlightSegment, clearReadingHighlights } from '../../lib/read-follow.js';
import LessonStories from '../LessonStories.jsx';
import LessonPeople, { HeardAcross } from '../LessonPeople.jsx';
import { withPeople } from '../../lib/lesson-people.js';
import LessonNav from './LessonNav.jsx';
import LikeButton, { useDoubleTapLike } from '../LikeButton.jsx';
import { lessonLikeId } from '../../lib/likes.js';
import useChromeTop from './useChromeTop.js'; import FullScreenButton from './FullScreenButton.jsx';
import { sentenceKeyOf } from '../../lib/learn-resume.js';
import { titleClosingFor } from '../../lib/lesson-title-answers.js';
import { prayerParagraph } from '../../lib/lesson-prayer.js';
import { withClearNames } from '../../lib/clear-names.js';
import { storiesTextFor, HIGHLIGHT_KEY, HIGHLIGHT_PENS, nextPen, readHighlights, saveHighlights } from './lesson-reading.js';

export { storiesTextFor, HIGHLIGHT_KEY, HIGHLIGHT_PENS, nextPen, readHighlights };
import LessonFigures from '../LessonFigures.jsx';
import LessonVideo from '../LessonVideo.jsx'; // the lesson's recording, the same player as the classic page
import StudyMode from './StudyMode.jsx';
import WordFirst from './WordFirst.jsx';
import ReadBar, { ReadTime } from './ReadBar.jsx';
import { Icon, CoverImage, saved, KeyPoints, ScriptureList, MoreLessons } from './lesson-parts.jsx';
export { Icon };
import LessonEnd, { LengthChoice } from './LessonEnd.jsx';
import { takeFloor, leaveFloor } from '../../lib/voice-floor.js';
import { setReadTarget, clearReadTarget } from '../../lib/read-target.js';
import { ExperienceToolsContext, resumable, pacedFraction, VoiceNote, BookTitle, useCaptionPlace, CaptionPlaceChip, PresentChip } from './LessonExperienceTools.jsx';
import './lesson-experience.css';
import { useLanding } from './landing-guard.js';
import { ensureLearnTheme } from '../../lib/learn-theme.js';
import { sectionLeadOf, withSectionBreaks } from './lesson-sections.js';
import { placeParagraph, placeSentence, recordReadPlace } from './lesson-place.js';
import { rememberLessonMode } from '../../lib/learn-last-mode.js';
import { useReadingHold } from '../../lib/update-while-reading.js';
import { findSentence } from '../../lib/learn-resume.js';
import ReadSections, { readSections } from './ReadSections.jsx'; import { CameFrom, WholeLesson, linkNamed, withPoints } from './LessonNamed.jsx'; // DR-2595
import { renderWithVerses, verseParts, VERSE_RE } from './lesson-verses.jsx';
ensureLearnTheme(); // the new look follows the chosen theme (DR-1679)
export { verseParts };

const RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const FLOOR_ID = 'lesson-narrator';
// ONE VOICE AT A TIME (lib/voice-floor.js): taken BEFORE this narrator speaks, so the app's READ
// panel is quiet first and its stop cannot cancel the sentence this one is about to say.
const holdFloor = (engine) => takeFloor(FLOOR_ID, () => engine.pause());

export const PROTOTYPE_LESSON_ID = 'll338-not-with-eyeservice';
export const PAGE_LIGHT_KEY = 'poe-lesson-page-light';

// Scoped to this ONE overlay: a crash here closes just the prototype and
// returns to the normal Learn Studio home, never the classic-Learn fallback
// (that one guards the already-shipped, tested Read/Listen path and must stay
// untouched by a brand-new, unreviewed surface).
export class LessonExperienceBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { crashed: false };
  }
  static getDerivedStateFromError() {
    return { crashed: true };
  }
  componentDidCatch(error, info) {
    console.error('Lesson Experience crashed; closing it.', error, info && info.componentStack);
    this.props.onExit();
  }
  render() {
    return this.state.crashed ? null : this.props.children;
  }
}

const LEVELS = [
  { key: 'child', label: 'Child' },
  { key: 'youth', label: 'Youth' },
  { key: 'teen', label: 'Teen' },
  { key: 'adult', label: 'Adult' },
  { key: 'senior', label: 'Senior' },
];

// Darrell, 2026-11-25: "What happened to all the feedback locations? Or their
// perspectives they want to share with the teachers or the community..." The
// classic reader carries the lesson's own stories, the perspectives others in
// this space shared on the same lesson (shown only after a steward's review:
// curation, not auto-publish, DR-0855), and the reader's own "add yours". The
// new look carries the SAME component, the same review path, the same table
// (story_library_submissions), so nothing is lost moving to the new look.
// "We don't like losing features ever!!!" (Darrell, 2026-11-25). Every tool
// the classic lesson page carries stays reachable from the new look: the
// lesson's charts render here (the same LessonFigures), and share, download,
// the lesson's media and next/previous lesson are one tap away on the full
// lesson page, opened for THIS lesson.
const FullPageContext = React.createContext(null);
// The reading level in force (adult / child / youth / teen / senior).
const LevelContext = React.createContext('adult');
// Darrell 2026-11-25: kids may use either view, and the Kids Zone promise
// ("Safe here: no profile, no chat") travels with them. At the Child, Youth
// and Teen levels the lesson's OWN taught stories stay (they are the teaching),
// but no one else's posts are read and there is no posting.
export const YOUNG_LEVELS = Object.freeze(['child', 'youth', 'teen']);
export function kidsZoneHref(loc = typeof window !== 'undefined' ? window.location : null) {
  const path = loc && loc.pathname ? loc.pathname : '/';
  return `${path}?view=church&sub=youth`;
}
export function LessonConversation({ lesson, level: levelProp, end = true }) {
  const openFullPage = React.useContext(FullPageContext);
  const ctxLevel = React.useContext(LevelContext);
  const level = levelProp || ctxLevel;
  const tools = React.useContext(ExperienceToolsContext);
  const functions = (tools && tools.functions) || null;
  if (!lesson || !lesson.id) return null;
  const young = YOUNG_LEVELS.includes(level);
  if (young) {
    return (
      <section className="le-conversation" aria-label="Stories" data-read-skip="" data-young="true">
        {level === 'child' && <LessonPeople lesson={lesson} withGrownUp />}<HeardAcross lesson={lesson} />
        <LessonVideo lesson={lesson} />
        <LessonFigures module={lesson} />
        {end && <LessonEnd lesson={lesson} level={level} onFullPage={openFullPage} />}
        <h2 className="le-conversation-title">Stories</h2>
        <p className="le-conversation-sub">The stories this lesson teaches. Posts from others are for grown-ups.</p>
        <LessonStories lesson={lesson} stories={Array.isArray(lesson.stories) ? lesson.stories : []} loadPerspectives={null} askForYours={false} />
        {functions}
      </section>
    );
  }
  return (
    <section className="le-conversation" aria-label="Stories and perspectives" data-read-skip="">
      <HeardAcross lesson={lesson} /><LessonVideo lesson={lesson} />
      <LessonFigures module={lesson} />
      {end && <LessonEnd lesson={lesson} level={level} onFullPage={openFullPage} />}
      <h2 className="le-conversation-title">Stories &amp; Perspectives</h2>
      <p className="le-conversation-sub">
        Read what others in your space shared on this lesson, and add yours. A steward reviews each one before your space sees it.
      </p>
      <LessonStories lesson={lesson} stories={Array.isArray(lesson.stories) ? lesson.stories : []} askForYours />
      {functions}
    </section>
  );
}
const MODES = [
  { key: 'watch', label: 'Watch' },
  { key: 'read', label: 'Read' },
  { key: 'listen', label: 'Listen' },
  { key: 'study', label: 'Study' },
];

// lib/tts.js documents ~15 characters of speech per second at 1x. Times shown
// from this are ESTIMATES and are always printed with a leading "~" -- the
// browser speech engine reports no clock, so we never paint an exact one.
const CHARS_PER_SEC = 15;
function clock(sec) {
  const s = Math.max(0, Math.round(sec));
  return `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;
}

// "ll338-..." -> 338: the number is in the lesson's own id, never invented.
function lessonNumberOf(id) {
  const m = /^ll(\d+)/.exec(id || '');
  return m ? Number(m[1]) : null;
}

const PAGE_KEY = (id, level) => `poe-lesson-experience:${id}:${level}:read-page`;
const BROWSE_MS = 8000;
const PROGRESS_KEY = (id, mode) => `poe-lesson-experience:${id}:${mode}`;

// The full reading is the lesson's own adult text; 37 of the 994 lessons
// (Church Offices, The Word Out, the two Project Management courses, measured
// 2026-11-25) carry only age-level versions, so their full reading is the
// oldest age version they have. Their own words either way, never empty.
const LEVEL_FALLBACK = ['senior', 'teen', 'youth', 'child'];
export function textFor(lesson, level) {
  const own = (v) => (typeof v === 'string' && v.trim() ? v : null);
  if (level !== 'adult' && lesson.levels && own(lesson.levels[level])) return lesson.levels[level];
  return own(lesson.lesson) || LEVEL_FALLBACK.map((k) => lesson.levels && own(lesson.levels[k])).find(Boolean) || '';
}

/** The whole reading every mode shows and speaks: the teaching at this level, then the lesson's stories. */
export function readingTextFor(lesson, level) {
  // The title's answer lands after the stories (DR-1687): the reader finishes full.
  // Then the lesson ends in prayer, in Jesus' Name (Darrell 2026-12-07; lesson-prayer.js).
  // An old spelling in a quotation shows the name the reader knows (DR-2183; clear-names.js).
  return withClearNames(
    [
      withPeople(withPoints(withSectionBreaks(textFor(lesson, level)), lesson), lesson, level),
      storiesTextFor(lesson),
      titleClosingFor(lesson, level),
      prayerParagraph(lesson, level),
    ]
      .filter(Boolean)
      .join('\n\n')
  );
}

/** Reads from `fromIdx` to the end of `segments`, by reloading the remainder
 * (the engine has no seek; this is the prototype's honest, public-API-only way
 * to jump). Stable because segmentText() re-splits the same sentence text the
 * same way every time.
 *
 * The engine counts the REMAINDER from 0, so the caller must add `fromIdx`
 * back to every segmentIndex it reports. `offsetRef` holds that number; it is
 * set AFTER stop() so the stop's own idle report is not shifted. (Before this
 * existed, any skip, jump or resume put the highlight, the progress bar and
 * the saved place back near the start.) */
function playFrom(engine, segments, fromIdx, offsetRef) {
  const from = Math.max(0, fromIdx);
  holdFloor(engine);
  engine.stop();
  if (offsetRef) offsetRef.current = from;
  engine.load(segments.slice(from).join(' '));
  engine.play();
}

// Present sits under the four ways on every one of them (DR-2374): the projector and the LED wall
// are one tap from any screen of the lesson, not only from Watch.
function ModePills({ mode, setMode, onPresent = null, likeId = null }) {
  const tools = React.useContext(ExperienceToolsContext);
  return (
    <>
    <nav className="le-modes" role="tablist" aria-label="Lesson mode">
      {MODES.map((m) => (
        <button
          key={m.key}
          type="button"
          role="tab"
          aria-selected={mode === m.key}
          className={`le-mode ${mode === m.key ? 'on' : ''} ${RING}`}
          onClick={() => setMode(m.key)}
        >
          <Icon name={m.key} size={16} /> {m.label}
        </button>
      ))}
    </nav>
    {/* The heart and Share, together at the top of every way of taking the lesson (DR-2379). */}
    <div className="le-social" data-testid="le-social">
      {likeId && <LikeButton id={likeId} />}
      {tools && tools.shareTop}
    </div>
    <PresentChip onPresent={onPresent} className={`le-present ${RING}`} />
    </>
  );
}

function LevelChips({ level, setLevel }) {
  return (
    <>
      <div className="le-levels" role="group" aria-label="Reading level">
        {LEVELS.map((l) => (
          <button
            key={l.key}
            type="button"
            aria-pressed={level === l.key}
            className={`le-level ${level === l.key ? 'on' : ''} ${RING}`}
            onClick={() => setLevel(l.key)}
          >
            {l.label}
          </button>
        ))}
      </div>
      <LengthChoice level={level} />
    </>
  );
}

function LessonBadge({ number, className = '' }) {
  if (number == null) return null;
  return <span className={`le-badge ${className}`}>Lesson {number}</span>;
}

function Progress({ pct, label }) {
  return (
    <div className="le-progress" role="progressbar" aria-label={label} aria-valuenow={pct} aria-valuemin={0} aria-valuemax={100}>
      <div className="le-progress-fill" style={{ width: `${pct}%` }} />
      <div className="le-progress-dot" style={{ left: `${pct}%` }} aria-hidden="true" />
    </div>
  );
}

// THE NARRATOR CONTRACT. Every mode drives ONE narrator from `createNarrator` (the device voice, or
// the listener's own cloned voice, DR-1685): load, play, pause, resume, stop, setRate, onState({ status,
// segmentIndex }), optional onBoundary. Segments are segmentText(text), so the highlight, the page
// turns and the saved place follow whatever voice reads.
export default function LessonExperience({
  lesson,
  record,
  onExit,
  initialMode = 'watch',
  initialLevel = 'adult',
  moreLessons = [],
  onOpenOther = null,
  courseTitle = '',
  onCourseList = null, // the lesson's own course, as a list (DR-2379)
  prevLesson = null,
  nextLesson = null,
  onFullPage = null,
  createNarrator = createBrowserTTS,
  lessonTools = null,
  onPresent = null,
  autoPlay = false, // opened by a Play tap: the voice begins at once (DR-2184)
  toExam = false, // opened by "Take the exam": Study, with the exam open and in view (DR-2374)
  fromTop = false, // opened by its title: Read starts at the first words, the kept place offered (DR-2184)
}) {
  const [mode, setMode] = useState(initialMode);
  const likeId = record && record.courseKey && lesson && lesson.id ? lessonLikeId(record.courseKey, lesson.id) : null;
  const tapLike = useDoubleTapLike(likeId);
  const presentThis = onPresent ? () => onPresent(level) : null;
  // The way this lesson is being used is the way the next one opens (DR-1808).
  useEffect(() => {
    if (!(toExam && mode === initialMode)) rememberLessonMode(mode); // an exam is not how the next lesson opens
  }, [mode, toExam, initialMode]);
  // THE PAGE'S OWN LIGHT (Darrell 2026-11-25: "dark mode needs to respect the wishes of the dark
  // mode... why so much white?" and "the screen's brightness is what some people really want... at
  // least an option"). Both are kept: the cream page stays, and one press turns the page dark. The
  // choice is remembered on this device; with no choice made, the app's darkest theme (midnight)
  // opens dark and every other theme opens on the bright page it always had.
  const [darkPage, setDarkPage] = useState(() => {
    const v = saved.get(PAGE_LIGHT_KEY, '');
    if (v === 'dark' || v === 'bright') return v === 'dark';
    try {
      const t = document.querySelector('[data-theme]');
      return !!t && t.getAttribute('data-theme') === 'midnight';
    } catch {
      return false;
    }
  });
  const togglePage = () =>
    setDarkPage((d) => {
      saved.set(PAGE_LIGHT_KEY, d ? 'bright' : 'dark');
      return !d;
    });
  const [level, setLevel] = useState(initialLevel);
  const [status, setStatus] = useState('idle');
  const [idx, setIdx] = useState(0);
  // A LESSON OPENS ON THE LESSON (Darrell 2026-12-01, on the "Who is learning?
  // Pick first, then start" screen that stood between a lesson's card and its
  // words: "What happened?!!!!!! Why not the lesson?!!!!!!!!", "Another
  // layer?!!!!!!!!!!", "How many click.... ?!!!!"). The level is still chosen
  // at the beginning, above the first words (DR-0717): the Child..Senior row
  // rides at the top of every mode and changes the version in place. It is a
  // row in the lesson, never a screen in front of it.
  const started = true;
  const [resume, setResume] = useState(() => (lessonTools && lessonTools.place ? resumable(lessonTools.place()) : null));
  const [landing, setLanding] = useState(0);
  const [boundary, setBoundary] = useState({ seg: -1, offset: 0 });
  const [resumedFrom, setResumedFrom] = useState(0);
  const [voiceNote, setVoiceNote] = useState(''); // whose voice reads, when it is the listener's own (DR-1685)
  const [captions, setCaptions] = useState(true);
  const [capPlace, cycleCapPlace] = useCaptionPlace();
  const [watchTab, setWatchTab] = useState('transcript');
  const [showChapters, setShowChapters] = useState(false);
  const engineRef = useRef(null);
  const { rate, rateRef, cycleSpeed } = useLessonSpeed(engineRef); // the device's speed (lesson-speed.js, DR-1688)
  const offsetRef = useRef(0);
  const resumeAtRef = useRef(0);
  const stageRef = useRef(null);
  const rootRef = useRef(null);
  useChromeTop(rootRef);
  const activeLineRef = useRef(null);
  // WATCH: the transcript is its own scroll box under a pinned player
  // (Darrell, 2026-11-25: narration "scrolls the screen away from the video
  // player"). Only the box ever scrolls; the page and the player never move.
  // Touching or wheeling the box means the reader is browsing it: following
  // pauses (the voice does not) and resumes on its own after BROWSE_MS.
  const transcriptRef = useRef(null);
  const browseTimer = useRef(0);
  const [browsing, setBrowsing] = useState(false);
  const [full, setFull] = useState(false);

  const text = useMemo(() => readingTextFor(lesson, level), [lesson, level]);
  const segments = useMemo(() => segmentText(text), [text]);
  const paragraphs = useMemo(() => (text || '').split(/\n\n+/).filter(Boolean), [text]);
  const paraMap = useMemo(() => mapSegmentsToParagraphs(paragraphs, segments), [paragraphs, segments]);
  // Where the shared place says this reader is (read once per lesson and level, before any move).
  const sharedPage = useMemo(
    () => placeParagraph({ lessonId: lesson.id, courseKey: record && record.courseKey, segments, segPara: paraMap.segPara }),
    [lesson.id, level] // eslint-disable-line react-hooks/exhaustive-deps
  );
  // The Read page, per reading level, kept here (not inside Read) so it
  // survives a trip to Watch or Listen, and saved so it survives a reload.
  // The place itself is the lesson's ONE shared place (lib/learn-resume.js, DR-0631), the
  // same record the classic page reads; the old per-level paragraph key is read only as a fallback.
  const [readPages, setReadPages] = useState(() => (fromTop ? { [initialLevel]: 0 } : {}));
  const courseKey = record && record.courseKey;
  const readPage = readPages[level] ?? (sharedPage >= 0 ? sharedPage : Number(saved.get(PAGE_KEY(lesson.id, level), 0)) || 0);
  // A lesson opened at its top keeps the place it already had until the reader passes it (DR-1780, DR-2184).
  const heldPage = fromTop && level === initialLevel ? sharedPage : -1;
  const setReadPage = useCallback(
    (n) => {
      setReadPages((m) => ({ ...m, [level]: n }));
      if (n < heldPage) return;
      saved.set(PAGE_KEY(lesson.id, level), n);
      recordReadPlace({ lessonId: lesson.id, courseKey, segments, sentence: paraMap.firstSeg[n] });
    },
    [lesson.id, level, courseKey, segments, paraMap, heldPage]
  );

  // PROGRESS ON EVIDENCE (DR-1384/1386), through the classic space's savePlace:
  // the version on screen, what was heard, and what was seen (paced, so a
  // flick to the end credits nothing). The read is credited by CourseView's
  // own floor check, never here.
  const words = useMemo(() => (text.match(/\S+/g) || []).length, [text]);
  const seenRef = useRef({ from: 0, at: Date.now() });
  useEffect(() => {
    if (lessonTools && started) lessonTools.onLevel(level);
    seenRef.current = { from: 0, at: Date.now() };
  }, [level, started]); // eslint-disable-line react-hooks/exhaustive-deps
  const number = lessonNumberOf(lesson.id);
  const title = record?.displayTitle || lesson.title;
  // The author's own title sits under a new display title; said twice it only pushes the words down (DR-2184).
  const original = String(lesson.title || '').trim() === String(title || '').trim() ? '' : lesson.title;

  // Estimated start time of every sentence (see CHARS_PER_SEC) at the live rate.
  const starts = useMemo(() => {
    const out = [];
    let acc = 0;
    for (const s of segments) {
      out.push(acc / (CHARS_PER_SEC * rate));
      acc += s.length + 1;
    }
    out.push(acc / (CHARS_PER_SEC * rate));
    return out;
  }, [segments, rate]);

  // Chapters = the lesson's own section leads ("FIRST, THE MASTER WHO WENT
  // AWAY."), each pointed at the sentence where it begins.
  const chapters = useMemo(() => readSections(paragraphs).map((c) => ({ lead: c.lead, at: paraMap.firstSeg[c.at] })), [paragraphs, paraMap]);
  const chapterNow = chapters.reduce((h, c, i) => (c.at <= idx ? i : h), -1);

  const verses = useMemo(() => textFor(lesson, 'adult').match(VERSE_RE) || [], [lesson]);

  // One engine per (lesson, level) — switching reading level restarts clean.
  useEffect(() => {
    let synth = null;
    let Utterance = null;
    try {
      synth = window.speechSynthesis;
      Utterance = window.SpeechSynthesisUtterance;
    } catch {
      /* no speech support (tests, unsupported browser) */
    }
    offsetRef.current = 0;
    const engine = createNarrator({
      synth,
      Utterance,
      onNote: (line) => setVoiceNote(String(line || '')),
      onState: (s) => {
        setStatus(s.status);
        // An idle report (stop, or the end) says segment 0; keep the place.
        if (s.status !== 'idle') setIdx(offsetRef.current + s.segmentIndex);
      },
    });
    engine.onBoundary = (segIdx, charOffset) => setBoundary({ seg: offsetRef.current + segIdx, offset: charOffset });
    // Every lesson's narrator starts at the listener's speed, never the engine's 1x.
    giveSpeed(engine, rateRef.current);
    engine.load(text);
    engineRef.current = engine;
    // ONE PLACE, WHICHEVER WAY IT WAS LEFT (DR-1808). Darrell 2026-12-08: "it will read... however it
    // won't begin to read again where we leave off." The voice kept its own sentence per version
    // while the page kept the lesson's shared place, so a lesson heard in Watch reopened in Read at
    // an older paragraph and Read Aloud began there. The voice now starts at the shared place; its
    // own older key is read only when the shared place has no sentence in this version.
    const shared = placeSentence({ lessonId: lesson.id, courseKey: record && record.courseKey, segments });
    const resumeAt = shared > 0 ? shared : Number(saved.get(PROGRESS_KEY(lesson.id, level), 0));
    if (resumeAt > 0 && resumeAt < segments.length) setResumedFrom(resumeAt);
    resumeAtRef.current = resumeAt > 0 && resumeAt < segments.length - 1 ? resumeAt : 0;
    return () => engine.stop();
  }, [text, lesson.id, level, segments.length, createNarrator, rateRef]); // eslint-disable-line react-hooks/exhaustive-deps -- segments follow text; the record's course never changes for a lesson

  // OPENING A LESSON NEVER ERASES ITS PLACE (DR-1780). Darrell 2026-12-01, Pastor Darby at paragraph 19:
  // "Reader didn't let me pick up where I was..... why?!" This effect used to run on mount with idx 0
  // and write 0 over the saved place it had just read, so the next open said ~0:00. The place is
  // written only once the listener has played or moved (idx past 0, or the player running);
  // Start over still writes 0 itself.
  useEffect(() => {
    if (idx > 0 || status !== 'idle') saved.set(PROGRESS_KEY(lesson.id, level), idx);
    // The sentence the voice is on is the lesson's place for every mode (DR-1808).
    if (status === 'playing') recordReadPlace({ lessonId: lesson.id, courseKey: record && record.courseKey, segments, sentence: idx });
  }, [idx, status, lesson.id, level]); // eslint-disable-line react-hooks/exhaustive-deps

  const browse = useCallback(() => {
    setBrowsing(true);
    clearTimeout(browseTimer.current);
    browseTimer.current = setTimeout(() => setBrowsing(false), BROWSE_MS);
  }, []);
  const followAgain = useCallback(() => {
    clearTimeout(browseTimer.current);
    setBrowsing(false);
  }, []);
  useEffect(() => () => clearTimeout(browseTimer.current), []);

  // Keep the spoken line in view INSIDE the transcript box only.
  useEffect(() => {
    if (mode !== 'watch' || browsing) return;
    const box = transcriptRef.current;
    const line = activeLineRef.current;
    if (!box || !line) return;
    const top = Math.max(0, line.offsetTop - box.clientHeight * 0.35);
    try {
      if (typeof box.scrollTo === 'function') box.scrollTo({ top, behavior: motionBehavior() });
      else box.scrollTop = top;
    } catch {
      box.scrollTop = top;
    }
  }, [idx, mode, browsing, watchTab]);

  // Full screen: the cinematic stage with its captions. Shown by CSS at once
  // (iPhone Safari refuses requestFullscreen on anything but a <video>), and
  // upgraded to the browser's real full screen wherever that is allowed.
  useEffect(() => {
    const onChange = () => {
      if (!document.fullscreenElement) setFull(false);
    };
    document.addEventListener('fullscreenchange', onChange);
    return () => document.removeEventListener('fullscreenchange', onChange);
  }, []);
  useEffect(() => {
    if (mode !== 'watch' && full) setFull(false);
  }, [mode, full]);

  const play = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    // Play always starts at the listener's speed, whatever the narrator was left holding.
    giveSpeed(engine, rateRef.current);
    holdFloor(engine);
    claimBackground(); // inside the tap: the phone's card, its buttons, and the keep-alive (DR-1705)
    if (status === 'paused') engine.resume();
    else if (resumedFrom > 0) {
      playFrom(engine, segments, resumedFrom, offsetRef);
      setResumedFrom(0);
    } else if (idx > 0 && idx < segments.length - 1) {
      // PLAY CONTINUES FROM THE PLACE (Darrell 2026-11-26: "I just paused the lesson and it stopped
      // and didn't start or ask if I wanted to start where I left off"). A pause that something else
      // ended (the screen locking, the app going to the background, a call) leaves the player idle
      // with its sentence kept; Play used to start the lesson over from the first sentence.
      playFrom(engine, segments, idx, offsetRef);
    } else engine.play();
  }, [status, resumedFrom, segments, idx, rateRef]); // eslint-disable-line react-hooks/exhaustive-deps -- claimBackground is stable (declared below)
  const startOver = useCallback(() => {
    const engine = engineRef.current;
    if (!engine) return;
    setReadingOn(false);
    setResumedFrom(0);
    saved.set(PROGRESS_KEY(lesson.id, level), 0);
    claimBackground();
    playFrom(engine, segments, 0, offsetRef);
  }, [segments, lesson.id, level]); // eslint-disable-line react-hooks/exhaustive-deps

  const pause = useCallback(() => engineRef.current && engineRef.current.pause(), []);
  // AN UPDATE WAITS FOR THE READING (DR-1808). Darrell 2026-12-08: "updates don't respect the reader...
  // it'll automatically just update. Then my reader will stop." Only the classic page's reader held
  // the reload (DR-0748); this player held nothing, so a new build reloaded the page mid-sentence.
  useReadingHold(status === 'playing', pause);
  const jumpTo = useCallback(
    (target) => {
      const engine = engineRef.current;
      if (!engine) return;
      setResumedFrom(0);
      claimBackground();
      playFrom(engine, segments, Math.max(0, Math.min(segments.length - 1, target)), offsetRef);
    },
    [segments] // eslint-disable-line react-hooks/exhaustive-deps
  );
  const skip = useCallback((delta) => jumpTo(idx + delta), [jumpTo, idx]);
  // PLAY OPENS THE LESSON AND READS IT (DR-2184). Darrell 2026-12-22: "when a user hits play should
  // begin to actually Open the lesson and start reading it with voice". Play used to open a screen that
  // held another Play. The voice begins once, at the kept place or the first sentence. Where a browser
  // refuses a voice it did not see tapped, the lesson's own Play button is still there.
  const autoPlayed = useRef(false);
  const [readingOn, setReadingOn] = useState(false);
  useEffect(() => {
    if (!autoPlay || autoPlayed.current || !engineRef.current || !segments.length) return;
    autoPlayed.current = true;
    setReadingOn(resumeAtRef.current > 0);
    jumpTo(resumeAtRef.current);
  }, [autoPlay, segments, jumpTo]);
  const claimBackground = useLessonBackground({
    status,
    position: starts[idx] || 0,
    duration: starts[segments.length] || 0,
    rate,
    title,
    album: record?.courseTitle || '',
    controls: {
      play: () => play(),
      pause,
      next: () => jumpTo(paragraphStep(paraMap.segPara, paraMap.firstSeg, idx, 1)),
      prev: () => jumpTo(paragraphStep(paraMap.segPara, paraMap.firstSeg, idx, -1)),
    },
  });

  const fullscreen = useCallback(() => {
    if (full) {
      setFull(false);
      try {
        if (document.fullscreenElement) document.exitFullscreen();
      } catch {
        /* already out */
      }
      return;
    }
    setFull(true);
    try {
      const el = stageRef.current;
      const p = el && el.requestFullscreen ? el.requestFullscreen() : null;
      if (p && typeof p.catch === 'function') p.catch(() => {});
    } catch {
      /* refused (iOS Safari on a div): the CSS full screen stays */
    }
  }, [full]);

  useEffect(() => () => leaveFloor(FLOOR_ID), []);

  const shownIdx = resumedFrom > 0 && status === 'idle' ? resumedFrom : idx;
  const pct = segments.length ? Math.round((shownIdx / segments.length) * 100) : 0;
  const isPlaying = status === 'playing';
  // THE PAGE'S READ ALOUD READS THIS LESSON IN THIS PLAYER (DR-1753). Darrell 2026-12-01, the panel
  // open over a playing lesson: "Read this lesson?!!!!! nothing here." This screen registered nothing,
  // so the panel offered only "Read this page" and said Ready while the player spoke.
  const playRef = useRef(play);
  playRef.current = play;
  // The panel's remote (DR-1753): the same pause and paragraph steps the lock screen uses (DR-1705).
  const remoteRef = useRef(null);
  remoteRef.current = {
    pause,
    next: () => jumpTo(paragraphStep(paraMap.segPara, paraMap.firstSeg, idx, 1)),
    prev: () => jumpTo(paragraphStep(paraMap.segPara, paraMap.firstSeg, idx, -1)),
    top: () => startOver(),
    at: (n) => jumpTo(n),
  };
  useEffect(() => {
    const owner = `lesson-experience:${lesson.id}`;
    setReadTarget(owner, {
      label: 'this lesson',
      title,
      lessonId: lesson.id,
      // BOTH CHOICES DO WHAT THEY SAY (DR-1808). Darrell 2026-12-08, the panel open over this screen:
      // "Used to do both." Start to finish begins at the first sentence; Resume begins at the saved
      // sentence, found by its own words; a bare open plays on from the place as Play does.
      open: (opts) => {
        const r = remoteRef.current;
        if (opts && opts.startSentence === 0) return r.top();
        if (opts && opts.startSentence > 0) return r.at(opts.startSentence);
        const at = opts && opts.resumePlace ? findSentence(segments, opts.resumePlace).index : -1;
        return at > 0 ? r.at(at) : playRef.current();
      },
      playing: isPlaying,
      status,
      stop: () => engineRef.current && engineRef.current.stop(),
      pause: () => remoteRef.current.pause(),
      resume: () => playRef.current(),
      nextParagraph: () => remoteRef.current.next(),
      prevParagraph: () => remoteRef.current.prev(),
      top: () => remoteRef.current.top(),
    });
    return () => clearReadTarget(owner);
  }, [lesson.id, title, isPlaying, status, segments]);

  // How long this lesson really had (DR-2654).
  useReadingClock(lesson.id, {
    courseKey: record?.courseKey || null,
    band: level,
    words,
    listening: status === 'playing',
    reached: () => Math.max(seenRef.current.from, readingReached(lessonTools && lessonTools.place ? lessonTools.place() : null)),
  });

  // Heard: each sentence the voice reaches (and the whole, at the end).
  const lastStatus = useRef(status);
  useEffect(() => {
    if (!lessonTools || !segments.length) return;
    if (status === 'playing') lessonTools.onHeard((idx + 1) / segments.length, level);
    else if (status === 'idle' && lastStatus.current === 'playing' && idx >= segments.length - 1) lessonTools.onHeard(1, level);
    lastStatus.current = status;
  }, [idx, status]); // eslint-disable-line react-hooks/exhaustive-deps

  // Seen: how far down the article the reader has really read, paced.
  useEffect(() => {
    if (!lessonTools || mode !== 'read' || !paragraphs.length) return;
    const raw = Math.min(1, (readPage + 1) / paragraphs.length);
    const f = pacedFraction({ raw, from: seenRef.current.from, words, startedAt: seenRef.current.at });
    if (f > seenRef.current.from) {
      seenRef.current.from = f;
      lessonTools.onSeen(f, level);
    }
  }, [readPage, mode]); // eslint-disable-line react-hooks/exhaustive-deps

  // Resume: "Pick up where you left off" from the shared learner record.
  const continueReading = () => {
    if (!resume) return;
    if (resume.heard > resume.seen && segments.length) {
      jumpTo(Math.min(segments.length - 1, Math.floor(resume.heard * segments.length)));
    } else {
      setMode('read');
      setReadPage(Math.min(paragraphs.length - 1, Math.floor(resume.seen * paragraphs.length)));
      setLanding((n) => n + 1);
    }
    setResume(null);
  };
  const elapsed = `~${clock(starts[shownIdx] || 0)}`;
  const total = `~${clock(starts[segments.length] || 0)}`;
  const speedLabel = speedLabelFor(rate);
  // Where you left off, said plainly, with the choice to start over (also after a pause something else ended).
  const leftAt = resumedFrom > 0 ? resumedFrom : idx > 0 && idx < segments.length - 1 ? idx : 0;
  const leftNote = leftAt > 0 && status === 'idle' && !(mode === 'read' && heldPage > 0) && (
    <p className="le-resume-note" data-testid="le-resume-note">
      Paused at ~{clock(starts[leftAt] || 0)}. Tap play to continue where you left off.{' '}
      <button type="button" className={`le-start-over ${RING}`} onClick={startOver} data-testid="le-start-over">
        Start over
      </button>
    </p>
  );

  // Play that picked up a kept place says so, with the way back to the first sentence beside it (DR-2184).
  const readingOnNote = readingOn && status !== 'idle' && (
    <p className="le-resume-note" data-testid="le-reading-on">
      Reading on from where you left off.{' '}
      <button type="button" className={`le-start-over ${RING}`} onClick={startOver} data-testid="le-start-over">
        Start over
      </button>
    </p>
  );
  const resumeNote = (
    <>
      <VoiceNote line={voiceNote} />
      {leftNote || readingOnNote}
    </>
  );

  const playBtn = (cls) => (
    <button type="button" className={`le-ctl ${cls} ${RING}`} onClick={isPlaying ? pause : play} aria-label={isPlaying ? 'Pause' : 'Play'}>
      {isPlaying ? '❚❚' : '▶'}
    </button>
  );

  const header = (
    <header className="le-top">
      <button type="button" className={`le-back ${RING}`} onClick={onExit}>
        ‹ Back to Learn
      </button>
      <button type="button" className={`le-pagelight ${RING}`} onClick={togglePage} aria-pressed={darkPage} data-testid="le-page-light">
        {darkPage ? 'Bright page' : 'Dark page'}
      </button>
      <a className={`le-kidslink ${RING}`} href={kidsZoneHref()} data-testid="le-kids-zone">
        Kids Zone
      </a><CameFrom />
    </header>
  );

  return (
    <FullPageContext.Provider value={onFullPage}>
      <LevelContext.Provider value={level}>
        <ExperienceToolsContext.Provider value={lessonTools}>
          <div ref={rootRef} className={`le-root le-root--${mode}${darkPage ? ' le-root--darkpage' : ''}`} aria-label="Lesson">
            {header}
            {lessonTools && lessonTools.screenHint}
            {
              <>
                {resume && !(heldPage > 0) && (
                  <div className="le-resume" data-testid="lesson-experience-resume">
                    <span>Pick up where you left off</span>
                    <button type="button" className={`le-nchip on ${RING}`} onClick={continueReading}>
                      Continue →
                    </button>
                  </div>
                )}

                {mode === 'watch' && (
                  <section className="le-watch">
                    {/* The four ways sit in the same place in every mode: first, above the lesson (DR-1808). */}
                    <ModePills mode={mode} setMode={setMode} onPresent={presentThis} likeId={likeId} />
                    <div className="le-player">
                      <div className={`le-stage le-cap-${capPlace} ${full ? 'le-stage--full' : ''}`} ref={stageRef} data-caption-place={capPlace} onDoubleClick={tapLike.onDoubleClick}>
                        {tapLike.burst}
                        <CoverImage image={record?.image} alt={record?.imageAlt} className="le-stage-img" animated />
                        <div className="le-stage-scrim" aria-hidden="true" />
                        <div className="le-stage-title">
                          <h1 className="le-title">{title}</h1>
                          <LessonBadge number={number} />
                        </div>
                        {captions && (isPlaying || status === 'paused') && (
                          <div className="le-caption" aria-live="off">
                            {boundary.seg === idx && segments[idx] ? (
                              <>
                                <span className="le-said">{segments[idx].slice(0, boundary.offset)}</span>
                                <span className="le-unsaid">{segments[idx].slice(boundary.offset)}</span>
                              </>
                            ) : (
                              <span className="le-unsaid">{segments[idx] || ''}</span>
                            )}
                          </div>
                        )}
                        {full && (
                          <div className="le-full-ctl">
                            <button type="button" className={`le-chip ${RING}`} onClick={isPlaying ? pause : play} aria-label={isPlaying ? 'Pause' : 'Play'}>
                              {isPlaying ? '❚❚' : '▶'}
                            </button>
                            <CaptionPlaceChip place={capPlace} onCycle={cycleCapPlace} className={RING} />
                            <button type="button" className={`le-chip ${RING}`} onClick={fullscreen} aria-label="Exit full screen">
                              ✕
                            </button>
                          </div>
                        )}
                      </div>
                      <Progress pct={pct} label="Lesson progress" />
                      <div className="le-playerbar">
                        {playBtn('le-ctl--bar')}
                        <button type="button" className={`le-ctl le-ctl--bar ${RING}`} onClick={() => skip(-1)} aria-label="Previous sentence">
                          ⏮
                        </button>
                        <button type="button" className={`le-ctl le-ctl--bar ${RING}`} onClick={() => skip(1)} aria-label="Next sentence">
                          ⏭
                        </button>
                        <span className="le-time">
                          {elapsed} / {total}
                        </span>
                        <span className="le-spacer" />
                        <button type="button" className={`le-chip ${RING}`} onClick={cycleSpeed} aria-label={`Speed ${speedLabel}`}>
                          {speedLabel}
                        </button>
                        <button
                          type="button"
                          aria-pressed={captions}
                          className={`le-chip ${captions ? 'on' : ''} ${RING}`}
                          onClick={() => setCaptions((c) => !c)}
                          aria-label="Captions"
                        >
                          CC
                        </button>
                        <CaptionPlaceChip place={capPlace} onCycle={cycleCapPlace} className={RING} />
                        <button type="button" className={`le-chip ${RING}`} onClick={fullscreen} aria-label="Full screen">
                          ⛶
                        </button>
                      </div>
                    </div>
                    {original && <p className="le-original">{original}</p>}
                    {resumeNote}
                    <div className="le-subtabs" role="tablist" aria-label="Lesson details">
                      {[
                        ['transcript', 'Transcript'],
                        ['points', 'Key Points'],
                        ['scriptures', 'Scriptures'],
                      ].map(([k, label]) => (
                        <button
                          key={k}
                          type="button"
                          role="tab"
                          aria-selected={watchTab === k}
                          className={`le-subtab ${watchTab === k ? 'on' : ''} ${RING}`}
                          onClick={() => setWatchTab(k)}
                        >
                          {label}
                        </button>
                      ))}
                    </div>
                    {watchTab === 'transcript' && (
                      <>
                        <LevelChips level={level} setLevel={setLevel} />
                        <div className="le-transcript-wrap">
                          <ol className="le-transcript" ref={transcriptRef} onWheel={browse} onTouchMove={browse}>
                            {segments.map((s, i) => (
                              <li key={i} ref={i === idx ? activeLineRef : null} className={`le-tline ${i === idx ? 'on' : ''}`}>
                                <button
                                  type="button"
                                  className={`le-tline-btn ${RING}`}
                                  onClick={() => {
                                    followAgain();
                                    jumpTo(i);
                                  }}
                                >
                                  <span className="le-tstamp">~{clock(starts[i])}</span>
                                  <span className="le-ttext">{s}</span>
                                </button>
                              </li>
                            ))}
                          </ol>
                          {browsing && (isPlaying || status === 'paused') && (
                            <button type="button" className={`le-follow ${RING}`} onClick={followAgain}>
                              ↓ Back to the current line
                            </button>
                          )}
                        </div>
                      </>
                    )}
                    {watchTab === 'points' && <KeyPoints lesson={lesson} />}
                    {watchTab === 'scriptures' && <ScriptureList lesson={lesson} verses={verses} />}
                    <LessonEnd lesson={lesson} level={level} onFullPage={onFullPage} />
                    <MoreLessons items={moreLessons} onOpen={onOpenOther} />
                  </section>
                )}

                {mode === 'read' && (
                  <ReadMode
                    key={`read-${landing}`}
                    lesson={lesson}
                    record={record}
                    title={title}
                    original={original}
                    keptPage={heldPage}
                    number={number}
                    paragraphs={paragraphs}
                    level={level}
                    setLevel={setLevel}
                    modePills={<ModePills mode={mode} setMode={setMode} onPresent={presentThis} likeId={likeId} />}
                    page={readPage}
                    setPage={setReadPage}
                    narration={{
                      status,
                      idx,
                      resumedFrom,
                      segments,
                      pct,
                      elapsed,
                      total,
                      speedLabel,
                      pause,
                      resume: play,
                      jumpTo,
                      skip,
                      cycleSpeed,
                      note: resumeNote,
                    }}
                  />
                )}

                {mode === 'listen' && (
                  <section className="le-listen">
                    <ModePills mode={mode} setMode={setMode} onPresent={presentThis} likeId={likeId} />
                    <div className="le-listen-art" onDoubleClick={tapLike.onDoubleClick}>
                      {tapLike.burst}
                      <CoverImage image={record?.image} alt={record?.imageAlt} className="le-listen-img" />
                      <div className="le-stage-scrim" aria-hidden="true" />
                      <div className="le-listen-title">
                        <h1 className="le-title">{title}</h1>
                        <LessonBadge number={number} />
                        <div className={`le-wave ${isPlaying ? 'on' : ''}`} aria-hidden="true">
                          {Array.from({ length: 28 }, (_, i) => (
                            <i key={i} style={{ animationDelay: `${(i % 7) * 0.11}s`, height: `${30 + ((i * 37) % 70)}%` }} />
                          ))}
                        </div>
                      </div>
                    </div>
                    {original && <p className="le-original">{original}</p>}
                    <h2 className="le-listen-h">Full Audio Lesson</h2>
                    <LevelChips level={level} setLevel={setLevel} />
                    <p className="le-listen-now" aria-live="polite">
                      {segments[shownIdx] || 'Ready to begin.'}
                    </p>
                    <Progress pct={pct} label="Listening progress" />
                    <div className="le-times">
                      <span>{elapsed}</span>
                      <span>{total}</span>
                    </div>
                    <div className="le-transport">
                      <button type="button" className={`le-ctl ${RING}`} onClick={() => skip(-1)} aria-label="Back 1 sentence">
                        ⏮
                      </button>
                      {playBtn('le-ctl--play')}
                      <button type="button" className={`le-ctl ${RING}`} onClick={() => skip(1)} aria-label="Forward 1 sentence">
                        ⏭
                      </button>
                    </div>
                    {resumeNote}
                    <div className="le-listen-tools">
                      <button type="button" className={`le-tool ${RING}`} onClick={cycleSpeed}>
                        <strong>{speedLabel}</strong>
                        <span>Speed</span>
                      </button>
                      {chapters.length > 0 && (
                        <button type="button" aria-expanded={showChapters} className={`le-tool ${RING}`} onClick={() => setShowChapters((v) => !v)}>
                          <strong>☰</strong>
                          <span>Chapters</span>
                        </button>
                      )}
                    </div>
                    {showChapters && (
                      <ol className="le-chapters">
                        {chapters.map((c, i) => (
                          <li key={c.at}>
                            <button
                              type="button"
                              className={`le-chapter ${i === chapterNow ? 'is-here' : ''} ${RING}`}
                              aria-current={i === chapterNow ? 'true' : undefined}
                              onClick={() => jumpTo(c.at)}
                            >
                              <span>
                                {i + 1}. {c.lead}
                              </span>
                              <span className="le-tstamp">~{clock(starts[c.at])}</span>
                            </button>
                          </li>
                        ))}
                      </ol>
                    )}
                    <LessonEnd lesson={lesson} level={level} onFullPage={onFullPage} />
                  </section>
                )}

                {mode === 'study' && (
                  <>
                    <ModePills mode={mode} setMode={setMode} onPresent={presentThis} likeId={likeId} />
                    <StudyMode key={level} level={level}
                      lesson={lesson}
                      record={record}
                      number={number}
                      verses={verses}
                      toExam={toExam}
                      conversation={<LessonConversation lesson={lesson} end={false} />}
                    />
                  </>
                )}
                <LessonNav title={title || lesson.title} prev={prevLesson} next={nextLesson} onOpen={onOpenOther} courseTitle={courseTitle} onCourseList={onCourseList} onAllLessons={onExit}
                  tools={<ModePills mode={mode} setMode={(m) => { setMode(m); scrollToPara(document.querySelector('.le-root'), true); }} onPresent={presentThis} likeId={likeId} />} />
              </>
            }
          </div>
        </ExperienceToolsContext.Provider>
      </LevelContext.Provider>
    </FullPageContext.Provider>
  );
}

const SCALE_KEY = 'poe-lesson-experience:read-scale';
const BOOKMARK_KEY = (id) => `poe-lesson-experience:${id}:bookmark`;
const SCALES = [0.6, 0.75, 0.9, 1, 1.15, 1.3, 1.6, 2];

export const PIN_PICTURE_KEY = 'poe-lesson-experience:pin-picture';

function scrollToPara(el, instant = false) {
  try {
    if (el) el.scrollIntoView({ block: 'start', behavior: instant ? 'auto' : motionBehavior() });
  } catch {
    /* no scrollIntoView (tests) */
  }
}

// The reading line: a paragraph is "where you are" once its bottom has passed
// this far below the top of the screen. Scroll position is the reading place.
const READING_LINE = 120;
// Room the docked bars take at the bottom; a spoken sentence below it is
// scrolled up into view.
const DOCK_ROOM = 150;

/** Keep the spoken sentence in view: if it sits under the top edge or behind
 * the dock, scroll so it rests about a third of the way down the screen. */
function keepInView(rect, topRoom = 70) {
  try {
    const h = window.innerHeight || 0;
    if (!rect || !h || (rect.top >= topRoom && rect.bottom <= h - DOCK_ROOM)) return;
    // Under a pinned picture the sentence rests just below it, not a third of the way down the screen.
    window.scrollBy({ top: rect.top - Math.max(h * 0.33, topRoom + 16), behavior: motionBehavior() });
  } catch {
    /* no layout (tests) */
  }
}

// READ — an illustrated book page: the lesson's own words, every paragraph,
// at the chosen reading level, as ONE continuous scroll -- no page turning.
//
// READ ALOUD (Darrell, 2026-11-25: "listen while reading the beautifully
// illustrated book without leaving Read mode"). It drives the SAME narrator as
// Watch and Listen, so the place is one place: start it here, switch to
// Listen, come back, and it is still on the same sentence. The sentence being
// spoken is painted with the house reading highlight (lib/read-follow.js, the
// CSS Highlight API -- no DOM change, so not one character of the lesson is
// altered), its paragraph carries a gold rule, and the page scrolls with the voice.
function ReadMode({ lesson, record, title, original, keptPage = -1, number, paragraphs, level, setLevel, modePills, page: rawPage, setPage, narration: n }) {
  // The Key Teaching box repeats the big idea; 40 of 337 lessons already carry
  // it in their own text (measured 2026-11-25), so it shows only when it adds.
  const bigIdeaInText = useMemo(() => {
    const sq = (t) =>
      String(t || '')
        .replace(/\s+/g, ' ')
        .trim()
        .toLowerCase();
    const b = sq(lesson.bigIdea);
    return !!b && sq(paragraphs.join(' ')).includes(b.slice(0, Math.min(b.length, 60)));
  }, [lesson.bigIdea, paragraphs]);
  const [scaleAt, setScaleAt] = useState(() => {
    const v = Number(saved.get(SCALE_KEY, 1));
    const i = SCALES.indexOf(v);
    return i >= 0 ? i : SCALES.indexOf(1);
  });
  const [mark, setMark] = useState(() => Number(saved.get(BOOKMARK_KEY(lesson.id), -1)));
  const [pen, setPen] = useState(false);
  const [hl, setHl] = useState(() => readHighlights(lesson.id));
  const paraKeys = useMemo(() => paragraphs.map((x) => sentenceKeyOf(x)), [paragraphs]);
  const highlight = (i) => {
    const k = paraKeys[i];
    if (!k) return;
    setHl((cur) => {
      const next = { ...cur };
      const to = nextPen(cur[k]);
      if (to) next[k] = to;
      else delete next[k];
      saveHighlights(lesson.id, next);
      return next;
    });
  };
  // AUTO-SCROLL IS ON WHEN A LESSON OPENS (Darrell 2026-12-23: "Autoscroll should be default"). It was on by
  // default and then remembered off for good after one tap, so every later lesson read on out of sight. Off now
  // holds for the lesson it was tapped in and is never saved.
  const [autoTurn, setAutoTurn] = useState(true);
  useEffect(() => setAutoTurn(true), [lesson.id]);
  // THE PICTURE STAYS WITH THE WORDS (Darrell 2026-11-30: "especially the children lessons with the
  // pictures and words... sometimes we have to choose between the reader and pictures... can they
  // coexist properly"). MEASURED: the picture sits above the words, and Read Aloud scrolls the page
  // with the voice, so by the third sentence the picture was gone. While the voice reads, the picture
  // now pins under the header and the words pass beneath it.
  // OFF UNLESS THE READER TURNS IT ON (DR-1809, Darrell 2026-12-08: "the picture blocks the lessons
  // now"). MEASURED on his screenshot: the pinned picture took 575 of 1932 pixels and left six lines of
  // the lesson between it and the controls. It was on by itself for Child and Youth, and its switch sat
  // in the lower bar, out of sight while the voice read. The Picture chip now sits beside Auto-scroll.
  const [pinChoice, setPinChoice] = useState(() => saved.get(PIN_PICTURE_KEY, ''));
  const pinPicture = pinChoice === '1';
  const togglePin = () => {
    const next = pinPicture ? '0' : '1';
    setPinChoice(next);
    saved.set(PIN_PICTURE_KEY, next);
  };
  const heroRef = useRef(null);
  const paraRefs = useRef([]);
  const textRef = useRef(null);
  const followRef = useRef({ follow: null, spans: [] });
  const count = paragraphs.length;
  // `page` is the paragraph at the reading line; Read is one continuous scroll (Darrell, 2026-11-25:
  // "No turning pages just scrolling down"). The parent keeps it so the place survives mode trips.
  const page = Math.max(0, Math.min(count - 1, rawPage));
  const narrating = n.status !== 'idle';
  const isPlaying = n.status === 'playing';
  const { segPara, firstSeg } = useMemo(() => mapSegmentsToParagraphs(paragraphs, n.segments), [paragraphs, n.segments]);
  const narratedPara = narrating ? segPara[n.idx] : -1;
  const pinned = narrating && pinPicture && !!(record && record.image && record.image.src);

  const go = useCallback(
    (to) => {
      const next = Math.max(0, Math.min(count - 1, to));
      setPage(next);
      scrollToPara(paraRefs.current[next]);
    },
    [count, setPage]
  );
  // CHAPTERS INSIDE THE READER (DR-1780). Darrell 2026-12-01: "We should also have chapters... we used
  // to have them inside the reader!!!" Only the Listen screen kept them. The reader's own bar opens the
  // same section leads; a tap goes there, and while the voice reads it moves the voice there too.
  const sections = useMemo(() => readSections(paragraphs), [paragraphs]);
  const [showSections, setShowSections] = useState(false);

  // The place survives the landing: page settling is not the reader moving (DR-1671).
  const { settling, land } = useLanding();

  // Scrolling IS the reading position: track the paragraph at the reading line.
  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      if (settling()) return;
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const els = paraRefs.current;
        // At the very bottom the last paragraphs can never reach the reading
        // line; the reader has still reached the end of the article.
        const doc = document.documentElement;
        if (els.length && doc.scrollHeight > window.innerHeight && window.innerHeight + window.scrollY >= doc.scrollHeight - 4) {
          if (els.length - 1 !== page) setPage(els.length - 1);
          return;
        }
        for (let i = 0; i < els.length; i += 1) {
          const el = els[i];
          if (el && el.getBoundingClientRect().bottom > READING_LINE) {
            if (i !== page) setPage(i);
            return;
          }
        }
      });
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(raf);
    };
  }, [page, setPage, settling]);

  // Coming back to Read: if the voice is mid-lesson (playing OR paused in
  // Watch or Listen), open on the paragraph it is in -- that is the newest
  // place. Otherwise open on the saved reading page. Once per visit.
  const landedRef = useRef(false);
  const [landedAt, setLandedAt] = useState(0);
  useEffect(() => {
    if (landedRef.current) return;
    landedRef.current = true;
    const to = narratedPara >= 0 ? narratedPara : page;
    if (to !== page) setPage(to);
    if (to > 0) {
      setLandedAt(to);
      land(
        () => paraRefs.current[to],
        (el) => scrollToPara(el, true)
      );
    }
  }, [narratedPara, page, setPage, land]);

  // Map the rendered words once per text, then paint the spoken sentence.
  useEffect(() => {
    const follow = buildFollowMap(textRef.current);
    followRef.current = { follow, spans: follow ? alignSegmentSpans(follow, n.segments) : [] };
    return () => clearReadingHighlights();
  }, [paragraphs, n.segments]);
  useEffect(() => {
    if (!narrating) {
      clearReadingHighlights();
      return;
    }
    const { follow, spans } = followRef.current;
    const span = spans[n.idx];
    const range = follow && span ? rangeFor(follow, span.start, span.end) : null;
    if (range) highlightSegment(range);
    // Auto-scroll: while the voice plays, the page scrolls with it.
    if (autoTurn && isPlaying) {
      const hero = pinned && heroRef.current ? heroRef.current.getBoundingClientRect() : null;
      if (range && range.getBoundingClientRect) keepInView(range.getBoundingClientRect(), hero ? Math.max(70, hero.bottom + 8) : 70);
      else if (narratedPara >= 0) scrollToPara(paraRefs.current[narratedPara]);
    }
  }, [narrating, n.idx, autoTurn, isPlaying, narratedPara, pinned]);

  const readAloud = () => {
    if (isPlaying) return n.pause();
    if (n.status === 'paused' && segPara[n.idx] === page) return n.resume();
    const want = n.resumedFrom > 0 ? n.resumedFrom : n.idx;
    n.jumpTo(segPara[want] === page && !narrating ? want : firstSeg[page]);
  };

  const setScale = (i) => {
    const at = Math.max(0, Math.min(SCALES.length - 1, i));
    setScaleAt(at);
    saved.set(SCALE_KEY, SCALES[at]);
  };
  const toggleMark = () => {
    const next = mark === page ? -1 : page;
    setMark(next);
    saved.set(BOOKMARK_KEY(lesson.id), next);
  };
  const toggleAutoTurn = () => setAutoTurn((v) => !v);

  return (
    <section className="le-read">
      {modePills}
      <LevelChips level={level} setLevel={setLevel} />
      <div className="le-book" style={{ '--le-read-scale': SCALES[scaleAt] }}>
        <BookTitle title={title} />
        {original && <p className="le-original le-original--book">{original}</p>}
        <button type="button" className={`le-aloud-cta ${isPlaying ? 'on' : ''} ${RING}`} onClick={readAloud} aria-pressed={isPlaying}>
          <Icon name="speaker" size={20} />
          <span>{isPlaying ? 'Pause Read Aloud' : n.status === 'paused' ? 'Resume Read Aloud' : 'Read Aloud'}</span>
        </button>
        {number != null && (
          <div className="le-book-rule">
            <span aria-hidden="true" />
            <LessonBadge number={number} className="le-badge--book" />
            <span aria-hidden="true" />
          </div>
        )}
        <ReadTime paragraphs={paragraphs} level={level} aloud={n.total} />
        {n.note || null}
        <WordFirst refs={lesson.anchor?.ref} />
        {landedAt > 0 && !narrating && (
          <p className="le-resume-note" data-testid="le-read-landed">
            Picked up where you left off: paragraph {landedAt + 1} of {count}.{' '}
            <button
              type="button"
              className={`le-start-over ${RING}`}
              onClick={() => {
                setLandedAt(0);
                go(0);
              }}
              data-testid="le-read-from-top"
            >
              Start from the top
            </button>
          </p>
        )}
        {keptPage > 0 && !narrating && page < keptPage && (
          <p className="le-resume-note" data-testid="le-read-kept">
            You stopped at paragraph {keptPage + 1} of {count}.{' '}
            <button type="button" className={`le-start-over ${RING}`} onClick={() => go(keptPage)} data-testid="le-read-go-to-place">
              Go there
            </button>
          </p>
        )}
        {/* THE WORD AND THE VOICE COME BEFORE THE PICTURE (DR-2184). On his phone the picture filled the
            first screen and hid the anchor verse and Read Aloud behind the bottom bar. */}
        <figure className={`le-read-hero${pinned ? ' le-read-hero--pinned' : ''}`} ref={heroRef} data-testid="le-read-hero" data-pinned={pinned || undefined}>
          <CoverImage image={record?.image} alt={record?.imageAlt} className="le-read-hero-img" />
        </figure>
        <ReadSections paragraphs={paragraphs} page={page} onGo={go} />
        <article className="le-book-text" ref={textRef}>
          {paragraphs.map((p, i) => {
            const { lead, rest } = sectionLeadOf(p);
            return (
              <React.Fragment key={i}>
                {lead && i > 0 && (
                  <div className="le-ornament" aria-hidden="true" data-read-skip="">
                    ❖
                  </div>
                )}
                <p
                  ref={(el) => (paraRefs.current[i] = el)}
                  className={`le-book-p ${i === 0 ? 'le-book-p--first' : ''} ${mark === i ? 'marked' : ''} ${narratedPara === i ? 'narrating' : ''}${hl[paraKeys[i]] ? ` le-hl le-hl--${hl[paraKeys[i]]}` : ''}${pen ? ' le-hl-pick' : ''}`}
                  data-highlight={hl[paraKeys[i]] || undefined}
                  {...(pen
                    ? {
                        role: 'button',
                        tabIndex: 0,
                        'aria-label': `Highlight paragraph ${i + 1}${hl[paraKeys[i]] ? `, now ${hl[paraKeys[i]]}` : ''}`,
                        onClick: () => highlight(i),
                        onKeyDown: (e) => {
                          if (e.key === 'Enter' || e.key === ' ') {
                            e.preventDefault();
                            highlight(i);
                          }
                        },
                      }
                    : {})}
                >
                  {lead && <strong className="le-book-lead">{lead} </strong>}
                  {i === 0 && /^[A-Za-z]/.test(rest) ? (
                    <>
                      <span className="le-dropcap">{rest[0]}</span>
                      {renderWithVerses(rest.slice(1), `p${i}`, linkNamed)}
                    </>
                  ) : (
                    renderWithVerses(rest, `p${i}`, linkNamed)
                  )}
                </p><WholeLesson paragraph={p} />
                {i === 0 && lesson.bigIdea && !bigIdeaInText && (
                  <aside className="le-keyteach" data-read-skip="">
                    <span className="le-keyteach-k">KEY TEACHING</span>
                    <p>{lesson.bigIdea}</p>
                  </aside>
                )}
              </React.Fragment>
            );
          })}
        </article>
        <LessonConversation lesson={lesson} />
      </div>
      <div className="le-readdock">
        {showSections && sections.length > 0 && (
          <ol className="le-chapters le-chapters--read" data-testid="le-read-chapters">
            {sections.map((c, i) => {
              const here = sections.reduce((h, x, j) => (x.at <= (narrating ? segPara[n.idx] : page) ? j : h), -1) === i;
              return (
                <li key={c.at}>
                  <button
                    type="button"
                    className={`le-chapter ${here ? 'is-here' : ''} ${RING}`}
                    aria-current={here ? 'true' : undefined}
                    onClick={() => {
                      setShowSections(false);
                      if (narrating) n.jumpTo(firstSeg[c.at]);
                      go(c.at);
                    }}
                  >
                    <span>
                      {i + 1}. {c.lead}
                    </span>
                  </button>
                </li>
              );
            })}
          </ol>
        )}
        {!narrating && <ReadBar paragraphs={paragraphs} level={level} textRef={textRef} line={READING_LINE} />}
        {narrating && (
          <div className="le-narrate" role="group" aria-label="Read Aloud">
            <div className="le-narrate-progress" aria-hidden="true">
              <div style={{ width: `${n.pct}%` }} />
            </div>
            <button type="button" className={`le-nb ${RING}`} onClick={() => n.skip(-1)} aria-label="Rewind one sentence">
              ↺
            </button>
            <button type="button" className={`le-nb le-nb--play ${RING}`} onClick={readAloud} aria-label={isPlaying ? 'Pause' : 'Resume'}>
              {isPlaying ? '❚❚' : '▶'}
            </button>
            <button type="button" className={`le-nb ${RING}`} onClick={() => n.skip(1)} aria-label="Forward one sentence">
              ↻
            </button>
            <span className="le-narrate-time">
              {n.elapsed} / {n.total}
            </span>
            <span className="le-spacer" />
            <button type="button" className={`le-nchip ${RING}`} onClick={n.cycleSpeed} aria-label={`Speed ${n.speedLabel}`}>
              {n.speedLabel}
            </button>
            <button type="button" aria-pressed={autoTurn} className={`le-nchip ${autoTurn ? 'on' : ''} ${RING}`} onClick={toggleAutoTurn}>
              Auto-scroll
            </button>
            {record && record.image && record.image.src && (
              <button
                type="button"
                aria-pressed={pinPicture}
                className={`le-nchip ${pinPicture ? 'on' : ''} ${RING}`}
                onClick={togglePin}
                data-testid="le-pin-picture-dock"
              >
                Picture
              </button>
            )}
          </div>
        )}
        <div className="le-bookbar">
          {!narrating && (
            <button type="button" className={`le-bb le-bb--aloud ${RING}`} onClick={readAloud} aria-label="Read Aloud from this page">
              <Icon name="speaker" size={18} />
              Read Aloud
            </button>
          )}
          <button type="button" className={`le-bb ${RING}`} onClick={() => setScale(scaleAt - 1)} aria-label="Smaller text" disabled={scaleAt === 0}>
            A−
          </button>
          <button
            type="button"
            className={`le-bb ${RING}`}
            onClick={() => setScale(scaleAt + 1)}
            aria-label="Larger text"
            disabled={scaleAt === SCALES.length - 1}
          >
            A+
          </button>
          {sections.length > 0 && (
            <button
              type="button"
              aria-expanded={showSections}
              className={`le-bb le-bb--text ${showSections ? 'on' : ''} ${RING}`}
              onClick={() => setShowSections((v) => !v)}
              data-testid="le-read-chapters-toggle"
            >
              ☰ Chapters
            </button>
          )}
          <button
            type="button"
            aria-pressed={mark === page}
            className={`le-bb ${mark === page ? 'on' : ''} ${RING}`}
            onClick={toggleMark}
            aria-label="Bookmark this paragraph"
          >
            {mark === page ? '★' : '☆'}
          </button>
          <button
            type="button"
            aria-pressed={pen}
            className={`le-bb le-bb--text ${pen ? 'on' : ''} ${RING}`}
            onClick={() => setPen((v) => !v)}
            data-testid="le-highlight-pen"
          >
            {pen ? 'Done highlighting' : 'Highlight'}
          </button>
          {pen && (
            <span className="le-hl-hint" role="status" data-read-skip="">
              Tap a paragraph to mark it. Tap again to change the color or clear it.
            </span>
          )}
          {mark >= 0 && mark !== page && (
            <button type="button" className={`le-bb le-bb--text ${RING}`} onClick={() => go(mark)}>
              Go to bookmark
            </button>
          )}
          {record && record.image && record.image.src && (
            <button
              type="button"
              aria-pressed={pinPicture}
              className={`le-bb le-bb--text ${pinPicture ? 'on' : ''} ${RING}`}
              onClick={togglePin}
              data-testid="le-pin-picture"
            >
              {pinPicture ? 'Picture on' : 'Picture off'}
            </button>
          )}
          <FullScreenButton className={`le-bb le-bb--text le-bb--full ${RING}`} /><span className="le-spacer" />
        </div>
      </div>
    </section>
  );
}
