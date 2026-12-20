// The line that says whose work a lesson was built from (DR-2096). It sits at
// the top of the open lesson, above the words, so the reader knows before the
// first sentence that this is a discussion sent in to be weighed by the Word,
// and who made it. It is not read aloud: a narrator would speak a web address.
import React from 'react';
import { sourcesOf, sourceLabel } from '../../lib/lesson-sources.js';

export default function LessonSourceCredit({ lessonId }) {
  const sources = sourcesOf(lessonId);
  if (!sources.length) return null;
  return (
    <p className="le-source-credit" data-read-skip="" data-testid="lesson-source-credit">
      Sent in for study, to be weighed by the Word. The words belong to those who made {sources.length > 1 ? 'these' : 'it'}:{' '}
      {sources.map((s, i) => (
        <React.Fragment key={s.link}>
          {i > 0 ? '; ' : ''}
          <a href={s.link} target="_blank" rel="noopener noreferrer">
            {sourceLabel(s)}
          </a>
          {s.maker ? `, by ${s.maker}` : ''}
        </React.Fragment>
      ))}
      .
    </p>
  );
}
