// One child: how far they have come against their own earlier work, what they earned, what to read again.
// The same card for the teacher, the child and the parent. No other child is ever on it.
import React from 'react';
import { childGrowth, growthWords, earnedHonors, scoreWords } from '../../lib/church-class.js';
import { Say, many } from './ui.jsx';

const nice = (d) => new Date(`${d}T12:00:00Z`).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });

export default function ChildCard({ student, reads, marks, honors, onTakeBack = null }) {
  const g = childGrowth(reads);
  const came = marks
    .filter((m) => m.present)
    .map((m) => m.day)
    .sort();
  const credit = [...honors.map((h) => h.words), ...earnedHonors(reads)];
  const rows = [...reads].sort((a, b) => (a.readOn < b.readOn ? 1 : -1));
  return (
    <div className="space-y-3" data-testid={`child-${student.id}`}>
      <p className="text-base text-[#1A1815]">{growthWords(g)}</p>
      <Say>
        {many(g.lessons, 'lesson')} read{g.average !== null ? ` · ${g.average}% on what was tested` : ''} · came {many(came.length, 'time')}
        {came.length ? `, last on ${nice(came[came.length - 1])}` : ''}
      </Say>
      {credit.length > 0 && (
        <ul className="space-y-1">
          {credit.map((c, i) => (
            <li key={`${c}-${i}`} className="text-sm text-[#1A1815]">
              <span aria-hidden="true">★ </span>
              {c}
            </li>
          ))}
        </ul>
      )}
      {g.readAgain.length > 0 && <Say>Good ones to read again: {g.readAgain.map((l) => l.title || 'a lesson').join('; ')}.</Say>}
      {rows.length > 0 && (
        <details>
          <summary className="cursor-pointer min-h-[44px] flex items-center text-sm text-[#1A1815] underline">Every lesson</summary>
          <ul className="divide-y divide-[#E8E4DC]">
            {rows.map((r, i) => (
              <li key={r.id || `app-${i}`} className="py-2 flex items-center justify-between gap-2 text-sm text-[#1A1815]">
                <span>
                  {r.title || 'A lesson'}
                  <span className="text-[#5A5751]">
                    {' '}
                    · {nice(r.readOn)}
                    {r.inApp ? ' · read in the app' : ''}
                  </span>
                </span>
                <span className="shrink-0">
                  <b>{scoreWords(r.score)}</b>
                  {onTakeBack && r.id && (
                    <button
                      type="button"
                      className="ml-2 min-h-[44px] px-2 underline focus:outline focus:outline-2 focus:outline-[#B85838]"
                      onClick={() => onTakeBack(r)}
                    >
                      Take back
                    </button>
                  )}
                </span>
              </li>
            ))}
          </ul>
        </details>
      )}
    </div>
  );
}
