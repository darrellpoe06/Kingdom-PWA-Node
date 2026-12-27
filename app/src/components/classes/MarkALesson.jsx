// The class read a lesson: pick it, tap who read it, add a score where there is one.
import React, { useMemo, useState } from 'react';
import { libraryLessons } from '../../lib/kids/lesson-library.js';
import { lessonHere } from '../../lib/lesson-here.js';
import { Btn, Card, FIELD, Say } from './ui.jsx';

export default function MarkALesson({ band, students, hereIds, onSave }) {
  const [q, setQ] = useState('');
  const [lesson, setLesson] = useState(null);
  const [who, setWho] = useState({}); // studentId -> '' (read) or '85'
  const found = useMemo(() => libraryLessons(band, q, { sort: 'newest' }).slice(0, 6), [band, q]);
  const picked = Object.keys(who);
  const wrong = picked.some((id) => who[id] !== '' && !(Number(who[id]) >= 0 && Number(who[id]) <= 100 && Number.isInteger(Number(who[id]))));
  const flip = (id) =>
    setWho((w) => {
      const next = { ...w };
      if (id in next) delete next[id];
      else next[id] = '';
      return next;
    });
  const pick = (l) => {
    setLesson(l);
    setWho(Object.fromEntries(hereIds.map((id) => [id, ''])));
  };
  const save = async () => {
    const ok = await onSave(
      lesson,
      picked.map((id) => ({ id, score: who[id] === '' ? null : Number(who[id]) }))
    );
    if (ok) {
      setLesson(null);
      setWho({});
      setQ('');
    }
  };
  if (!lesson)
    return (
      <Card title="We read a lesson">
        <input type="search" className={FIELD} value={q} onChange={(e) => setQ(e.target.value)} placeholder="Find a lesson" aria-label="Find a lesson" />
        <ul className="space-y-2">
          {found.map((l) => (
            <li key={l.lessonId}>
              <Btn className="w-full text-left" onClick={() => pick(l)}>
                {l.label ? `${l.label} · ` : ''}
                {l.title}
              </Btn>
            </li>
          ))}
        </ul>
        {!found.length && <Say>No lesson by that name for this age.</Say>}
      </Card>
    );
  return (
    <Card title={lesson.title}>
      <a
        className="inline-flex items-center min-h-[44px] underline text-sm text-[#1A1815]"
        href={lessonHere({ courseKey: lesson.courseKey, lessonId: lesson.lessonId })}
      >
        Open this lesson
      </a>
      <Say>Tap each child who read it. A score is only for a child who was tested.</Say>
      <ul className="space-y-2">
        {students.map((s) => (
          <li key={s.id} className="flex gap-2">
            <Btn className="flex-1 text-left" on={s.id in who} aria-pressed={s.id in who} onClick={() => flip(s.id)}>
              {s.id in who ? '✓ ' : ''}
              {s.name}
            </Btn>
            {s.id in who && (
              <input
                inputMode="numeric"
                className={`${FIELD} !w-24`}
                value={who[s.id]}
                placeholder="Score %"
                aria-label={`Score for ${s.name}, out of 100`}
                onChange={(e) => setWho((w) => ({ ...w, [s.id]: e.target.value.trim() }))}
              />
            )}
          </li>
        ))}
      </ul>
      {wrong && <Say role="alert">A score is a whole number from 0 to 100.</Say>}
      <div className="flex gap-2 flex-wrap">
        <Btn main disabled={!picked.length || wrong} onClick={save}>
          Save
        </Btn>
        <Btn onClick={() => setLesson(null)}>Pick another lesson</Btn>
      </div>
    </Card>
  );
}
