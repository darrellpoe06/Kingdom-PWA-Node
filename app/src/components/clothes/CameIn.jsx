// What came in: what it is, when, how it came and from whom, with pictures. And how many of each are left.
import React, { useEffect, useState } from 'react';
import { HOW_CAME, WHO_FOR, dayWords } from '../../lib/clothes-ministry.js';
import { colorsOf, keepChoices, loadChoices, sizesFor, withColor } from '../../lib/clothes-choices.js';
import { BTN, CARD, FIELD, MAIN, ON } from '../wall/wall-look.js';
import { churchDateKey } from '../../lib/home-week.js';
import ClothesPictures from './ClothesPictures.jsx';
import ColorTaps, { ColorFilter } from './ColorTaps.jsx';
import SayIt from './SayIt.jsx';
import WhereItGoes from './WhereItGoes.jsx';
import { GOES } from '../../lib/clothes-store.js';
import { SizeTaps, ThingTaps, useChoices } from './ClothesTaps.jsx';
import { LABEL } from './PersonForm.jsx';

const EMPTY = { what: '', who_for: 'anyone', size: '', how_many: '1', how_came: 'dropped_off', from_who: '', note: '' };
const pick = (all) =>
  Object.entries(all).map(([k, w]) => (
    <option key={k} value={k}>
      {w}
    </option>
  ));

