// The lesson's key points and its Scripture list, shown in Watch and in Study (moved out of
// LessonExperience.jsx to keep that file under its 1500-line budget; unchanged).
import React from 'react';

export function themeLines(theme) {
  if (!theme) return [];
  return (theme.match(/\b(?:ONE|TWO|THREE|FOUR|FIVE|SIX|SEVEN|EIGHT|NINE|TEN): [^.]*(?:\([^)]*\)[^.]*)*\./g) || [theme]).map((s) => s.trim());
}

export function KeyPoints({ lesson }) {
  return (
    <div className="le-points">
      {lesson.bigIdea && <p className="le-points-big">{lesson.bigIdea}</p>}
      {Array.isArray(lesson.benefits) && (
        <ul className="le-points-list">
          {lesson.benefits.map((b, i) => (
            <li key={i}>{b}</li>
          ))}
        </ul>
      )}
    </div>
  );
}

export function ScriptureList({ lesson, verses }) {
  const theme = themeLines(lesson.anchor?.theme);
  return (
    <div className="le-scrips">
      {lesson.anchor?.ref && (
        <p className="le-scrips-anchor">
          Anchor: <strong>{lesson.anchor.ref}</strong>
        </p>
      )}
      {theme.length > 0 && (
        <ol className="le-anchor">
          {theme.map((t, i) => (
            <li key={i}>{t}</li>
          ))}
        </ol>
      )}
      {verses.length > 0 && (
        <ul className="le-verse-list">
          {verses.map((v, i) => (
            <li key={i} className="le-verse">
              {v}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
