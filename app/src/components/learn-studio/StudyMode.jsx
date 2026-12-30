// =============================================================================
// StudyMode -- the Study screen of an open lesson
// =============================================================================
// Moved whole out of LessonExperience.jsx (DR-2184) when that file reached its size
// limit. Nothing on the screen changed. The stories block is handed in by the
// lesson, so the two files do not import each other.
// =============================================================================
import React, { useEffect, useRef, useState } from 'react';
import StudyQuiz from './StudyQuiz.jsx';
import AskAri from './AskAri.jsx';
import { ARI } from '../../lib/ari.js';
import { Icon, CoverImage, saved, KeyPoints, ScriptureList } from './lesson-parts.jsx';
import { ExperienceToolsContext } from './LessonExperienceTools.jsx';
import { withLevelQuiz } from '../../lib/quiz-at-level.js';

const RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const NOTES_KEY = (id) => `poe-lesson-experience:${id}:notes`;

function StudySection({ icon, title, open = false, children }) {
  return (
    <details className="le-acc" open={open}>
      <summary className={`le-acc-sum ${RING}`}>
        <span className="le-acc-icon">
          <Icon name={icon} size={20} />
        </span>
        <span className="le-acc-title">{title}</span>
        <span className="le-acc-chev" aria-hidden="true">
          ⌄
        </span>
      </summary>
      <div className="le-acc-body">{children}</div>
    </details>
  );
}

// STUDY — the reference's study guide, filled only from the lesson's own
// fields: anchor + verses, big idea + benefits, discussion prompts, the
// in-app practice and the REAL quiz with its real explanations.
export default function StudyMode({ lesson: whole, level = 'adult', record, number, verses, conversation = null, toExam = false }) {
  const lesson = withLevelQuiz(whole, level); // the questions of the level being read (DR-2562)
  const tools = React.useContext(ExperienceToolsContext);
  const [notes, setNotes] = useState(() => saved.get(NOTES_KEY(lesson.id), ''));
  const prompts = lesson.facilitator?.discussionPrompts || [];
  const questions = lesson.quiz?.questions || [];
  // TAKE THE EXAM LANDS ON THE EXAM (DR-2374). The lesson opens at its top first (DR-2193), so this
  // runs after the paint, and once more when the pictures above it have settled.
  const exam = useRef(null);
  useEffect(() => {
    if (!toExam) return undefined;
    const go = () => exam.current && typeof exam.current.scrollIntoView === 'function' && exam.current.scrollIntoView({ block: 'start' });
    const timers = [setTimeout(go, 60), setTimeout(go, 500)];
    const stop = () => timers.forEach(clearTimeout);
    // The reader's own touch always wins.
    window.addEventListener('touchstart', stop, { once: true, passive: true });
    window.addEventListener('wheel', stop, { once: true, passive: true });
    return () => {
      stop();
      window.removeEventListener('touchstart', stop);
      window.removeEventListener('wheel', stop);
    };
  }, [toExam]);
  return (
    <section className="le-study">
      <div className="le-study-hero">
        <CoverImage image={record?.image} alt="" className="le-study-hero-img" />
        <div className="le-study-hero-scrim" aria-hidden="true" />
        <div className="le-study-hero-text">
          <h2 className="le-study-title">Study Guide</h2>
          {number != null && <p className="le-study-sub">Lesson {number}</p>}
        </div>
      </div>

      <div className="le-study-card">
        <StudySection icon="reflect" title={`Ask ${ARI.name}`} open>
          <AskAri lesson={lesson} />
        </StudySection>
        {tools && tools.downloads && (
          <StudySection icon="notes" title="Downloads & Sharing">
            {tools.downloads}
          </StudySection>
        )}

        <StudySection icon="scripture" title="Scripture Focus">
          <ScriptureList lesson={lesson} verses={verses} />
        </StudySection>

        <StudySection icon="takeaways" title="Key Takeaways">
          <KeyPoints lesson={lesson} />
        </StudySection>

        {prompts.length > 0 && (
          <StudySection icon="reflect" title="Reflection Questions" open>
            <ol className="le-prompts">
              {prompts.map((p, i) => (
                <li key={i}>
                  <span className="le-num" aria-hidden="true">
                    {i + 1}
                  </span>
                  <span>{p}</span>
                </li>
              ))}
            </ol>
          </StudySection>
        )}

        <StudySection icon="practice" title="Practice / Exercise">
          {lesson.inApp && <p className="le-practice">{lesson.inApp}</p>}
        </StudySection>

        {questions.length > 0 && (
          <div ref={exam} data-testid="le-exam" style={{ scrollMarginTop: 'calc(var(--le-chrome-top, 0px) + 5rem)' }}>
            <StudySection icon="check" title="Check Your Understanding" open={toExam}>
              <StudyQuiz lesson={lesson} tools={tools} />
            </StudySection>
          </div>
        )}

        <StudySection icon="notes" title="My Notes">
          <label className="le-notes-label" htmlFor={`le-notes-${lesson.id}`}>
            Saved on this device only.
          </label>
          <textarea
            id={`le-notes-${lesson.id}`}
            className="le-notes"
            rows={5}
            value={notes}
            onChange={(e) => {
              setNotes(e.target.value);
              saved.set(NOTES_KEY(lesson.id), e.target.value);
            }}
          />
        </StudySection>
        <StudySection icon="people" title="Stories & Perspectives">
          {conversation}
        </StudySection>
      </div>
    </section>
  );
}
