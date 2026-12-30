// LessonPresent — one lesson on the projector or the LED wall, from the new look (DR-2374).
// Darrell, 2026-12-25: "Where is the function of the old systems projector and led screen in
// front of the church". It is the SAME Presenter the classic page opens (DR-0451, DR-0453):
// your screen has the notes, the timer and the controls; "Open the class screen" puts the
// slides and the Word on the second display. A deck played to its end counts as read.
import React from 'react';
import Presenter from '../Presenter.jsx';
import { lessonPresentable } from '../../lib/presentable.js';
import { deckVersion } from '../../lib/lesson-read-mark.js';
import { finishPlace } from '../../lib/learn-resume.js';

// The deck's own bands: it has no youth text of its own, so youth is taught from teen.
const DECK_LEVEL = { child: 'child', youth: 'teen', teen: 'teen', adult: null, senior: 'senior' };
const ROOM = { child: 'child', youth: 'teen', teen: 'teen', adult: 'adult', senior: 'adult' };

export default function LessonPresent({ lesson, course, courseKey, level = 'adult', onClose }) {
  const meta = (course && course.meta) || {};
  return (
    <Presenter
      presentable={lessonPresentable(lesson, {
        level: DECK_LEVEL[level] || null,
        handsOnLabel: meta.handsOnLabel || 'In the app',
        courseTitle: meta.title || '',
      })}
      initialAge={ROOM[level] || 'adult'}
      startOnScreen
      onClose={onClose}
      onFinished={(end) => {
        try {
          finishPlace({ courseKey, lessonId: lesson.id, version: deckVersion(lesson, end && end.age), whole: true });
        } catch {
          /* the reading stands either way */
        }
      }}
    />
  );
}
