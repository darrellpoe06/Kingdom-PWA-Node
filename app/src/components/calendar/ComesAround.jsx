// Under the month: what the church did at this time in the last two years, so people know what may be coming (DR-2634).
import React, { useEffect, useState } from 'react';
import { comesAround, monthBefore } from '../../lib/comes-around.js';
import { longDate } from '../../lib/church-calendar.js';
import { FullPicture } from '../lovecorner/ChurchOfficeBoard.jsx';
import { BTN, RING } from '../wall/wall-look.js';

export default function ComesAround({ month, now, read, onGone = null, onOnce = null }) {
  const [ask, setAsk] = useState('');
  const [gone, setGone] = useState([]);
  const [past, setPast] = useState([]);
  const [big, setBig] = useState(null);
  const shut = React.useRef(null);
  useEffect(() => {
    let here = true;
    setPast([]);
    Promise.all([1, 2].map((back) => monthBefore(`${month}-01`, back)).map((m) => read(m.from, m.to).catch(() => null))).then((years) => {
      if (!here) return;
      setPast(years.flatMap((y) => [...(y?.things || [])].sort((a, b) => a.day.localeCompare(b.day))));
    });
    return () => {
      here = false;
    };
  }, [month, read]);
  const list = comesAround(past, now).filter((o) => !gone.includes(o.key));
  if (!list.length) return null;
  const name = new Date(`${month}-15T12:00:00Z`).toLocaleDateString('en-US', { month: 'long', timeZone: 'UTC' });
  return (
    <section className="border border-[#E8E4DC] bg-white p-3 text-[#1A1815]" aria-labelledby="comes-around" data-testid="comes-around">
      <h3 id="comes-around" className="text-lg font-semibold">
        What was done in {name} before
      </h3>
      <p className="text-base">This is the past, kept so it can be looked back on. None of it is planned again unless it is on the calendar above.</p>
      <ul className="list-none p-0 m-0">
        {list.map((o) => (
          <li key={o.key} className="flex gap-3 items-start border-t border-[#E8E4DC] py-2 mt-2">
            {o.picture && (
              <button
                type="button"
                className={`shrink-0 border border-[#E8E4DC] ${RING} focus:outline`}
                aria-label={`The flyer for ${o.title}, larger`}
                onClick={() => setBig({ src: o.picture, alt: `Flyer for ${o.title}` })}
              >
                <img src={o.picture} alt="" loading="lazy" className="block w-16 h-20 object-cover" />
              </button>
            )}
            <span>
              <strong className="block text-base">{o.title}</strong>
              <span className="block text-base">It was {longDate(o.day)}.</span>
              {onOnce && ask !== o.key && (
                <button
                  type="button"
                  className={`${BTN} focus:outline mt-1 mr-2`}
                  aria-label={`${o.title} was one time only`}
                  onClick={async () => {
                    if (await onOnce(o.id)) setGone([...gone, o.key]);
                  }}
                >
                  It was one time only
                </button>
              )}
              {onGone && ask !== o.key && (
                <button type="button" className={`${BTN} focus:outline mt-1`} aria-label={`Never bring back ${o.title}`} onClick={() => setAsk(o.key)}>
                  Never bring it back
                </button>
              )}
              {onGone && ask === o.key && (
                <span className="flex flex-wrap gap-2 mt-1">
                  <button
                    type="button"
                    className={`${BTN} focus:outline`}
                    onClick={async () => {
                      if (await onGone(o, true)) setGone([...gone, o.key]);
                      setAsk('');
                    }}
                  >
                    Yes, delete it for good
                  </button>
                  <button type="button" className={`${BTN} focus:outline`} onClick={() => setAsk('')}>
                    Keep it
                  </button>
                </span>
              )}
            </span>
          </li>
        ))}
      </ul>
      {big && <FullPicture open={big} onClose={() => setBig(null)} closeRef={shut} />}
    </section>
  );
}
