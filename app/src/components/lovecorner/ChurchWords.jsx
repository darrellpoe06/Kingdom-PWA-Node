// What Bishop Gwin and the church office have said lately, with its flyer, for everybody (DR-2640).
import React, { useEffect, useState } from 'react';
import { FROM, wordsNow, whenSent } from '../../lib/church-word.js';
import { flyerCode, flyerLanding } from '../../lib/flyer-link.js';
import { SCREEN_KINDS, markArrivalsSeen } from '../../lib/arrivals.js';
import { assetSrc } from '../../lib/church-site.js';

export default function ChurchWords({ read = wordsNow, most = 3, className = '' }) {
  const [words, setWords] = useState([]);
  useEffect(() => {
    let here = true;
    read().then((w) => {
      if (!here) return;
      setWords(w);
      if (w.length) markArrivalsSeen(SCREEN_KINDS['church-words']); // it is on the screen, so the bell need not say it again
    });
    return () => {
      here = false;
    };
  }, [read]);
  if (!words.length) return null;
  return (
    <section className={`space-y-3 text-[#1A1815] ${className}`} aria-label="A word from the church" data-testid="church-words">
      {words.slice(0, most).map((w) => {
        const code = flyerCode({ id: w.event, on: w.day, community: !!w.event });
        const picture = w.picture ? assetSrc(w.picture) : '';
        const inside = (
          <>
            {picture && <img src={picture} alt={`Flyer for ${w.title}`} loading="lazy" className="w-24 shrink-0 self-start border border-[#E8E4DC]" />}
            <span className="min-w-0">
              <strong className="block text-base">{FROM[w.from] || FROM.office}</strong>
              <span className="block text-lg">{w.words}</span>
              <span className="block text-sm">{whenSent(w.at)}</span>
              {code && <span className="block text-base underline font-semibold mt-1">See the flyer</span>}
            </span>
          </>
        );
        const look = 'flex gap-3 bg-white border border-[#1A1815] p-3 text-[#1A1815]';
        return code ? (
          <a key={w.id} href={flyerLanding(code)} className={`${look} no-underline focus:outline focus:outline-2 focus:outline-[#B85838]`}>
            {inside}
          </a>
        ) : (
          <div key={w.id} className={look}>
            {inside}
          </div>
        );
      })}
    </section>
  );
}
