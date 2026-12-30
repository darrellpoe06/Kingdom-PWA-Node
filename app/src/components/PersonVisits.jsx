// The visits behind a count (DR-2536). Darrell 2026-12-29: tapping a green count should show just those, "latest at the top", and
// "I should be able to click each one... go right to where I want to go to."
import React, { useEffect, useState } from 'react';
import { fetchVisits } from '../lib/usage-events.js';
import { lessonIn, whereItIs } from '../lib/app-patterns.js';
import { doorLabel } from '../lib/person-onboarding.js';
import { recordedLessonTitle } from '../lib/recorded-lesson-title.js';
import { usedLabel } from '../lib/used-words.js';

const SMALL = 'text-[0.75rem] text-[#5A5751]';
export const saidOf = (v) => {
  const lesson = lessonIn(v.name);
  return lesson ? recordedLessonTitle(lesson.lessonId, lesson.courseKey) : usedLabel(v.name);
};
const when = (at) =>
  new Date(at).toLocaleString('en-US', { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' });

export default function PersonVisits({ userId, name = null, ask = fetchVisits }) {
  const [got, setGot] = useState(null);
  const [most, setMost] = useState(30);
  useEffect(() => {
    let alive = true;
    ask(userId, name, most).then((r) => alive && setGot(r || { failed: true }));
    return () => {
      alive = false;
    };
  }, [userId, name, most, ask]);
  if (!got) return <p className={SMALL}>Reading&hellip;</p>;
  if (got.failed)
    return (
      <p className={SMALL} role="status">
        These visits could not be read just now.
      </p>
    );
  return (
    <div data-testid="person-visits">
      <p className={SMALL}>{got.visits.length < got.total ? `The latest ${got.visits.length} of ${got.total}` : `${got.total}`}, newest first, last 30 days</p>
      <ul>
        {got.visits.map((v, i) => {
          const to = whereItIs(v);
          const words = `${saidOf(v)}`;
          return (
            <li key={`${v.at}-${i}`} className="border-t border-[#E8E4DC] text-[0.8125rem] text-[#1A1815]">
              {to ? (
                <a href={to} className="block py-2 underline focus:outline focus:outline-2 focus:outline-[#B85838]">
                  {words}
                </a>
              ) : (
                <span className="block pt-2">{words}</span>
              )}
              <span className={`block pb-2 ${SMALL}`}>
                {when(v.at)}
                {v.door ? `, in ${doorLabel(v.door)}` : ''}
              </span>
            </li>
          );
        })}
      </ul>
      {got.visits.length < got.total && most < 500 && (
        <button
          type="button"
          onClick={() => setMost(500)}
          className="min-h-[44px] text-[0.8125rem] underline text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]"
        >
          Show more
        </button>
      )}
    </div>
  );
}
