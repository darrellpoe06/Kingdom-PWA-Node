// =============================================================================
// LessonFunctions — what the old lesson page could do, in the new look (DR-2375)
// =============================================================================
// Darrell, 2026-12-25, landing on the old page again: "Why do we see the older
// system?!!! Workflows are keeping functions and being wise... so we don't lose
// what we want". Every function that page still held alone is here: mark it done,
// open the app tool the lesson teaches, where it sits on the timeline, the
// teacher, the leader's run of show (Governor only, as before), and everything
// that travels with the lesson (LessonMore, the same component the old page uses).
// The heavy parts mount when their fold is opened, so a lesson opens as fast.
// =============================================================================
import React, { useState } from 'react';
import LessonMore from '../LessonMore.jsx';
import LessonTeacher from '../LessonTeacher.jsx';
import DiscernmentStages from '../DiscernmentStages.jsx';
import ShowTheWordToggle from '../ShowTheWordToggle.jsx';
import { LessonRunOfShow } from '../LessonFlow.jsx';
import { timelineContextFor } from '../../lib/lesson-timeline-context.js';

const RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';

function Fold({ title, testId, children }) {
  const [open, setOpen] = useState(false);
  return (
    <details className="le-more" open={open} onToggle={(e) => setOpen(e.currentTarget.open)} data-testid={testId}>
      <summary className={`le-more-sum ${RING}`}>{title}</summary>
      {open && <div className="le-more-body">{children}</div>}
    </details>
  );
}

export default function LessonFunctions({
  lesson,
  course,
  signedIn = false,
  done = false,
  onDone = null, // () => void: marks it done, or takes the mark away
  launch = null, // { label, go }: the app surface this lesson practices on
  openLesson,
  leader = false, // the facilitator guide is the Governor's, as it always was
  units = {},
  sessionMinutes = undefined,
  ageBand,
  levelOverride = null,
}) {
  const when = timelineContextFor(lesson, { limit: 2 });
  const years = when.flatMap((c) => c.years).slice(0, 2);
  const handsOnLabel = (course.meta && course.meta.handsOnLabel) || 'In the app';
  const noun = units.noun || 'lesson';
  return (
    <div className="le-functions" data-testid="le-functions" data-read-skip="">
      <div className="le-end-row">
        {onDone && (
          <button type="button" className={`le-fn ${done ? 'on' : ''} ${RING}`} aria-pressed={done} onClick={onDone} data-testid="le-done">
            {done ? '✓ Done' : `Mark this ${noun} done`}
          </button>
        )}
        {launch && (
          <button type="button" className={`le-fn ${RING}`} onClick={launch.go} data-testid="le-launch">
            {launch.label} →
          </button>
        )}
      </div>
      {when.length > 0 && (
        <p className="le-conversation-sub" data-testid="le-timeline">
          <strong>On the timeline:</strong> {when.map((c) => c.era).join(' · ')}
          {years.length > 0 && ` · ${years.map((y) => `${y.figure} (${y.ref})`).join(' · ')}`}
        </p>
      )}
      <LessonTeacher module={lesson} className="mb-2" />
      {lesson.issue && (
        <Fold title="Walk through it, stage by stage" testId="le-issue">
          <DiscernmentStages issue={lesson.issue} />
        </Fold>
      )}
      <Fold title="More with this lesson: talk together, color, search it out" testId="le-more">
        <ShowTheWordToggle />
        <LessonMore
          module={lesson}
          course={course}
          schedule={course.schedule || []}
          signedIn={signedIn}
          handsOnLabel={handsOnLabel}
          unitNoun={noun}
          openLesson={openLesson}
        />
      </Fold>
      {leader && lesson.facilitator && (
        <Fold title="Facilitator guide" testId="le-facilitator">
          <LessonRunOfShow
            module={lesson}
            baseMinutes={sessionMinutes}
            ageBand={ageBand}
            levelOverride={levelOverride}
            sessionLabel={units.sessionLabel}
            handsOnLabel={handsOnLabel}
          />
        </Fold>
      )}
    </div>
  );
}
