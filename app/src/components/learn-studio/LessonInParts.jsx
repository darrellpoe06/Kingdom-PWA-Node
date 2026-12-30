// A lesson in as many sittings as this age needs (DR-2341). Part 1 is the lesson, with the heart
// of what its people said; the rest of what they said, how their trade works, and who they agree
// or disagree with come after it as Part 2, Part 3. Each part reads, plays and lands like a lesson.
import React, { useEffect, useMemo, useState } from 'react';
import LessonExperience from './LessonExperience.jsx';
import { LessonPartsContext } from './lesson-parts-context.js';
import { partLesson, sittings, wantsAll, keepLength } from '../../lib/lesson-people.js';
import { recordLesson } from '../../lib/usage-events.js';
import { lastLessonMode } from '../../lib/learn-last-mode.js';

export default function LessonInParts({ lesson, initialLevel, initialMode, ...props }) {
  const course = props.record && props.record.courseKey;
  useEffect(() => {
    recordLesson(course, lesson.id);
  }, [course, lesson.id]); // on their record, and one tap opens it again (DR-2536)
  const [at, setAt] = useState(() => ({ part: 1, level: initialLevel, all: wantsAll() }));
  const shown = useMemo(() => partLesson(lesson, at.part), [lesson, at.part]);
  const value = useMemo(
    () => ({
      part: at.part,
      all: at.all,
      // How many parts it has when it is read in parts; 1 means there is nothing to choose.
      split: (level) => sittings(lesson, level, false),
      count: (level) => (at.all ? 1 : sittings(lesson, level, false)),
      choose: (all, level) => {
        keepLength(all);
        setAt({ part: 1, level, all });
      },
      go: (part, level) => {
        setAt((was) => ({ ...was, part, level }));
        try {
          window.scrollTo(0, 0);
        } catch {
          /* no window */
        }
      },
    }),
    [lesson, at.part, at.all]
  );
  const first = at.part === 1 && at.level === initialLevel;
  return (
    <LessonPartsContext.Provider value={value}>
      <LessonExperience
        {...props}
        key={`${shown.id}:${at.all ? 'all' : 'parts'}`}
        lesson={shown}
        initialLevel={at.level}
        initialMode={first ? initialMode : lastLessonMode() || initialMode}
        lessonTools={at.part === 1 ? props.lessonTools : null}
        autoPlay={first && props.autoPlay}
        fromTop={at.part > 1 || props.fromTop}
        toExam={first && props.toExam}
      />
    </LessonPartsContext.Provider>
  );
}
