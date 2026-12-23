// =============================================================================
// ExamsWaiting — the lessons read whose exam is still to pass, by name (DR-2269)
// =============================================================================
// Darrell, 2026-12-23: "Which one didn't I test on?" The record gave a count and
// no names. This names each one: an exam tried and not passed first, then the
// lessons read with no exam taken, newest first. On your own record each opens
// at its exam.
import React from 'react';

export default function ExamsWaiting({ waiting = [], name = null, titleOf = () => null, onTake = null }) {
  if (!waiting.length) return null;
  const tried = waiting.filter((w) => w.pct !== null).length;
  const never = waiting.length - tried;
  const parts = [
    ...(tried ? [`${tried} tried and not passed yet`] : []),
    ...(never ? [`${never} read with no exam taken`] : []),
  ];
  return (
    <details className="mt-2 border border-[#C9A227] rounded-xl px-3 py-1" data-testid="exams-waiting">
      <summary className="cursor-pointer min-h-[44px] flex flex-wrap items-center gap-x-2 text-sm text-[#1A1815]">
        <strong>{name ? `Exams ${name} has left` : 'Which exams are left?'}</strong>
        <span>{parts.join(' · ')}</span>
      </summary>
      <ul className="pb-2 text-sm">
        {waiting.map((w) => {
          const title = titleOf(w.lessonId, w.courseKey) || w.lessonId;
          const note = w.pct !== null ? ` (last best ${w.pct}%)` : '';
          return (
            <li key={w.lessonId} className="border-t border-[#E8E4DC]">
              {onTake ? (
                <button
                  type="button"
                  onClick={() => onTake(w.courseKey, w.lessonId)}
                  className="w-full text-left py-2 min-h-[44px] underline underline-offset-2 text-[#1A1815] [overflow-wrap:anywhere] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
                >
                  {title}
                  {note}
                </button>
              ) : (
                <span className="block py-2 text-[#1A1815] [overflow-wrap:anywhere]">
                  {title}
                  {note}
                </span>
              )}
            </li>
          );
        })}
      </ul>
    </details>
  );
}
