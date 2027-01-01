// Give something: who it is, then what they are taking. It comes off the shelf when it is saved.
import React, { useState } from 'react';
import { WHO_FOR, agoWords, callName, findPeople, fullName, longestWait, things } from '../../lib/clothes-ministry.js';
import { colorsOf } from '../../lib/clothes-choices.js';
import { BTN, CARD, FIELD, MAIN, ON } from '../wall/wall-look.js';
import { ColorFilter } from './ColorTaps.jsx';
import PersonForm, { LABEL } from './PersonForm.jsx';

export const lastWords = (p, now) => (p.last ? `Last here ${agoWords(p.last, now)} · ${things(p.month)} in the last 30 days` : 'Not given anything yet');
/** One less, how many, one more. */
function Count({ n, most, name, onCount }) {
  return (
    <span className="inline-flex items-center gap-2">
      <button type="button" className={`${BTN} focus:outline`} aria-label={`One less ${name}`} disabled={n < 1} onClick={() => onCount(n - 1)}>
        −
      </button>
      <span className="min-w-[2ch] text-center text-lg font-bold" aria-live="polite">
        {n}
      </span>
      <button type="button" className={`${BTN} focus:outline`} aria-label={`One more ${name}`} disabled={n >= most} onClick={() => onCount(n + 1)}>
        +
      </button>
    </span>
  );
}

