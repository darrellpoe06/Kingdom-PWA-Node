// =============================================================================
// KidsAdventure — this week's lesson, read as a journey (DR-1508)
// =============================================================================
// The existing lesson, the existing machinery, a child's frame: the band's
// own opening in a speech bubble (never rewritten), the anchor verse from the
// hosted KJV, the age-paced plan that already exists (AgePacedLesson), the
// lesson's real quiz (QuizBlock, with the Little Learners read-aloud rule
// extended to the Kids door), Ask Ari in child mode (the same /llm/chat seam,
// honest when it is offline), and Color it (the existing coloring page). A
// pass writes the same learner record Learn writes, signed in.
//
// Darrell, 2026-11-18: "Can we also have a scroll version as an option?" The
// lesson reads two ways, remembered on the device: STEP BY STEP (the paced
// plan, one segment at a time) or SCROLL (the whole lesson on one page, the
// same parts stacked). Since DR-2398 both are KidsReader: Read to me at the top, one
// big number a page, its picture, and the whole screen with text size on it.
import React, { useEffect, useMemo, useRef, useState } from 'react';
import { verseText } from '../../lib/bible-kjv.js';
import { useTextToSpeech } from '../../lib/tts.js';
import { lessonPlanForAge, bandOpening } from '../../lib/learn-framework.js';
import { tutorTroubleWords } from '../../lib/class-tutor.js';
import { askAri } from '../../lib/ask-ari.js';
import { LIVING_LESSONS_TUTOR_META } from '../../lib/living-lessons-class.js';
import { LITTLE_LEARNERS_TUTOR_META } from '../../lib/little-learners-class.js';
import { saveLearnerRecord } from '../../lib/learner-records-sync.js';
import { lessonHere } from '../../lib/lesson-here.js';
import { aboutMinutes, lessonCards } from '../../lib/kids/lesson-cards.js';
import { QuizBlock } from '../ChurchLearn.jsx';
import KidsReader from './KidsReader.jsx';
import ColoringSheet from '../ColoringSheet.jsx';
import { GuideBubble, ShotSlot, Shot, AriStar, KZ_FOCUS } from './GuideArt.jsx';
import { latestTurnFirst } from '../../lib/newest-first.js';
import { withLevelQuiz } from '../../lib/quiz-at-level.js';
import { attemptIntegrity, READ_FLOOR } from '../../lib/test-integrity.js';
import { countWords, useReadingClock } from '../../lib/reading-clock.js';

/** The same score again this soon is the button pressed twice, not another try (DR-2654). */
export const SAME_TRY_MS = 10000;

/** Ari's meta for a child in the Kids Zone: child mode on, whichever course the lesson is from. */
export function kidsTutorMeta(courseKey, band = 'child') {
  const base = courseKey === 'little-learners' ? LITTLE_LEARNERS_TUTOR_META : LIVING_LESSONS_TUTOR_META;
  const who = band === 'child' ? 'a child about 6 to 10 years old' : band === 'youth' ? 'a young person about 11 to 14' : 'a teenager about 15 to 17';
  return {
    ...base,
    childMode: true,
    intro: `You are Ari, a kind, patient helper for ${who} reading this lesson in the Love Corner Kids Zone.`,
  };
}

export const LESSON_MODE_KEY = 'poetech.kids.lessonMode';
/** The way the lesson reads on this device: 'steps' or 'scroll'. */
export function readLessonMode(storage = typeof window !== 'undefined' ? window.localStorage : null) {
  try {
    const v = storage && storage.getItem(LESSON_MODE_KEY);
    return v === 'scroll' ? 'scroll' : 'steps';
  } catch {
    return 'steps';
  }
}
export function writeLessonMode(mode, storage = typeof window !== 'undefined' ? window.localStorage : null) {
  try {
    if (storage) storage.setItem(LESSON_MODE_KEY, mode === 'scroll' ? 'scroll' : 'steps');
  } catch {
    /* a device with no storage still reads */
  }
}
/** The words of a segment, whichever shape the plan gives it. */
export function segmentWords(seg) {
  return typeof seg === 'string' ? seg : (seg && (seg.text || seg.body)) || '';
}

const squash = (t) =>
  String(t || '')
    .replace(/\s+/g, ' ')
    .trim();
