// What came in: what it is, when, how it came and from whom, with pictures. And how many of each are left.
import React, { useEffect, useMemo, useState } from 'react';
import { HOW_CAME, WHO_FOR, dayWords } from '../../lib/clothes-ministry.js';
import { BTN, CARD, FIELD, MAIN, ON, RING } from '../wall/wall-look.js';
import { LABEL } from './PersonForm.jsx';

const EMPTY = { what: '', who_for: 'anyone', size: '', how_many: '1', how_came: 'dropped_off', from_who: '', note: '' };
const pick = (all) =>
  Object.entries(all).map(([k, w]) => (
    <option key={k} value={k}>
      {w}
    </option>
  ));

function ThingForm({ now, thing, onSave, onCancel }) {
  const [t, setT] = useState(() =>
    thing ? { ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, String(thing[k])])), came_on: thing.came_on } : { ...EMPTY, came_on: now }
  );
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState(false);
  const seen = useMemo(() => files.map((f) => ({ f, url: URL.createObjectURL(f) })), [files]);
  useEffect(() => () => seen.forEach((s) => URL.revokeObjectURL(s.url)), [seen]);
  const set = (k) => (e) => setT((x) => ({ ...x, [k]: e.target.value }));
  const many = /^\d+$/.test(t.how_many.trim()) ? Number(t.how_many) : 0;
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const r = await onSave({ ...t, what: t.what.trim(), size: t.size.trim(), from_who: t.from_who.trim(), note: t.note.trim(), how_many: many }, files);
    setBusy(false);
    // The next bag from the same person starts with who and how already filled in.
    if (r.ok && !thing) {
      setT((x) => ({ ...EMPTY, came_on: x.came_on, how_came: x.how_came, from_who: x.from_who }));
      setFiles([]);
    }
  };
  return (
    <form className="space-y-3" onSubmit={save}>
      <label className={LABEL}>
        What is it?
        <input className={`${FIELD} focus:outline`} value={t.what} maxLength={120} placeholder="Winter coat" onChange={set('what')} />
      </label>
      <div className="grid grid-cols-2 gap-3">
        <label className={LABEL}>
          Who is it for?
          <select className={`${FIELD} focus:outline`} value={t.who_for} onChange={set('who_for')}>
            {pick(WHO_FOR)}
          </select>
        </label>
        <label className={LABEL}>
          Size
          <input className={`${FIELD} focus:outline`} value={t.size} maxLength={40} placeholder="L" onChange={set('size')} />
        </label>
        <label className={LABEL}>
          How many?
          <input className={`${FIELD} focus:outline`} inputMode="numeric" value={t.how_many} onChange={set('how_many')} />
        </label>
        <label className={LABEL}>
          The day it came
          <input
            type="date"
            className={`${FIELD} focus:outline`}
            value={t.came_on}
            max={now}
            onChange={(e) => setT((x) => ({ ...x, came_on: e.target.value || now }))}
          />
        </label>
      </div>
      <label className={LABEL}>
        How did it come?
        <select className={`${FIELD} focus:outline`} value={t.how_came} onChange={set('how_came')}>
          {pick(HOW_CAME)}
        </select>
      </label>
      <label className={LABEL}>
        From whom
        <input className={`${FIELD} focus:outline`} value={t.from_who} maxLength={160} placeholder="A person, a store or a group" onChange={set('from_who')} />
      </label>
      <label className={LABEL}>
        Anything to know
        <input className={`${FIELD} focus:outline`} value={t.note} maxLength={600} placeholder="New with tags, needs a button" onChange={set('note')} />
      </label>
      {!thing && (
        <div>
          <label className={`${BTN} inline-flex items-center cursor-pointer focus-within:outline focus-within:outline-2 focus-within:outline-[#B85838]`}>
            Add pictures of the clothes
            <input
              type="file"
              accept="image/*,.heic,.heif"
              multiple
              className={`sr-only focus:outline ${RING}`}
              onChange={(e) => {
                const more = [...e.target.files];
                e.target.value = '';
                setFiles((f) => [...f, ...more].slice(0, 6));
              }}
            />
          </label>
          <p className="text-sm mt-1">Up to 6. The clothes only, never the person.</p>
          <div className="flex flex-wrap gap-2 mt-2">
            {seen.map((s, i) => (
              <span key={s.url} className="inline-flex flex-col items-center gap-1">
                <img src={s.url} alt={`Picture ${i + 1}`} className="w-24 h-24 object-cover border border-[#5A5751]" />
                <button type="button" className={`${BTN} focus:outline`} onClick={() => setFiles((f) => f.filter((x) => x !== s.f))}>
                  Leave out
                </button>
              </span>
            ))}
          </div>
        </div>
      )}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={`${MAIN} focus:outline`} disabled={busy || !t.what.trim() || many < 1 || many > 5000}>
          {busy ? 'Saving…' : thing ? 'Save the change' : 'Put it on the shelf'}
        </button>
        {thing && (
          <button type="button" className={`${BTN} focus:outline`} onClick={onCancel}>
            Not now
          </button>
        )}
      </div>
    </form>
  );
}

