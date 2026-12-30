// =============================================================================
// LessonEnd -- what a finished lesson offers, right where the lesson ends
// =============================================================================
// Darrell 2026-11-30: "the adult reading spaces need to put the evaluation at
// the end of the lessons so those of us who need to take them and want to don't
// have to go find them!!!!!!" and "There isn't really a share button to the new
// system or from the new system", "the share button takes you back to the old
// system... we need one quality system that has all features."
//
// MEASURED before this: the quiz lived only under Study > Check Your
// Understanding (a fourth tab, then a closed fold), and the lesson screen's only
// way to share was a button that left for the classic page. So Watch, Read and
// Listen each now end with:
//   1. the SAME quiz (StudyQuiz: same grading, same record) -- open for the
//      Adult and Senior readings, one tap away (folded) for the younger ones,
//      whose questions are written for grown-ups;
//   2. Share (the classic recorded share, DR-0698) and the lesson's downloads,
//      built by experienceTools so the same access rules decide.
// The old "open the full lesson page" button shows only when no tools were
// handed in (a surface that cannot share), so no feature is ever lost.
// =============================================================================
import React from 'react';
import StudyQuiz from './StudyQuiz.jsx';
import { LessonPartsContext } from './lesson-parts-context.js';
import { ExperienceToolsContext } from './LessonExperienceTools.jsx';
import { withLevelQuiz } from '../../lib/quiz-at-level.js';

const RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
export const GROWN_LEVELS = Object.freeze(['adult', 'senior']);

/** All of it straight through, or in parts: the listener's choice, kept for every lesson (DR-2341). */
export function LengthChoice({ level }) {
  const parts = React.useContext(LessonPartsContext);
  const count = parts ? parts.split(level) : 1;
  if (count < 2) return null;
  const choice = (all, label) => (
    <button type="button" aria-pressed={parts.all === all} className={`le-level ${parts.all === all ? 'on' : ''} ${RING}`} onClick={() => parts.choose(all, level)}>
      {label}
    </button>
  );
  return (
    <div className="le-levels" role="group" aria-label="How much at once" data-read-skip="" data-testid="le-length">
      {choice(true, 'All of it')}
      {choice(false, `In ${count} parts`)}
    </div>
  );
}

/** The way on to the next part, where this one ends (DR-2341). Nothing on a lesson of one sitting. */
export function PartNav({ level }) {
  const parts = React.useContext(LessonPartsContext);
  const count = parts ? parts.count(level) : 1;
  if (!parts || (count < 2 && parts.part < 2)) return null;
  return (
    <nav className="le-end-share" aria-label="Parts of this lesson" data-read-skip="" data-testid="le-parts">
      <h2 className="le-end-title">Part {Math.min(parts.part, count)} of {count}</h2>
      <p className="le-end-sub">
        {parts.part < count ? 'There is more from the people this lesson came from. Go on now, or come back to it.' : 'That is all of it.'}
      </p>
      <div className="le-end-row">
        {parts.part < count && (
          <button type="button" className={`le-aloud-cta ${RING}`} onClick={() => parts.go(parts.part + 1, level)}>
            Go on to Part {parts.part + 1}
          </button>
        )}
        {parts.part > 1 && (
          <button type="button" className={`le-aloud-cta ${RING}`} onClick={() => parts.go(1, level)}>
            Back to the lesson
          </button>
        )}
      </div>
    </nav>
  );
}

export default function LessonEnd({ lesson: whole, level = 'adult', onFullPage = null }) {
  const lesson = withLevelQuiz(whole, level);
  const tools = React.useContext(ExperienceToolsContext);
  if (!lesson || !lesson.id) return null;
  const questions = (lesson.quiz && lesson.quiz.questions) || [];
  const grown = GROWN_LEVELS.includes(level);
  const share = tools && tools.share;
  const downloads = tools && tools.downloads;
  if (!questions.length && !share && !downloads && !onFullPage) return <PartNav level={level} />;
  return (
    <section className="le-end" aria-label="After the lesson" data-read-skip="" data-testid="le-end">
      <PartNav level={level} />
      {questions.length > 0 &&
        (grown ? (
          <div className="le-end-quiz" data-testid="le-end-quiz">
            <h2 className="le-end-title">Check Your Understanding</h2>
            <p className="le-end-sub">
              {questions.length} question{questions.length === 1 ? '' : 's'} on this lesson. Answer each one and you are graded here.
            </p>
            <StudyQuiz key={level} lesson={lesson} tools={tools} />
          </div>
        ) : (
          <details className="le-end-quiz le-end-quiz--fold" data-testid="le-end-quiz">
            <summary className={`le-end-summary ${RING}`}>Check Your Understanding ({questions.length} questions)</summary>
            <StudyQuiz key={level} lesson={lesson} tools={tools} />
          </details>
        ))}
      {(share || downloads) && (
        <div className="le-end-share" data-testid="le-end-share">
          <h2 className="le-end-title">Share this lesson</h2>
          <div className="le-end-row">
            {share}
            {downloads}
          </div>
        </div>
      )}
      {!share && onFullPage && (
        <button type="button" className={`le-fullpage ${RING}`} onClick={onFullPage}>
          Share · Download: open the full lesson page
        </button>
      )}
    </section>
  );
}
