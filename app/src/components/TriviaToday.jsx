// Today's trivia, from our own lessons (DR-2598). Darrell 2026-12-31 sent this page still asking June's two questions.
import React, { useEffect, useState } from 'react';
import { triviaFor, churchDay } from '../lib/trivia-day.js';
import { lessonHere } from '../lib/lesson-here.js';
import { uploadTriviaAnswer } from '../lib/engagement-sync.js';

const serif = { fontFamily: '"Fraunces", serif' };
const ring = 'focus:outline focus:outline-2 focus:outline-[#B85838]';
const load = () => import('../lib/trivia-questions.json').then((m) => m.default);

export default function TriviaToday({ signedIn, backup = null, get = load, today = churchDay() }) {
  const [pool, setPool] = useState(null);
  const [failed, setFailed] = useState(false);
  const [more, setMore] = useState(0);
  const [picked, setPicked] = useState({}); // { [question key]: option text }
  useEffect(() => {
    let on = true;
    get().then(
      (p) => on && setPool(p),
      () => on && setFailed(true)
    );
    return () => {
      on = false;
    };
  }, [get]);

  const set = pool && triviaFor(pool, today, more);
  if (failed || (pool && !set)) return backup;
  if (!set) return <p className="text-sm text-[#5A5751] p-5">Getting today&rsquo;s questions&hellip;</p>;

  const done = set.questions.filter((q) => picked[q.key] != null);
  const right = done.filter((q) => q.options.find((o) => o.text === picked[q.key])?.right).length;
  const day = new Date(`${today}T12:00:00Z`).toLocaleDateString(undefined, { weekday: 'long', month: 'long', day: 'numeric', timeZone: 'UTC' });
  const pick = (q, o) => {
    if (picked[q.key] != null) return; // the first answer is the answer
    setPicked((p) => ({ ...p, [q.key]: o.text }));
    uploadTriviaAnswer({ questionId: q.key, answer: o.text, isCorrect: o.right });
  };

  return (
    <section aria-labelledby="trivia-today" className="bg-white border border-[#1A1815] p-5 mb-6" data-testid="trivia-today">
      <div className="text-[0.625rem] uppercase tracking-[0.25em] text-[#B85838] font-semibold mb-1">{more ? 'More trivia' : `Today’s trivia · ${day}`}</div>
      <h3 id="trivia-today" className="text-xl mb-1" style={{ ...serif, fontWeight: 600 }}>
        {set.title.split(/:| — | \(/)[0]}
      </h3>
      <p className="text-xs text-[#5A5751] mb-4" style={serif}>
        Three questions from this lesson, answered by the Word. New ones every day.
      </p>
      <ol className="space-y-6">
        {set.questions.map((q, i) => {
          const mine = picked[q.key];
          const won = mine != null && q.options.find((o) => o.text === mine)?.right;
          return (
            <li key={q.key}>
              <p className="text-base mb-2" style={{ ...serif, fontWeight: 500 }} id={`q-${q.key}`}>
                <span className="text-[#5A5751] mr-1">{i + 1}.</span>
                {q.q}
              </p>
              <div role="group" aria-labelledby={`q-${q.key}`} className="space-y-2">
                {q.options.map((o) => {
                  const shown = mine != null && (o.right || o.text === mine);
                  const look = !shown
                    ? 'border-[#1A1815] text-[#1A1815]'
                    : o.right
                      ? 'border-[#166534] text-[#166534] font-semibold'
                      : 'border-[#B85838] text-[#B85838]';
                  return (
                    <button
                      key={o.text}
                      type="button"
                      onClick={() => pick(q, o)}
                      aria-pressed={o.text === mine}
                      aria-disabled={mine != null}
                      className={`block w-full text-left border px-3 py-2 min-h-[44px] text-sm ${look} ${ring}`}
                      style={serif}
                    >
                      {shown ? (o.right ? '✓ ' : '✗ ') : ''}
                      {o.text}
                    </button>
                  );
                })}
              </div>
              {mine != null ? (
                <div role="status" className="mt-2 text-sm text-[#1A1815]" style={serif}>
                  <p className="font-semibold">{won ? 'Correct.' : 'Not quite.'}</p>
                  <p className="mt-1">{q.explain}</p>
                </div>
              ) : null}
            </li>
          );
        })}
      </ol>
      {done.length === set.questions.length ? (
        <p role="status" className="mt-5 text-base font-semibold" style={serif} data-testid="trivia-score">
          You got {right} of {set.questions.length}.
        </p>
      ) : null}
      <div className="mt-5 flex flex-wrap gap-3">
        <a
          href={lessonHere({ courseKey: 'living-lessons', lessonId: set.id })}
          className={`inline-flex items-center border border-[#1A1815] px-4 min-h-[44px] text-sm text-[#1A1815] ${ring}`}
        >
          Read this lesson
        </a>
        <button type="button" onClick={() => setMore((n) => n + 1)} className={`bg-[#1A1815] text-white px-4 min-h-[44px] text-sm ${ring}`}>
          Three more questions
        </button>
      </div>
      {!signedIn ? (
        <p className="mt-4 text-xs text-[#5A5751]" style={serif}>
          You can play now. Sign in at the top of the page so your answers are kept for the church.
        </p>
      ) : null}
    </section>
  );
}
