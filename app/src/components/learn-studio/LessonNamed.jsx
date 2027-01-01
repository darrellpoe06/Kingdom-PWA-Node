// Where a lesson names another: its number opens it, and a way back stands at the top of the one that opened (DR-2595).
import React, { useContext, useEffect, useState } from 'react';
import POINTS from '../../lib/lesson-points.json';
import { pointKeyOf, shortTitle, withNamedPoints } from '../../lib/lesson-named.js';
import { lessonHere } from '../../lib/lesson-here.js';
import { withCredit } from '../../lib/lesson-sources.js';

const RING = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2';
const CAME = 'poe-lesson-came-from';
/** What the reader is in now: { courseKey, lessonId, title, open(courseKey, lessonId) }. */
export const NamedLessonContext = React.createContext(null);
/** The reading as it opens: who said it (DR-2596), and the main point of each lesson it names. */
export const withPoints = (text, lesson) => withCredit(withNamedPoints(text, lesson, POINTS), lesson);

function OpenIt({ to, className, children, onLeave, ...more }) {
  const here = useContext(NamedLessonContext);
  const go = (e) => {
    onLeave?.();
    if (e.metaKey || e.ctrlKey || e.shiftKey || !here?.open || here.courseKey !== to.c) return; // the link itself opens it
    e.preventDefault();
    here.open(to.c, to.i);
  };
  return (
    <a className={`${className} ${RING}`} href={lessonHere({ courseKey: to.c, lessonId: to.i })} onClick={go} {...more}>
      {children}
    </a>
  );
}
function useLeaving(to) {
  const here = useContext(NamedLessonContext);
  return () => {
    if (!here?.lessonId) return;
    try {
      window.sessionStorage.setItem(CAME, JSON.stringify({ at: to.i, c: here.courseKey, i: here.lessonId, t: here.title }));
    } catch {
      /* the lesson still opens */
    }
  };
}
function Named({ id, children }) {
  const to = POINTS[id];
  const leave = useLeaving(to);
  return (
    <OpenIt to={to} onLeave={leave} className="le-named" title={to.t}>
      {children}
    </OpenIt>
  );
}
/** L443 in a lesson's words is a way to it. */
export function linkNamed(text) {
  const parts = String(text).split(/\b(L\d{1,3})\b/);
  if (parts.length < 2) return text;
  return parts.map((x, i) =>
    i % 2 && POINTS[`L${Number(x.slice(1))}`] ? (
      <Named key={i} id={`L${Number(x.slice(1))}`}>
        {x}
      </Named>
    ) : (
      x
    )
  );
}
/** Under a main point, the whole lesson it came from. */
export function WholeLesson({ paragraph }) {
  const to = POINTS[pointKeyOf(paragraph)];
  return to ? <WholeOne to={to} /> : null;
}
function WholeOne({ to }) {
  const leave = useLeaving(to);
  return (
    <p className="le-named-open" data-read-skip="">
      <OpenIt to={to} onLeave={leave} className="le-start-over" data-testid="le-named-open">
        Open the whole lesson ›
      </OpenIt>
    </p>
  );
}
/** Opened from inside another lesson: one tap goes back to it, and its place was kept. */
export function CameFrom() {
  const here = useContext(NamedLessonContext);
  const [from, setFrom] = useState(null);
  useEffect(() => {
    try {
      const was = JSON.parse(window.sessionStorage.getItem(CAME) || 'null');
      setFrom(was && was.at === here?.lessonId ? was : null);
    } catch {
      setFrom(null);
    }
  }, [here?.lessonId]);
  if (!from) return null;
  return (
    <OpenIt to={from} onLeave={() => window.sessionStorage.removeItem(CAME)} className="le-came-from" data-testid="le-came-from">
      ‹ Back to where you were: {shortTitle(from.t)}
    </OpenIt>
  );
}
