// A lesson a class made, on the page and one part at a time on the room's screen (DR-2449).
import React, { useEffect, useRef, useState } from 'react';
import { openPassage } from '../../lib/class-lesson.js';
import { Btn } from './ui.jsx';

/** A passage by name, with its words from the Bible the app carries. */
export function Passage({ name, big = false, open = openPassage }) {
  const [got, setGot] = useState(null);
  const [again, setAgain] = useState(0);
  useEffect(() => {
    let live = true;
    open(name).then((r) => live && setGot(r));
    return () => {
      live = false;
    };
  }, [name, open, again]);
  return (
    <div className={big ? 'space-y-3' : 'border-l-4 border-[#E7B23C] pl-3 space-y-1'} data-testid="passage">
      <p className={big ? 'text-2xl sm:text-4xl text-[#E7B23C]' : 'text-sm font-semibold text-[#1A1815]'}>{name} (KJV)</p>
      {!got && <p className="text-sm">Opening the Word…</p>}
      {got && !got.ok && (
        <>
          <p className="text-sm">{got.reason}</p>
          <Btn onClick={() => setAgain((n) => n + 1)}>Try again</Btn>
        </>
      )}
      {got && got.ok && (
        <p className={big ? 'text-3xl sm:text-5xl leading-snug' : 'text-base text-[#1A1815]'}>
          {got.verses.map((v) => (
            <span key={v.v}>
              <sup className="mr-1">{v.v}</sup>
              {v.text}{' '}
            </span>
          ))}
        </p>
      )}
    </div>
  );
}

const Part = ({ title, big, children }) => (
  <div className="space-y-2">
    <h4 className={big ? 'text-2xl sm:text-4xl text-[#E7B23C]' : 'text-base font-semibold text-[#1A1815]'}>{title}</h4>
    {children}
  </div>
);
const List = ({ items, big }) => (
  <ul className={`list-disc pl-6 ${big ? 'space-y-4 text-3xl sm:text-5xl leading-snug' : 'space-y-1 text-base text-[#1A1815]'}`}>
    {items.map((x, i) => (
      <li key={i} className="[overflow-wrap:anywhere]">
        {x}
      </li>
    ))}
  </ul>
);

/** The parts of a lesson in the order it is taught. A part with nothing in it is not there. */
export function partsOf(l) {
  const text = (t) => (big) => <p className={big ? 'text-3xl sm:text-5xl leading-snug' : 'text-base text-[#1A1815] whitespace-pre-wrap'}>{t}</p>;
  const list = (xs) => (big) => <List items={xs} big={big} />;
  return [
    { title: 'We asked', body: text(l.question) },
    ...l.word.map((w) => ({ title: 'The Word', body: (big) => <Passage name={w} big={big} /> })),
    l.found.length && { title: 'We searched it out', body: list(l.found.map((f) => (f.who ? `${f.says} (${f.who})` : f.says))) },
    l.talk.length && { title: 'Talk about it', body: list(l.talk) },
    l.said && { title: 'What we came to see', body: text(l.said) },
    { title: 'Live it this week', body: text(l.live) },
    { title: 'Teach it back', body: list(l.teach) },
  ].filter(Boolean);
}

export function LessonPage({ l }) {
  return (
    <div className="space-y-4" data-testid="lesson-page">
      {partsOf(l).map((p, i) => (
        <Part key={i} title={p.title}>
          {p.body(false)}
        </Part>
      ))}
    </div>
  );
}

/** One part at a time, full screen, for a tablet or a phone put up on the room's screen. */
export function ShowTheLesson({ l, onClose }) {
  const parts = partsOf(l);
  const [at, setAt] = useState(0);
  const close = useRef(null);
  const go = (n) => setAt((i) => Math.max(0, Math.min(parts.length - 1, i + n)));
  useEffect(() => {
    if (close.current) close.current.focus();
    const key = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight' || e.key === 'PageDown') setAt((i) => Math.min(parts.length - 1, i + 1));
      if (e.key === 'ArrowLeft' || e.key === 'PageUp') setAt((i) => Math.max(0, i - 1));
    };
    window.addEventListener('keydown', key);
    return () => window.removeEventListener('keydown', key);
  }, [onClose, parts.length]);
  const B =
    'min-h-[48px] px-5 border border-white text-white text-base disabled:opacity-40 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-white';
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={l.title}
      className="fixed inset-0 z-[210] flex flex-col bg-[#1A1815] text-white"
      data-testid="show-the-lesson"
    >
      <div className="flex-1 overflow-y-auto p-6 sm:p-12 space-y-6">
        <h2 className="text-xl sm:text-3xl" style={{ fontFamily: '"Fraunces", serif' }}>
          {l.title}
        </h2>
        <Part title={parts[at].title} big key={at}>
          {parts[at].body(true)}
        </Part>
      </div>
      <div
        className="flex gap-2 justify-between items-center p-3 border-t border-[#5A5751]"
        style={{ paddingBottom: 'max(0.75rem, env(safe-area-inset-bottom))' }}
      >
        <button type="button" className={B} disabled={at === 0} onClick={() => go(-1)}>
          Back
        </button>
        <button ref={close} type="button" className={B} onClick={onClose}>
          Close
        </button>
        <button type="button" className={B} disabled={at === parts.length - 1} onClick={() => go(1)}>
          Next
        </button>
      </div>
    </div>
  );
}