export default function GiveOut({ io, now, church, shelf, people, run, start, onPerson }) {
  const [who, setWho] = useState(start || null);
  const [find, setFind] = useState('');
  const [adding, setAdding] = useState(false);
  const [bag, setBag] = useState({});
  const [other, setOther] = useState([]);
  const [word, setWord] = useState('');
  const [kind, setKind] = useState('all');
  const [color, setColor] = useState('');
  const [day, setDay] = useState(now);
  const [busy, setBusy] = useState(false);
  const person = people.find((p) => p.id === who);
  const here = shelf.filter((t) => t.left > 0);
  const shown = here.filter((t) => (kind === 'all' || t.who_for === kind) && (!color || (t.colors || []).includes(color)));
  const inBag = [
    ...here.filter((t) => bag[t.id] > 0).map((t) => ({ thing: t.id, what: t.what, how_many: Math.min(bag[t.id], t.left) })),
    ...other.filter((o) => o.how_many > 0).map((o) => ({ thing: null, ...o })),
  ];
  const total = inBag.reduce((n, g) => n + g.how_many, 0);

  if (!person) {
    const found = findPeople(longestWait(people), find);
    return (
      <div className={`${CARD} space-y-3`}>
        <h3 className="text-lg font-bold">Who is it for?</h3>
        {adding ? (
          <PersonForm
            start={find}
            people={people}
            onThem={(id) => setWho(id)}
            saveWords="Save and choose clothes"
            onCancel={() => setAdding(false)}
            onSave={async (p) => {
              const r = await run(() => io.addPerson(church, p), `${callName(p)} is on the list.`);
              if (r.ok) setWho(r.data.id);
            }}
          />
        ) : (
          <>
            <label className={LABEL}>
              Find them by name, phone or where they are staying
              <input className={`${FIELD} focus:outline`} value={find} autoComplete="off" onChange={(e) => setFind(e.target.value)} />
            </label>
            <button type="button" className={`${MAIN} focus:outline`} onClick={() => setAdding(true)}>
              Somebody new
            </button>
            {people.length > 0 && <p className="text-base">{find ? `${found.length} found` : 'Whoever has waited longest is first.'}</p>}
            <ul className="space-y-2">
              {found.slice(0, 30).map((p) => (
                <li key={p.id}>
                  <button type="button" className={`${BTN} w-full py-2 text-left focus:outline`} onClick={() => setWho(p.id)}>
                    <span className="block text-base font-bold">{fullName(p)}</span>
                    <span className="block font-normal">{[p.place, lastWords(p, now)].filter(Boolean).join(' · ')}</span>
                  </button>
                </li>
              ))}
            </ul>
            {found.length > 30 && <p className="text-base">{found.length - 30} more. Type a name to find them.</p>}
          </>
        )}
      </div>
    );
  }

  const addOther = () => {
    setOther((o) => [...o, { what: word.trim(), how_many: 1 }]);
    setWord('');
  };
  const save = async () => {
    setBusy(true);
    const r = await run(() => io.give(who, inBag, day), `${fullName(person)} was given ${things(total)}.`);
    setBusy(false);
    if (!r.ok) return;
    setWho(null);
    setFind('');
    setAdding(false);
    setBag({});
    setOther([]);
    setDay(now);
  };
  return (
    <div className={`${CARD} space-y-4`}>
      <div>
        <h3 className="text-lg font-bold">What is {callName(person)} taking?</h3>
        <p className="text-base">{lastWords(person, now)}</p>
        {person.sizes && <p className="text-base">Wears: {person.sizes}</p>}
        <div className="flex flex-wrap gap-2 mt-2">
          <button type="button" className={`${BTN} focus:outline`} onClick={() => setWho(null)}>
            Somebody else
          </button>
          <button type="button" className={`${BTN} focus:outline`} onClick={() => onPerson(who)}>
            See what they were given before
          </button>
        </div>
      </div>
      {here.length > 0 ? (
        <div className="flex flex-wrap gap-2" role="group" aria-label="Show clothes for">
          {[['all', 'Everything'], ...Object.entries(WHO_FOR)]
            .filter(([k]) => k === 'all' || here.some((t) => t.who_for === k))
            .map(([k, w]) => (
              <button key={k} type="button" aria-pressed={kind === k} className={`${kind === k ? ON : BTN} focus:outline`} onClick={() => setKind(k)}>
                {w}
              </button>
            ))}
        </div>
      ) : (
        <p className="text-base">Nothing is written down as on the shelf. You can still write what you gave below.</p>
      )}
      <ColorFilter colors={colorsOf(here)} at={color} onColor={setColor} />
      <ul className="space-y-2">
        {shown.map((t) => (
          <li key={t.id} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5A5751] pb-2">
            <span className="text-base">
              <strong>{t.what}</strong> {[WHO_FOR[t.who_for], t.size && `size ${t.size}`, ...(t.colors || [])].filter(Boolean).join(' · ')} · {t.left} left
            </span>
            <Count n={Math.min(bag[t.id] || 0, t.left)} most={t.left} name={t.what} onCount={(n) => setBag((b) => ({ ...b, [t.id]: n }))} />
          </li>
        ))}
        {other.map((o, i) => (
          <li key={i} className="flex flex-wrap items-center justify-between gap-2 border-b border-[#5A5751] pb-2">
            <span className="text-base">
              <strong>{o.what}</strong> · not from the list
            </span>
            <Count n={o.how_many} most={500} name={o.what} onCount={(n) => setOther((all) => all.map((x, k) => (k === i ? { ...x, how_many: n } : x)))} />
          </li>
        ))}
      </ul>
      <div className="flex flex-wrap items-end gap-2">
        <label className={`${LABEL} grow min-w-0`}>
          Something that is not on the list
          <input className={`${FIELD} focus:outline`} value={word} maxLength={120} placeholder="Socks" onChange={(e) => setWord(e.target.value)} />
        </label>
        <button type="button" className={`${BTN} focus:outline`} disabled={!word.trim()} onClick={addOther}>
          Add it
        </button>
      </div>
      <label className={LABEL}>
        The day
        <input type="date" className={`${FIELD} focus:outline`} value={day} max={now} onChange={(e) => setDay(e.target.value || now)} />
      </label>
      <button type="button" className={`${MAIN} w-full focus:outline`} disabled={busy || !total} onClick={save}>
        {busy ? 'Saving…' : total ? `Give ${callName(person)} ${things(total)}` : 'Choose what they are taking'}
      </button>
    </div>
  );
}