/**
 * Is the opening already the start of the reading right below it? Measured
 * 2026-11-25: 946 of 946 Kids/Youth/Teen lessons showed the same first words
 * twice (the bubble, then section one). Darrell: "the first few paragraphs of
 * the lessons are repeated... why?" Pure.
 */
export function openingRepeats(opening, firstSection) {
  const o = squash(opening);
  return !!o && squash(firstSection).startsWith(o.slice(0, Math.min(o.length, 80)));
}

/** What the bubble says: the first of opening / title / big idea that the reading does not already begin with, or nothing. */
export function bubbleFor(opening, title, bigIdea, firstSection) {
  return [opening, title, bigIdea].find((t) => squash(t) && !openingRepeats(t, firstSection)) || '';
}

/** The first reference of an anchor like "1 Thessalonians 5:21; Proverbs 25:2". */
export function firstRef(anchor) {
  return String((anchor && anchor.ref) || '')
    .split(';')[0]
    .trim();
}

/** Ask Ari, in the zone: a small chat that says plainly when Ari is resting. */
export function AriChat({ module, meta, band = 'child', ask = askAri, firstQuestion = '' }) {
  const [messages, setMessages] = useState([]);
  const [draft, setDraft] = useState('');
  const [busy, setBusy] = useState(false);
  const askedFirst = useRef(false);
  const send = async (e, given = null) => {
    if (e && e.preventDefault) e.preventDefault();
    const text = String(given != null ? given : draft).trim();
    if (!text || busy) return;
    const next = messages.concat([{ role: 'user', content: text }]);
    setMessages(next);
    setDraft('');
    setBusy(true);
    let res;
    try {
      // A "resting" line is the screen's own words, never part of the talk Ari is sent.
      res = await ask(
        module,
        next.filter((m) => !m.offline),
        { courseMeta: meta, band }
      );
    } catch (err) {
      res = { ok: false, error: String(err) };
    }
    setBusy(false);
    setMessages(
      next.concat([
        {
          role: 'assistant',
          content: res && res.ok ? res.reply : 'Ari is resting right now. Ask a grown-up, or try again in a minute.',
          offline: !(res && res.ok),
          lesson: (res && res.ok && res.lesson && res.lesson.lessonId !== (module && module.id) && res.lesson) || null,
          from: (res && res.source) || null,
          why: res && res.ok ? null : tutorTroubleWords(res && res.error),
        },
      ])
    );
  };
  // A question typed on the Ask Ari card (Darrell 2026-11-18: "How do they
  // ask Ari? No options?!") arrives here and is asked at once, once.
  useEffect(() => {
    if (firstQuestion && !askedFirst.current) {
      askedFirst.current = true;
      send(null, firstQuestion);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [firstQuestion]);
  return (
    <div className="kz-panel" data-testid="ari-chat" style={{ borderColor: 'var(--kz-violet)' }}>
      <h3>
        <AriStar className="kz-star" /> Ask Ari about this lesson
      </h3>
      <div className="kz-chat" aria-live="polite">
        <form onSubmit={send}>
          <input
            value={draft}
            onChange={(e) => setDraft(e.target.value)}
            placeholder="Ask about the lesson…"
            aria-label="Ask Ari"
            data-testid="ari-input"
            maxLength={300}
          />
          <button type="submit" className={`kz-act violet ${KZ_FOCUS}`} style={{ flex: '0 0 auto' }} disabled={busy || !draft.trim()} data-testid="ari-send">
            {busy ? '…' : 'Ask'}
          </button>
        </form>
        {messages.length === 0 && <p className="lc-small">Ari answers from the Word and our lessons. If no lesson has the answer yet, your question goes to the teachers, without your name. A grown-up can read everything here.</p>}
        {latestTurnFirst(messages).map((m, i) => (
          <div key={i} className={`kz-msg ${m.role === 'user' ? 'me' : 'ari'}`} data-offline={m.offline ? 'true' : undefined}>
            {m.from === 'lesson' && <small className="kz-why">Here is what a lesson says:</small>}
            {m.content}
            {m.lesson && (
              <a className="kz-why" style={{ display: 'block', padding: '.625rem 0', textDecoration: 'underline' }} href={lessonHere(m.lesson)} data-testid="ari-lesson">
                Open the lesson: {m.lesson.title}
              </a>
            )}
            {m.why && (
              <small className="kz-why" data-testid="ari-why">
                For a grown-up: {m.why}
              </small>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}

export default function KidsAdventure({
  pick,
  module,
  band = 'child',
  signedIn = false,
  loadVerse = verseText,
  saveRecord = saveLearnerRecord,
  ask = askAri,
  onBack = null,
  backLabel = '◀ Back',
  shotList = undefined,
  firstQuestion = '',
}) {
  const plan = useMemo(() => (module ? lessonPlanForAge(module, band) : null), [module, band]);
  // bandOpening returns { text, levelId, own, band }; the words are what the child reads.
  const opening = useMemo(() => {
    const o = module ? bandOpening(module, band) : null;
    return o && typeof o === 'object' ? String(o.text || '') : String(o || '');
  }, [module, band]);
  const ref = firstRef(module && module.anchor);
  const [verse, setVerse] = useState(null);
  const [saved, setSaved] = useState('');
  const [mode, setMode] = useState(() => readLessonMode());
  const scroll = mode === 'scroll';
  const pickMode = (m) => {
    setMode(m);
    writeLessonMode(m);
  };
  const tts = useTextToSpeech();
  useEffect(() => {
    let alive = true;
    setVerse(null);
    if (!ref) {
      setVerse('');
      return undefined;
    }
    Promise.resolve()
      .then(() => loadVerse(ref))
      .then((t) => {
        if (alive) setVerse(String(t || ''));
      })
      .catch(() => {
        if (alive) setVerse('');
      });
    return () => {
      alive = false;
    };
  }, [ref, loadVerse]);
  const lesson = useMemo(() => lessonCards(plan ? plan.segments.map(segmentWords).filter(Boolean).join(' ') : '', band), [plan, band]);
  const check = useRef(null);
  // How long this lesson really had, and how much of it was met (DR-2654).
  const reached = useRef(0);
  const lastTry = useRef({ at: 0, pct: null });
  useEffect(() => {
    reached.current = 0;
    lastTry.current = { at: 0, pct: null };
  }, [module && module.id, band]); // eslint-disable-line react-hooks/exhaustive-deps
  const words = useMemo(() => lesson.pages.reduce((n, p) => n + countWords(p.text), 0), [lesson]);
  useReadingClock(signedIn && module ? module.id : '', {
    courseKey: pick ? pick.courseKey : null,
    band,
    words,
    listening: !!(tts && tts.isReading),
    reached: () => reached.current,
  });
  if (!module || !plan)
    return (
      <p className="lc-notice" data-testid="adventure-missing">
        This week's lesson could not be found in its course. Open Learn to read it there.
      </p>
    );
  const meta = kidsTutorMeta(pick ? pick.courseKey : module.courseKey, band);
  const record = async (fields) => {
    if (!signedIn) {
      setSaved('signed-out');
      return { skipped: 'signed-out' };
    }
    try {
      const r = await saveRecord({ lessonId: module.id, courseKey: pick ? pick.courseKey : undefined, ageBand: band, ...fields });
      // A save that failed is never called saved (DR-2399).
      setSaved(!r || (!r.error && !r.skipped) ? 'saved' : r.held ? 'held' : r.skipped ? 'signed-out' : 'error');
      return r;
    } catch (e) {
      setSaved('error');
      return { error: e };
    }
  };
  const bubble = bubbleFor(opening, (pick && pick.title) || module.title, module.bigIdea, segmentWords(plan.segments[0]));
  const verseWords =
    verse === null
      ? 'Loading the verse from the Word…'
      : verse || `The words of ${ref} are not on this device yet. Open the Scripture tab once while online and they will be.`;
  const pages = [...(ref ? [{ kind: 'verse', heading: '', text: verse ? `"${verse}"` : verseWords, ref, refs: [] }] : []), ...lesson.pages];
  return (
    <div className="kz-adventure" data-testid="kids-adventure" data-lesson={module.id} data-band={band}>
      {/* The bubble greets with the lesson's name when the reading below already
          begins with the opening, so no child reads the same words twice. */}
      {bubble && (
        <div className="kz-bubble-big" data-testid="adventure-opening">
          {bubble}
        </div>
      )}
      <KidsReader
        key={module.id}
        pages={pages}
        title={(pick && pick.title) || module.title}
        lessonId={module.id}
        scroll={scroll}
        minutes={aboutMinutes(pages.reduce((n, p) => n + p.text.split(/\s+/).length, 0))}
        tts={tts}
        fallback={
          <Shot
            id="home-hero"
            alt=""
            list={shotList}
            fallback={<ShotSlot id="home-hero" what="your guides in this week's story (a render from the collection)" />}
          />
        }
        onReach={(f) => {
          reached.current = Math.max(reached.current, f);
        }}
        onHeard={() => {
          reached.current = 1;
          record({ completedAt: new Date().toISOString(), readEvidenceAt: new Date().toISOString() });
        }}
        onFinish={() => {
          // Finished is the child's own word; that it was read is said only when the pages were met.
          record({ completedAt: new Date().toISOString(), ...(reached.current >= READ_FLOOR ? { readEvidenceAt: new Date().toISOString() } : {}) });
          if (check.current && check.current.scrollIntoView) check.current.scrollIntoView({ block: 'start' });
        }}
      />
      <div className="kz-chips" role="radiogroup" aria-label="How to read this lesson" data-testid="adventure-mode">
        <button
          type="button"
          role="radio"
          aria-checked={!scroll}
          className={`kz-chip ${KZ_FOCUS}`}
          onClick={() => pickMode('steps')}
          data-testid="adventure-mode-steps"
        >
          One page at a time
        </button>
        <button
          type="button"
          role="radio"
          aria-checked={scroll}
          className={`kz-chip ${KZ_FOCUS}`}
          onClick={() => pickMode('scroll')}
          data-testid="adventure-mode-scroll"
        >
          The whole lesson, scrolling
        </button>
      </div>
      {lesson.talk && (
        <details className="kz-panel" data-testid="adventure-talk">
          <summary className={`kz-talk ${KZ_FOCUS}`}>Talk about it together</summary>
          <p>{lesson.talk.replace(/^\s*TALK ABOUT IT TOGETHER\b[.:]?\s*/, '')}</p>
        </details>
      )}
      <div className="kz-actions">
        <a
          className={`kz-act plain ${KZ_FOCUS}`}
          href={lessonHere({ courseKey: pick ? pick.courseKey : undefined, lessonId: module.id })}
          data-testid="adventure-learn"
        >
          Open in Learn
        </a>
        {onBack && (
          <button type="button" className={`kz-act plain ${KZ_FOCUS}`} onClick={onBack} data-testid="adventure-exit">
            {backLabel}
          </button>
        )}
      </div>
      <div ref={check} />
      <GuideBubble who="girl" shot="girl-encourage" right list={shotList}>
        You read it! Now a quick check. The answer is in what you just heard.
      </GuideBubble>
      <div className="kz-panel quiz" data-testid="adventure-quiz">
        <QuizBlock
          key={band}
          module={{ ...withLevelQuiz(module, band), readOptionsAloud: band === 'child' }}
          onRecord={(id, q) => {
            const before = lastTry.current;
            lastTry.current = { at: Date.now(), pct: q.pct };
            if (before.pct === q.pct && Date.now() - before.at < SAME_TRY_MS) return undefined;
            // How it was taken reaches the record for a child too: until 2027-01-01 no child's ever did.
            const taken = attemptIntegrity({ reached: reached.current, ms: q.ms, questions: q.questions });
            record({ quiz: { passed: q.passed, pct: q.pct, at: q.at, attempts: 1, taken } });
            return undefined;
          }}
        />
        {saved === 'signed-out' && (
          <p className="lc-small" role="status" data-testid="adventure-saved">
            Sign in and this check lights a stop on your map.
          </p>
        )}
        {saved === 'saved' && (
          <p className="lc-small" role="status" data-testid="adventure-saved">
            Saved. That stop is lit on your map.
          </p>
        )}
        {saved === 'held' && (
          <p className="lc-small" role="status" data-testid="adventure-saved">
            Kept on this device. It joins your record by itself as soon as the app can reach it.
          </p>
        )}
        {saved === 'error' && (
          <p className="lc-small" role="status" data-testid="adventure-saved">
            Your stop could not be saved. Tap “I finished!” once more when you are online.
          </p>
        )}
      </div>
      <AriChat module={module} meta={meta} band={band} ask={ask} firstQuestion={firstQuestion} />
      <ColoringSheet module={module} signedIn={signedIn} />
    </div>
  );
}
