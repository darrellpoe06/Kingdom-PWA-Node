// What people in the app say they are giving, waiting for whoever runs the ministry to say it came (DR-2608). A yes puts it on the shelf.
import React, { useEffect, useState } from 'react';
import { pickupWords } from '../../lib/clothes-giving.js';
import { WHO_FOR, dayWords } from '../../lib/clothes-ministry.js';
import { churchDateKey } from '../../lib/home-week.js';
import { BTN, CARD, FIELD, MAIN } from '../wall/wall-look.js';
import { LABEL } from './PersonForm.jsx';

function Gift({ g, looks, io, run }) {
  const [many, setMany] = useState(String(g.how_many));
  const [note, setNote] = useState('');
  const [busy, setBusy] = useState(false);
  const [day, setDay] = useState('');
  const [clock, setClock] = useState('');
  const pickup = async () => {
    setBusy(true);
    const r = await run(() => io.setPickup(g.id, day, clock), `${g.name} is told when we are coming.`);
    setBusy(false);
    if (r?.ok) (setDay(''), setClock(''));
  };
  const n = /^\d+$/.test(many.trim()) ? Number(many) : 0;
  const answer = async (yes) => {
    setBusy(true);
    await run(
      () => io.answerGift(g.id, yes ? 'received' : 'not-this', yes ? n : null, note),
      yes ? `${g.what} is on the shelf: ${n}. ${g.name} is told.` : `${g.name} is told.`
    );
    setBusy(false);
  };
  return (
    <li className="border-b border-[#5A5751] pb-4 space-y-2 text-base">
      <p>
        <strong>{g.name}</strong> is giving{' '}
        <strong>
          {g.what} ({g.how_many})
        </strong>
      </p>
      <p className="text-sm">
        {[
          dayWords(churchDateKey(new Date(g.offered_at))),
          WHO_FOR[g.who_for],
          g.size && `size ${g.size}`,
          g.how === 'picked_up' ? 'Asks us to pick it up' : 'Bringing it',
          g.note,
        ]
          .filter(Boolean)
          .join(' · ')}
      </p>
      <div className="flex flex-wrap gap-2">
        {(g.pictures || []).map((p, i) =>
          looks[p] ? (
            <img key={p} src={looks[p]} alt={`${g.what}, picture ${i + 1}`} loading="lazy" className="w-32 h-32 object-cover border border-[#5A5751]" />
          ) : null
        )}
      </div>
      {g.how === 'picked_up' && (
        <div className="space-y-2 border border-[#5A5751] p-3">
          <p>{g.pickup_at ? `Pickup is ${pickupWords(g.pickup_at)}.` : 'No pickup time yet.'}</p>
          <div className="grid grid-cols-2 gap-3">
            <label className={LABEL}>
              Day
              <input type="date" className={`${FIELD} focus:outline`} value={day} min={churchDateKey(new Date())} onChange={(e) => setDay(e.target.value)} />
            </label>
            <label className={LABEL}>
              Time
              <input type="time" className={`${FIELD} focus:outline`} value={clock} onChange={(e) => setClock(e.target.value)} />
            </label>
          </div>
          <button type="button" className={`${BTN} focus:outline`} disabled={busy || !day || !clock} onClick={pickup}>
            {g.pickup_at ? 'Change the pickup' : 'Set the pickup'}
          </button>
        </div>
      )}
      <div className="grid grid-cols-2 gap-3">
        <label className={LABEL}>
          How many came?
          <input className={`${FIELD} focus:outline`} inputMode="numeric" value={many} onChange={(e) => setMany(e.target.value)} />
        </label>
        <label className={LABEL}>
          Write to them (you do not have to)
          <input className={`${FIELD} focus:outline`} value={note} maxLength={300} placeholder="Thank you!" onChange={(e) => setNote(e.target.value)} />
        </label>
      </div>
      <div className="flex flex-wrap gap-2">
        <button type="button" className={`${MAIN} focus:outline`} disabled={busy || n < 1 || n > 5000} onClick={() => answer(true)}>
          Yes, we got it
        </button>
        <button type="button" className={`${BTN} focus:outline`} disabled={busy} onClick={() => answer(false)}>
          We cannot use this
        </button>
      </div>
    </li>
  );
}

export default function BeingGiven({ gifts, io, run }) {
  const [looks, setLooks] = useState({});
  const key = gifts.flatMap((g) => g.pictures || []).join('|');
  useEffect(() => {
    let on = true;
    if (key) io.lookAt(key.split('|')).then((l) => on && setLooks((old) => ({ ...old, ...l })));
    return () => {
      on = false;
    };
  }, [io, key]);
  return (
    <div className={`${CARD} space-y-3`}>
      <h3 className="text-lg font-bold">Being given</h3>
      {gifts.length === 0 ? (
        <p className="text-base">Nothing is waiting. Anybody in the app can give from Ministries, under Clothes Ministry.</p>
      ) : (
        <ul className="space-y-4">
          {gifts.map((g) => (
            <Gift key={g.id} g={g} looks={looks} io={io} run={run} />
          ))}
        </ul>
      )}
    </div>
  );
}
