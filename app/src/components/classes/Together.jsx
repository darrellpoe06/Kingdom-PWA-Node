// What the class did as one, and its honors: on the page, and full screen for the class to see.
// "honour to whom honour" (Romans 13:7). No score of any one child is ever here.
import React, { useEffect, useRef } from 'react';
import { Btn, Say, many } from './ui.jsx';

export function TogetherLine({ t }) {
  if (!t || !t.lessons) return <Say>The first lesson we read together starts the count.</Say>;
  return (
    <p className="text-base text-[#1A1815]" data-testid="together">
      Together we have read <b>{many(t.lessons, 'lesson')}</b>
      {t.average !== null && t.average !== undefined && (
        <>
          , and our class scored <b>{t.average}%</b> together
        </>
      )}
      .
    </p>
  );
}

export function HonorList({ honors }) {
  if (!honors.length) return null;
  return (
    <ul className="space-y-2" data-testid="honors">
      {honors.map((h, i) => (
        <li key={`${h.name}-${i}`} className="text-base text-[#1A1815]">
          <span aria-hidden="true">★ </span>
          <b>{h.name}</b>: {h.words}
        </li>
      ))}
    </ul>
  );
}

export function ShowTheClass({ name, together, honors, onClose }) {
  const close = useRef(null);
  useEffect(() => {
    if (close.current) close.current.focus();
    const esc = (e) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, [onClose]);
  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${name}, for the class to see`}
      className="fixed inset-0 z-[210] overflow-y-auto bg-[#1A1815] text-white p-6 sm:p-12"
      data-testid="show-the-class"
    >
      <button
        ref={close}
        type="button"
        onClick={onClose}
        className="float-right min-h-[44px] px-4 border border-white text-white focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-white"
      >
        Close
      </button>
      <h2 className="text-4xl sm:text-6xl" style={{ fontFamily: '"Fraunces", serif' }}>
        {name}
      </h2>
      <p className="text-2xl sm:text-4xl mt-6">
        {together.lessons ? `Together we have read ${many(together.lessons, 'lesson')}.` : 'We begin today.'}
        {together.average !== null && ` Our class scored ${together.average}%.`}
      </p>
      {together.thisMonth > 0 && <p className="text-xl sm:text-3xl mt-3">{many(together.thisMonth, 'lesson')} this month.</p>}
      {honors.length > 0 && (
        <ul className="mt-8 space-y-4">
          {honors.map((h, i) => (
            <li key={`${h.name}-${i}`} className="text-2xl sm:text-4xl">
              <span aria-hidden="true" className="text-[#E7B23C]">
                ★{' '}
              </span>
              <b>{h.name}</b>: {h.words}
            </li>
          ))}
        </ul>
      )}
      <p className="mt-10 text-lg sm:text-2xl text-[#E8E4DC]">“honour to whom honour.” Romans 13:7 (KJV)</p>
    </div>
  );
}

export const ShowButton = ({ onClick }) => (
  <Btn main onClick={onClick}>
    Show the class
  </Btn>
);
