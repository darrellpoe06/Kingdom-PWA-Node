// The lesson's words. A printed blank ("____") becomes a box the student can fill in and save.
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { loadAnswers, saveAnswers } from './lms.js';

export const BLANK = /_{3,}/;
export const paragraphsOf = (body) =>
  String(body || '')
    .split(/\n{2,}/)
    .filter(Boolean);

export default function LessonText({ body, user, lessonId }) {
  const paragraphs = paragraphsOf(body);
  const hasBlanks = paragraphs.some((p) => BLANK.test(p));
  const [values, setValues] = useState({});
  const [said, setSaid] = useState(null);
  const uid = user?.id;
  const key = `lesson:${lessonId}`;
  useEffect(() => {
    if (!uid || !hasBlanks) return undefined;
    let on = true;
    loadAnswers(supabase, user, key).then((r) => {
      if (!on) return;
      if (r.ok && r.answers) setValues((was) => ({ ...r.answers, ...was }));
      else if (!r.ok) setSaid(r);
    });
    return () => {
      on = false;
    };
  }, [uid, key, hasBlanks]); // eslint-disable-line react-hooks/exhaustive-deps
  return (
    <>
      {paragraphs.map((p, i) => {
        const parts = p.split(/_{3,}/);
        if (parts.length === 1)
          return (
            <p key={i} style={{ whiteSpace: 'pre-line' }}>
              {p}
            </p>
          );
        const label = parts[0].replace(/[$:\s]+$/, '').trim();
        return (
          <p key={i} style={{ whiteSpace: 'pre-line' }}>
            {parts.map((text, j) => (
              <React.Fragment key={j}>
                {text}
                {j < parts.length - 1 && (
                  <input
                    className="pa-blank"
                    aria-label={label ? `${label}, answer ${j + 1}` : `Line ${i + 1}, answer ${j + 1}`}
                    maxLength={200}
                    value={values[`${i}-${j}`] || ''}
                    onChange={(e) => setValues((was) => ({ ...was, [`${i}-${j}`]: e.target.value }))}
                  />
                )}
              </React.Fragment>
            ))}
          </p>
        );
      })}
      {hasBlanks && (
        <div>
          <button
            type="button"
            className="pa-btn pa-btn-line focus:outline focus:outline-2"
            onClick={async () => setSaid(await saveAnswers(supabase, user, key, values))}
          >
            Save my worksheet
          </button>
          <p role="status" className={said && !said.ok ? 'pa-said pa-said-no' : 'pa-said'}>
            {said?.message || ''}
          </p>
        </div>
      )}
    </>
  );
}
