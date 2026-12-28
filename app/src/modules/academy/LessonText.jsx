// The lesson's words. A printed blank ("____") becomes a box the student can fill in and save, and a block of
// "| a | b |" lines is a table (its first line is the heading).
import React, { useEffect, useState } from 'react';
import supabase from '../../lib/supabase.js';
import { loadAnswers, saveAnswers } from './lms.js';

export const BLANK = /_{3,}/;
const SPLIT = /_{3,}/;
export const paragraphsOf = (body) =>
  String(body || '')
    .split(/\n{2,}/)
    .filter(Boolean);

/** The rows of a table block, or null when the paragraph is ordinary text. */
export const tableOf = (paragraph) => {
  const lines = String(paragraph || '').split('\n');
  if (lines.length < 2 || !lines.every((l) => /^\|.*\|$/.test(l.trim()))) return null;
  return lines.map((l) =>
    l
      .trim()
      .slice(1, -1)
      .split('|')
      .map((c) => c.trim())
  );
};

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
  // A run of text with its blanks as boxes; `at` names where each answer is kept.
  const fill = (text, at, label, numbered = true) => {
    const parts = text.split(SPLIT);
    return parts.map((piece, j) => (
      <React.Fragment key={j}>
        {piece}
        {j < parts.length - 1 && (
          <input
            className="pa-blank"
            aria-label={numbered || parts.length > 2 ? `${label}, answer ${j + 1}` : label}
            maxLength={200}
            value={values[`${at}-${j}`] || ''}
            onChange={(e) => setValues((was) => ({ ...was, [`${at}-${j}`]: e.target.value }))}
          />
        )}
      </React.Fragment>
    ));
  };
  return (
    <>
      {paragraphs.map((p, i) => {
        const rows = tableOf(p);
        if (rows) {
          const [head, ...rest] = rows;
          return (
            <div key={i} className="pa-tablewrap" role="region" aria-label={head.join(', ')} tabIndex={0}>
              <table className="pa-table">
                <thead>
                  <tr>
                    {head.map((h, c) => (
                      <th key={c} scope="col">
                        {h}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody>
                  {rest.map((row, r) => (
                    <tr key={r}>
                      {row.map((cell, c) => (
                        <td key={c}>{fill(cell, `${i}-${r}-${c}`, `${head[c] || 'Column'}, row ${r + 1}`, false)}</td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          );
        }
        if (!BLANK.test(p))
          return (
            <p key={i} style={{ whiteSpace: 'pre-line' }}>
              {p}
            </p>
          );
        const label = p
          .split(SPLIT)[0]
          .replace(/[$:\s]+$/, '')
          .trim();
        return (
          <p key={i} style={{ whiteSpace: 'pre-line' }}>
            {fill(p, `${i}`, label || `Line ${i + 1}`)}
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
