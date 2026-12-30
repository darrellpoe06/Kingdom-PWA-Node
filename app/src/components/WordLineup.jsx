// Scriptures lined up for the service: one tap puts one up, and one with a time goes up by itself (DR-2540).
import React, { useEffect, useRef, useState } from 'react';
import { clockOf, dueNow, keepLineup, lineUp, nameOf, readLineup } from '../lib/word-lineup.js';

const TAP =
  'min-h-[44px] px-3 text-sm font-semibold border border-[#1A1815] bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

export default function WordLineup({ passage, onShow, running = true }) {
  const [list, setList] = useState(() => readLineup());
  const [at, setAt] = useState('');
  const went = useRef({});
  const show = useRef(onShow);
  show.current = onShow;
  const change = (next) => setList(keepLineup(next));
  useEffect(() => {
    if (!running || !list.some((x) => x.at)) return undefined;
    const look = () => {
      const x = dueNow(list, new Date(), went.current);
      if (!x) return;
      went.current[x.id] = `${new Date().toDateString()} ${x.at}`;
      show.current(x);
    };
    look();
    const id = setInterval(look, 1000);
    return () => clearInterval(id);
  }, [list, running]);
  if (!passage && !list.length) return null;
  return (
    <div className="mt-2 flex flex-wrap items-center gap-2" data-testid="word-lineup" role="group" aria-label="Lined up">
      {list.map((x) => (
        <span key={x.id} className="flex">
          <button type="button" className={TAP} onClick={() => show.current(x)}>
            {x.at ? `${clockOf(x.at)} · ` : ''}
            {nameOf(x)}
          </button>
          <button
            type="button"
            aria-label={`Take ${nameOf(x)} off the list`}
            className={`${TAP} border-l-0`}
            onClick={() => change(list.filter((y) => y !== x))}
          >
            ✕
          </button>
        </span>
      ))}
      {passage && (
        <span className="flex">
          <button
            type="button"
            className={TAP}
            onClick={() => {
              change(lineUp(list, passage, at));
              setAt('');
            }}
          >
            + Line this up{at ? ` for ${clockOf(at)}` : ''}
          </button>
          <input
            type="time"
            value={at}
            onChange={(e) => setAt(e.target.value)}
            onKeyDown={(e) => e.stopPropagation()}
            aria-label="Time it goes up by itself (you may leave this empty)"
            title="Time it goes up by itself (you may leave this empty)"
            className={`${TAP} border-l-0`}
          />
        </span>
      )}
    </div>
  );
}
