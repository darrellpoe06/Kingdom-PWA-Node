// A shared lesson, on the screen while the rest of Learn arrives (DR-2460). A new phone waited over twenty seconds on every
// lesson to read one. When Learn is ready it takes over by itself, unless the person has begun to read: then nothing moves
// under them, and a button opens the rest when they want it.
import React, { useEffect, useMemo, useState } from 'react';
import { fetchFirstLesson, firstLessonLines } from '../lib/lesson-first.js';

const BEGUN = ['scroll', 'pointerdown', 'keydown', 'touchmove', 'wheel'];

export default function LessonFirst({ url, ageBand, load, onOpen, get }) {
  const [first, setFirst] = useState(null);
  const [none, setNone] = useState(false);
  const [ready, setReady] = useState(false);
  const [begun, setBegun] = useState(false);

  useEffect(() => {
    let here = true;
    fetchFirstLesson(url, get).then((l) => here && (l ? setFirst(l) : setNone(true)));
    const books = () =>
      load().then(
        () => here && setReady(true),
        () => undefined
      );
    books();
    window.addEventListener('online', books);
    return () => {
      here = false;
      window.removeEventListener('online', books);
    };
  }, [url, load, get]);

  useEffect(() => {
    if (!first || begun) return undefined;
    const go = () => setBegun(true);
    BEGUN.forEach((e) => window.addEventListener(e, go, { passive: true, capture: true }));
    return () => BEGUN.forEach((e) => window.removeEventListener(e, go, { capture: true }));
  }, [first, begun]);

  useEffect(() => {
    if (none || (ready && !begun)) onOpen();
  }, [none, ready, begun, onOpen]);

  const lines = useMemo(() => (first ? firstLessonLines(first, ageBand) : []), [first, ageBand]);
  const verses = first
    ? first.ref
        .split(';')
        .map((v) => v.trim())
        .filter(Boolean)
    : [];
  if (!first) {
    return (
      <p role="status" className="py-16 text-center text-base text-[#1A1815]">
        Opening the lesson…
      </p>
    );
  }
  return (
    <article data-testid="lesson-first" className="pb-28 text-[#1A1815]">
      <h1 className="text-2xl font-semibold leading-tight" style={{ fontFamily: '"Fraunces", serif' }}>
        {first.title}
      </h1>
      {verses.length > 0 && (
        <p className="mt-2 text-base font-semibold">
          {verses.slice(0, 3).join(' · ')}
          {verses.length > 3 ? ` · and ${verses.length - 3} more in the lesson` : ''}
        </p>
      )}
      {!ready && (
        <p role="status" className="mt-2 text-base">
          Listening, pictures and the quiz are on their way.
        </p>
      )}
      <div className="text-lg leading-relaxed">
        {lines.map((it, i) =>
          it.kind === 'heading' ? (
            <h2 key={i} className="mt-6 font-semibold">
              {it.n ? `${it.n}. ` : ''}
              {it.text}
            </h2>
          ) : (
            <p key={i} className="mt-3">
              {it.text}
            </p>
          )
        )}
      </div>
      {ready && (
        <div className="sticky bottom-20 mt-6">
          <button
            type="button"
            onClick={onOpen}
            className="min-h-[48px] w-full bg-[#1A1815] px-4 py-2 text-base font-semibold text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          >
            Listen, pictures and quiz
          </button>
        </div>
      )}
    </article>
  );
}