export default function CameIn({ io, now, church, shelf, run }) {
  const [open, setOpen] = useState(null);
  const [sure, setSure] = useState(null);
  const [gone, setGone] = useState(false);
  const [many, setMany] = useState(30);
  const [looks, setLooks] = useState({});
  const list = shelf.filter((t) => gone || t.left > 0);
  const shown = list.slice(0, many);
  const paths = shown.flatMap((t) => t.pictures || []);
  const key = paths.join('|');
  useEffect(() => {
    let on = true;
    if (key) io.lookAt(key.split('|')).then((l) => on && setLooks((old) => ({ ...old, ...l })));
    return () => {
      on = false;
    };
  }, [io, key]);
  return (
    <>
      <div className={`${CARD} space-y-3`}>
        <h3 className="text-lg font-bold">Something came in</h3>
        <ThingForm now={now} onSave={(t, files) => run(() => io.addThing(church, t, files), `${t.what} is on the shelf: ${t.how_many}.`)} />
      </div>
      <div className={`${CARD} space-y-3`}>
        <h3 className="text-lg font-bold">On the shelf</h3>
        <div className="flex flex-wrap gap-2">
          <button type="button" aria-pressed={!gone} className={`${gone ? BTN : ON} focus:outline`} onClick={() => setGone(false)}>
            What is left
          </button>
          <button type="button" aria-pressed={gone} className={`${gone ? ON : BTN} focus:outline`} onClick={() => setGone(true)}>
            Everything that came
          </button>
        </div>
        {!list.length && <p className="text-base">{shelf.length ? 'Everything that came has been given.' : 'Nothing is written down yet.'}</p>}
        <ul className="space-y-3">
          {shown.map((t) => (
            <li key={t.id} className="border-b border-[#5A5751] pb-3">
              {open === t.id ? (
                <ThingForm
                  now={now}
                  thing={t}
                  onCancel={() => setOpen(null)}
                  onSave={async (change) => {
                    const r = await run(() => io.changeThing(t.id, change), 'Changed.');
                    if (r.ok) setOpen(null);
                    return r;
                  }}
                />
              ) : (
                <>
                  <p className="text-base">
                    <strong>{t.what}</strong> {[WHO_FOR[t.who_for], t.size && `size ${t.size}`].filter(Boolean).join(' · ')}
                  </p>
                  <p className="text-base">
                    {t.left} left of {t.how_many}
                  </p>
                  <p className="text-sm">
                    {[dayWords(t.came_on), HOW_CAME[t.how_came], t.from_who && `From ${t.from_who}`, t.note].filter(Boolean).join(' · ')}
                  </p>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {(t.pictures || []).map((p, i) =>
                      looks[p] ? (
                        <img
                          key={p}
                          src={looks[p]}
                          alt={`${t.what}, picture ${i + 1}`}
                          loading="lazy"
                          className="w-24 h-24 object-cover border border-[#5A5751]"
                        />
                      ) : null
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2 mt-2">
                    <button type="button" className={`${BTN} focus:outline`} onClick={() => setOpen(t.id)}>
                      Change it
                    </button>
                    {t.left === t.how_many &&
                      (sure === t.id ? (
                        <>
                          <button type="button" className={`${ON} focus:outline`} onClick={() => run(() => io.dropThing(t), `${t.what} is off the list.`)}>
                            Yes, take it off the list
                          </button>
                          <button type="button" className={`${BTN} focus:outline`} onClick={() => setSure(null)}>
                            Keep it
                          </button>
                        </>
                      ) : (
                        <button type="button" className={`${BTN} focus:outline`} onClick={() => setSure(t.id)}>
                          It was a mistake
                        </button>
                      ))}
                  </div>
                </>
              )}
            </li>
          ))}
        </ul>
        {list.length > many && (
          <button type="button" className={`${BTN} focus:outline`} onClick={() => setMany(many + 30)}>
            Show more ({list.length - many})
          </button>
        )}
      </div>
    </>
  );
}
