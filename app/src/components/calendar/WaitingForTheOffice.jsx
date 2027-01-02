// What was planned and has not been agreed to (DR-2698). Darrell 2027-01-02: "them saying that, yes, this is what we're going to do... not
// necessarily that they can prepare documentation just in case and never do anything."
//
// A flyer puts nothing on a day still to come. It waits here, where nobody in the public sees it, until the church office answers: yes, yes on
// another day, or it is not happening. The media and calendar teams see that it waits; only the office's answer counts, and the database holds that.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { longDate } from '../../lib/church-calendar.js';
import { readThing } from '../../lib/live-calendar.js';
import { FullPicture } from '../lovecorner/ChurchOfficeBoard.jsx';
import { BTN, FIELD, MAIN, RING } from '../wall/wall-look.js';

function Plan({ q, today, busy, onAnswer }) {
  const [moving, setMoving] = useState(false);
  const [day, setDay] = useState(q.day);
  const [big, setBig] = useState(false);
  const shut = useRef(null);
  const picture = q.picture ? readThing({ kind: 'church-event', id: q.id, title: q.title, day: q.day, picture: q.picture })?.picture : '';
  return (
    <li className="border-t border-[#E8E4DC] py-3" data-testid="calendar-plan">
      <div className="flex gap-3 items-start">
        {picture && (
          <button
            type="button"
            className={`shrink-0 border border-[#E8E4DC] ${RING} focus:outline`}
            aria-label={`The flyer for ${q.title}, larger`}
            onClick={() => setBig(true)}
          >
            <img src={picture} alt="" loading="lazy" className="block w-20 h-24 object-cover" />
          </button>
        )}
        <div>
          <strong className="block text-lg">{q.title}</strong>
          <span className="block text-base">
            {longDate(q.day)}
            {q.time ? `, ${q.time}` : ''}
            {q.place ? `, ${q.place}` : ''}
          </span>
          {q.note && <span className="block text-base">{q.note}</span>}
          {q.why && <span className="block text-sm text-[#5A5751] mt-1">{q.why}</span>}
        </div>
      </div>
      {big && <FullPicture open={{ src: picture, alt: `Flyer for ${q.title}` }} onClose={() => setBig(false)} closeRef={shut} />}
      {q.may ? (
        <div className="flex flex-wrap items-end gap-2 mt-2" role="group" aria-label={`Is ${q.title} happening?`}>
          {!moving && (
            <>
              <button type="button" disabled={busy} className={`${MAIN} focus:outline`} onClick={() => onAnswer(q, true)}>
                Yes, we are doing this
              </button>
              <button type="button" disabled={busy} className={`${BTN} focus:outline`} onClick={() => setMoving(true)}>
                Yes, on another day
              </button>
              <button type="button" disabled={busy} className={`${BTN} focus:outline`} onClick={() => onAnswer(q, false)}>
                It is not happening
              </button>
            </>
          )}
          {moving && (
            <>
              <label className="block text-sm font-semibold">
                Which day?
                <input type="date" min={today} value={day} onChange={(e) => setDay(e.target.value)} className={`${FIELD} focus:outline font-normal`} />
              </label>
              <button type="button" disabled={busy || !day || day < today} className={`${MAIN} focus:outline`} onClick={() => onAnswer(q, true, day)}>
                Put it on that day
              </button>
              <button type="button" className={`${BTN} focus:outline`} onClick={() => setMoving(false)}>
                Back
              </button>
            </>
          )}
        </div>
      ) : (
        <p className="text-base font-semibold mt-2">It waits for the church office to agree to it.</p>
      )}
    </li>
  );
}

export default function WaitingForTheOffice({ instance, today, io, onDone }) {
  const [list, setList] = useState([]);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const read = useCallback(async () => {
    const r = await io.readPlans?.(instance);
    if (r?.ok) setList(r.rows);
  }, [io, instance]);
  useEffect(() => {
    read();
  }, [read]);
  const answer = async (q, yes, day = null) => {
    setBusy(true);
    const r = await io.answerPlan(q.id, yes, day);
    setBusy(false);
    if (!r.ok) return setSaid(r.words);
    setSaid(yes ? `${q.title} is on the calendar for ${longDate(day || q.day)}.` : `${q.title} stays off the calendar.`);
    await read();
    return onDone?.();
  };
  if (!list.length && !said) return null;
  return (
    <section className="border-2 border-[#8A5A00] bg-white p-4 text-[#1A1815]" aria-labelledby="calendar-plans" data-testid="calendar-plans">
      <h3 id="calendar-plans" className="text-lg font-semibold">
        Waiting for the office’s yes{list.length ? ` (${list.length})` : ''}
      </h3>
      <p className="text-base">A flyer is only a plan. Nobody in the church or the public sees these until the office agrees to them.</p>
      {said && (
        <p role="status" className="text-base font-semibold mt-2">
          {said}
        </p>
      )}
      <ul className="list-none p-0 m-0 mt-2">
        {list.map((q) => (
          <Plan key={q.id} q={q} today={today} busy={busy} onAnswer={answer} />
        ))}
      </ul>
    </section>
  );
}