function ThingForm({ now, thing, onSave, onCancel, load = loadChoices, keep = keepChoices }) {
  const [choices, , list, reload] = useChoices(load);
  const [t, setT] = useState(() =>
    thing
      ? { ...Object.fromEntries(Object.keys(EMPTY).map((k) => [k, String(thing[k])])), came_on: thing.came_on, colors: thing.colors || [] }
      : { ...EMPTY, colors: [], came_on: now }
  );
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState('');
  const [next, setNext] = useState([]); // what else was said, one after the other
  const say = (one) => setT((x) => ({ ...x, ...one }));
  const addColor = async (w) => {
    if (!list?.ok) return;
    const r = await keep({ church: list.church, choices: withColor(list.choices, w), at: list.at });
    if (r.ok || r.why === 'moved') reload();
  };
  const set = (k) => (e) => setT((x) => ({ ...x, [k]: e.target.value }));
  // A tap puts it in the box. A size that the new choice does not come in is cleared, never left on the wrong thing.
  const put = (k) => (v) =>
    setT((x) => {
      const next = { ...x, [k]: v };
      const had = sizesFor(choices, x.what, x.who_for);
      return k !== 'size' && x.size && had.includes(x.size) && !sizesFor(choices, next.what, next.who_for).includes(x.size) ? { ...next, size: '' } : next;
    });
  const many = /^\d+$/.test(t.how_many.trim()) ? Number(t.how_many) : 0;
  const save = async (e) => {
    e.preventDefault();
    setBusy('Saving…');
    const r = await onSave(
      { ...t, what: t.what.trim(), size: t.size.trim(), from_who: t.from_who.trim(), note: t.note.trim(), how_many: many },
      files,
      (n, of) => setBusy(`Sending picture ${n} of ${of}…`)
    );
    setBusy('');
    // The next bag from the same person starts with who and how already filled in.
    if (r.ok && !thing) {
      setT((x) => ({ ...EMPTY, colors: [], came_on: x.came_on, how_came: x.how_came, from_who: x.from_who, ...next[0] }));
      setNext(next.slice(1));
      setFiles([]);
    }
  };
  return (
    <form className="space-y-3" onSubmit={save}>
      {!thing && (
        <SayIt
          choices={choices}
          example="Three black winter coats, size large, for men, from Pat"
          onHeard={(found, words) => {
            say({ ...found[0], note: words });
            setNext(found.slice(1));
          }}
        />
      )}
      {next.length > 0 && (
        <p className="text-base font-semibold" role="status">
          Next, after this one: {next.map((x) => x.what).join(', ')}.
        </p>
      )}
      <label className={LABEL}>
        What is it?
        <input className={`${FIELD} focus:outline`} value={t.what} maxLength={120} placeholder="Winter coat" onChange={set('what')} />
      </label>
      <ThingTaps choices={choices} what={t.what} onWhat={put('what')} />
      <div className="grid grid-cols-2 gap-3">
        <label className={LABEL}>
          Who is it for?
          <select className={`${FIELD} focus:outline`} value={t.who_for} onChange={(e) => put('who_for')(e.target.value)}>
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
      <SizeTaps choices={choices} what={t.what} whoFor={t.who_for} size={t.size} onSize={put('size')} />
      <ColorTaps choices={choices} colors={t.colors} onColors={(colors) => setT((x) => ({ ...x, colors }))} onAdd={addColor} />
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
      {!thing && <ClothesPictures files={files} setFiles={setFiles} />}
      <div className="flex flex-wrap gap-2">
        <button type="submit" className={`${MAIN} focus:outline`} disabled={!!busy || !t.what.trim() || many < 1 || many > 5000}>
          {busy ? busy : thing ? 'Save the change' : 'Put it on the shelf'}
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

export default function CameIn({ io, now, church, shelf, people = [], given = [], takes = [], firsts = [], shows = [], run }) {
  // Who each thing went to, so one coat can be followed from the person who gave it to the person who got it (DR-2608).
  const wentTo = (t) => [
    ...given
      .filter((g) => g.thing_id === t.id)
      .map((g) => `${people.find((p) => p.id === g.neighbor_id)?.first_name || 'Somebody not kept'} (${g.how_many}, ${dayWords(g.given_on)})`),
    ...takes.filter((k) => k.thing === t.id && k.status === 'has-it').map((k) => `${k.name} (${k.how_many}, chose it in the store)`),
  ];
  const [open, setOpen] = useState(null);
  const [sure, setSure] = useState(null);
  const [gone, setGone] = useState(false);
  const [many, setMany] = useState(30);
  const [looks, setLooks] = useState({});
  const [color, setColor] = useState('');
  const [kind, setKind] = useState('all');
  const stands = shelf.filter((t) => gone || t.left > 0);
  const list = stands.filter((t) => (!color || (t.colors || []).includes(color)) && (kind === 'all' || t.who_for === kind));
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
        <ThingForm now={now} onSave={(t, files, onStep) => run(() => io.addThing(church, t, files, onStep), `${t.what} is on the shelf: ${t.how_many}.`)} />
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
        {stands.length > 0 && (
          <div role="group" aria-label="Show clothes for" className="flex flex-wrap gap-2">
            {[['all', 'Everybody'], ...Object.entries(WHO_FOR)]
              .filter(([k]) => k === 'all' || stands.some((t) => t.who_for === k))
              .map(([k, w]) => (
                <button key={k} type="button" aria-pressed={kind === k} className={`${kind === k ? ON : BTN} focus:outline`} onClick={() => setKind(k)}>
                  {w}
                </button>
              ))}
          </div>
        )}
        <ColorFilter colors={colorsOf(stands)} at={color} onColor={setColor} />
        {stands.length > 0 && !list.length && <p className="text-base">Nothing like that on the shelf. Tap Everybody or Every color to see the rest.</p>}
        {!stands.length && <p className="text-base">{shelf.length ? 'Everything that came has been given.' : 'Nothing is written down yet.'}</p>}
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
                    <strong>{t.what}</strong> {[WHO_FOR[t.who_for], t.size && `size ${t.size}`, ...(t.colors || [])].filter(Boolean).join(' · ')}
                  </p>
                  <p className="text-base">
                    {t.left} left of {t.how_many}
                  </p>
                  <p className="text-sm">
                    {[dayWords(t.came_on), HOW_CAME[t.how_came], t.from_who && `From ${t.from_who}`, t.note].filter(Boolean).join(' · ')}
                  </p>
                  {takes.some((k) => k.thing === t.id && k.status === 'wants') && (
                    <p className="text-sm">
                      Kept for{' '}
                      {takes
                        .filter((k) => k.thing === t.id && k.status === 'wants')
                        .map((k) => `${k.name} (${k.how_many})`)
                        .join(', ')}
                    </p>
                  )}
                  {firsts
                    .filter((f) => f.thing === t.id && t.left > 0)
                    .map((f) => (
                      <p key={f.gift} className="text-sm">
                        Our church chooses first until {dayWords(churchDateKey(new Date(f.church_until)))}.{' '}
                        <button
                          type="button"
                          className={`${BTN} focus:outline`}
                          onClick={() => run(() => io.openNow(f.gift), `${t.what} is open to the community now.`)}
                        >
                          Open it to the community now
                        </button>
                      </p>
                    ))}
                  {wentTo(t).length > 0 && <p className="text-sm">Went to {wentTo(t).join(', ')}</p>}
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
                  {t.left > 0 && io.showIt && (
                    <WhereItGoes
                      what={t.what}
                      at={shows.find((s) => s.thing === t.id)?.shown || 'ministry'}
                      wish={shows.find((s) => s.thing === t.id)?.wish}
                      onShow={(how) => run(() => io.showIt({ thing: t.id }, how), `${t.what}: ${GOES[how]}.`)}
                    />
                  )}
                  <div className="flex flex-wrap gap-2 mt-2">
                    <button type="button" className={`${BTN} focus:outline`} onClick={() => setOpen(t.id)}>
                      Change it
                    </button>
                    {t.left === t.how_many &&
                      (sure === t.id ? (
                        <>
                          <button
                            type="button"
                            className={`${ON} focus:outline`}
                            onClick={() => run(() => io.dropThing(t), `${t.what} is off the shelf. It is kept under Taken off.`)}
                          >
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
