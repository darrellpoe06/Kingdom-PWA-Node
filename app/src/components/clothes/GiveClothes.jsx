// Give clothes (DR-2608). Darrell 2026-12-31: "people in the app can actually take pictures of their own clothes and upload it, and then
// Deacon Clarence Smith can then approve that they did receive what the person put in there."
import React, { useCallback, useEffect, useState } from 'react';
import * as giving from '../../lib/clothes-giving.js';
import { WHO_FOR } from '../../lib/clothes-ministry.js';
import { keepChoices, loadChoices, sizesFor, withColor } from '../../lib/clothes-choices.js';
import { BTN, CARD, FIELD, MAIN } from '../wall/wall-look.js';
import { churchDateKey } from '../../lib/home-week.js';
import ClothesPictures from './ClothesPictures.jsx';
import ColorTaps from './ColorTaps.jsx';
import SayIt from './SayIt.jsx';
import { SizeTaps, ThingTaps, useChoices } from './ClothesTaps.jsx';
import MeetPlan, { PlanFields } from './MeetPlan.jsx';
import WriteTo from './WriteTo.jsx';
import { LABEL } from './PersonForm.jsx';

const EMPTY = { what: '', who_for: 'anyone', size: '', colors: [], how_many: '1', how: 'dropped_off', note: '', shown: 'church-first' };
/** A fresh form: today, and a day, time and place to bring it, all there already and all theirs to change (DR-2648). */
const fresh = () => ({ ...EMPTY, gave_on: churchDateKey(new Date()), ...giving.startPlan() });
/** Changing how it gets here: “The church” is not where we pick something up. */
const howIs = (x, how) => ({
  ...x,
  how,
  where: how === 'picked_up' && x.where === giving.AT_CHURCH ? '' : how === 'dropped_off' && !x.where ? giving.AT_CHURCH : x.where,
});
const pick = (all) =>
  Object.entries(all).map(([k, w]) => (
    <option key={k} value={k}>
      {w}
    </option>
  ));

export default function GiveClothes({ io = giving, signedIn, onSignIn, onGiven }) {
  const [t, setT] = useState(fresh);
  const [next, setNext] = useState([]); // what else was said, one after the other
  const [all, setAll] = useState(null); // the one day for everything waiting here
  const [choices, , list, reload] = useChoices(io.loadChoices || loadChoices);
  const [files, setFiles] = useState([]);
  const [busy, setBusy] = useState('');
  const [said, setSaid] = useState('');
  const [mine, setMine] = useState([]);
  const [looks, setLooks] = useState({});
  const [write, setWrite] = useState({ people: [] });
  const read = useCallback(async () => {
    const got = await io.myGifts();
    if (!got) return;
    setMine(got);
    if (got.length) io.whoToWrite?.().then((w) => w && setWrite(w));
    setLooks(await io.lookAt(got.flatMap((g) => g.pictures || [])));
  }, [io]);
  useEffect(() => {
    if (signedIn) read();
  }, [signedIn, read]);
  if (!signedIn)
    return (
      <section className={`${CARD} space-y-2`} aria-label="Give clothes">
        <h3 className="text-lg font-bold">Give clothes</h3>
        <p className="text-base">Sign in, or make an account, so the clothes ministry knows who is giving and can tell you it came.</p>
        <button type="button" className={`${MAIN} focus:outline`} onClick={onSignIn}>
          Sign in or make an account
        </button>
      </section>
    );
  const set = (k) => (e) => setT((x) => ({ ...x, [k]: e.target.value }));
  // A tap puts it in the box. A size that the new choice does not come in is cleared, never left on the wrong thing.
  const put = (k) => (v) =>
    setT((x) => {
      const next = { ...x, [k]: v };
      const had = sizesFor(choices, x.what, x.who_for);
      return k !== 'size' && x.size && had.includes(x.size) && !sizesFor(choices, next.what, next.who_for).includes(x.size) ? { ...next, size: '' } : next;
    });
  const say = (one) => setT((x) => ({ ...x, ...Object.fromEntries(Object.entries(one).filter(([k]) => k in EMPTY)) }));
  const heard = (found, words) => {
    say({ ...found[0], note: words });
    setNext(found.slice(1));
  };
  const addColor = async (w) => {
    if (!list?.ok) return;
    const r = await (io.keepChoices || keepChoices)({ church: list.church, choices: withColor(list.choices, w), at: list.at });
    if (r.ok || r.why === 'moved') reload();
  };
  const many = /^\d+$/.test(t.how_many.trim()) ? Number(t.how_many) : 0;
  const ready = !!t.what.trim() && many >= 1 && many <= 500;
  const waiting = mine.filter((g) => g.status === 'ready');
  const plan = all || { ...giving.startPlan(), how: 'dropped_off' };
  const sendAll = async () => {
    setBusy('Sending…');
    const r = await run(
      () =>
        io.sendReady(
          waiting.map((g) => g.id),
          { ...plan, where: plan.where.trim() }
        ),
      `Thank you. ${waiting.length === 1 ? 'It is' : `All ${waiting.length} are`} sent, and the clothes ministry is told.`
    );
    setBusy('');
    if (r.ok) setAll(null);
  };
  /** `later`: keep it here, and send it with the rest when the day is known. */
  const send = async (later) => {
    setBusy('Sending…');
    setSaid('');
    const r = await io.offerClothes(
      {
        ...t,
        what: t.what.trim(),
        size: t.size.trim(),
        note: t.note.trim(),
        where: later ? '' : t.where.trim(),
        how_many: many,
        ...(later ? { later: true, day: '', clock: '' } : {}),
      },
      files,
      (n, of) => setBusy(`Sending picture ${n} of ${of}…`)
    );
    setBusy('');
    if (!r.ok) return setSaid(giving.whyNot(r.why));
    // The next one starts with the day, the place and the way of getting here already filled in.
    setT((x) => ({ ...EMPTY, gave_on: x.gave_on, day: x.day, clock: x.clock, where: x.where, how: x.how, shown: x.shown, note: next.length ? x.note : '' }));
    if (next.length) {
      say(next[0]);
      setNext(next.slice(1));
    }
    setFiles([]);
    if (later) setSaid(`${t.what.trim()} is kept here. Add more, then send them all together.`);
    else setSaid('Thank you. The clothes ministry is told. Your clothes are just below, with the day you put them in, and you can message the ministry there.');
    onGiven?.();
    return read();
  };
  /** Do one thing to something I gave, say how it went, and read it again. */
  const run = async (go, done) => {
    const r = await go();
    await read();
    setSaid(r.ok ? done : giving.whyNot(r.why));
    onGiven?.();
    return r;
  };
  return (
    <section className={`${CARD} space-y-3 text-[#1A1815]`} aria-label="Give clothes" data-testid="give-clothes">
      <h3 className="text-lg font-bold">Give clothes</h3>
      <form
        className="space-y-3"
        onSubmit={(e) => {
          e.preventDefault();
          send(false);
        }}
      >
        <SayIt choices={choices} onHeard={heard} />
        {next.length > 0 && (
          <p className="text-base font-semibold" role="status">
            Next, after this one: {next.map((x) => x.what).join(', ')}.
          </p>
        )}
        <ClothesPictures files={files} setFiles={setFiles} />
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
            How will it get here?
            <select className={`${FIELD} focus:outline`} value={t.how} onChange={(e) => setT((x) => howIs(x, e.target.value))}>
              {pick(giving.HOW)}
            </select>
          </label>
        </div>
        <SizeTaps choices={choices} what={t.what} whoFor={t.who_for} size={t.size} onSize={put('size')} />
        <ColorTaps choices={choices} colors={t.colors} onColors={(colors) => setT((x) => ({ ...x, colors }))} onAdd={addColor} />
        <label className={LABEL}>
          Tell us about it
          <textarea
            className={`${FIELD} focus:outline`}
            rows={3}
            value={t.note}
            maxLength={600}
            placeholder="Black, warm, clean. Needs one button."
            onChange={set('note')}
          />
        </label>
        <label className={LABEL}>
          Today’s date
          <input
            type="date"
            className={`${FIELD} focus:outline`}
            value={t.gave_on}
            max={churchDateKey(new Date())}
            onChange={(e) => setT((x) => ({ ...x, gave_on: e.target.value || churchDateKey(new Date()) }))}
          />
        </label>
        <PlanFields plan={t} set={set} how={t.how} must />
        <p className="text-sm">
          To give it now, it needs the day and time. If you do not know them yet, or have more to add, tap “Keep it here, and choose the day later”.
        </p>
        <fieldset className="space-y-1">
          <legend className={LABEL}>Who may choose it?</legend>
          {Object.entries(giving.SHOWN).map(([k, w]) => (
            <label key={k} className="flex items-center gap-2 min-h-[44px] text-base">
              <input type="radio" name="clothes-shown" className="w-5 h-5 focus:outline" value={k} checked={t.shown === k} onChange={set('shown')} />
              {w}
            </label>
          ))}
          <p className="text-sm">This is what you would like. The church decides in the end, and gets it to whoever needs it.</p>
          <p className="text-sm">In the store people see the pictures and what it is. They do not see your name or what you write to us.</p>
        </fieldset>
        <div className="flex flex-wrap gap-2">
          <button type="submit" className={`${MAIN} focus:outline`} disabled={!!busy || !ready || !t.day || !t.clock}>
            {busy || 'I am giving this'}
          </button>
          <button type="button" className={`${BTN} min-h-[52px] focus:outline`} disabled={!!busy || !ready} onClick={() => send(true)}>
            Keep it here, and choose the day later
          </button>
        </div>
      </form>
      <p role="status" className={said ? 'text-base font-semibold' : 'sr-only'}>
        {said}
      </p>
      {waiting.length > 0 && (
        <div className="space-y-3 border-2 border-[#1A1815] p-3" data-testid="ready-to-send">
          <h4 className="text-base font-bold">Ready to send: {waiting.length}</h4>
          <ul className="text-base list-none p-0">
            {waiting.map((g) => (
              <li key={g.id}>
                {g.how_many} · {[...(g.colors || []), g.what].join(' ')}
                {g.size ? `, size ${g.size}` : ''}
              </li>
            ))}
          </ul>
          <p className="text-base">One day, one time and one place for all of them.</p>
          <label className={LABEL}>
            How will they get here?
            <select className={`${FIELD} focus:outline`} value={plan.how} onChange={(e) => setAll(howIs(plan, e.target.value))}>
              {pick(giving.HOW)}
            </select>
          </label>
          <PlanFields plan={plan} set={(k) => (e) => setAll({ ...plan, [k]: e.target.value })} how={plan.how} must />
          <button type="button" className={`${MAIN} focus:outline`} disabled={!!busy || !plan.day || !plan.clock} onClick={sendAll}>
            {busy || (waiting.length === 1 ? 'Send it' : `Send all ${waiting.length}`)}
          </button>
        </div>
      )}
      {mine.length > 0 && (
        <div className="space-y-2">
          <h4 className="text-base font-bold">What you have given</h4>
          <ul className="space-y-3">
            {mine.map((g) => (
              <li key={g.id} className="border-b border-[#5A5751] pb-3 text-base">
                <p>
                  <strong>
                    {g.what} ({g.how_many})
                  </strong>
                  {g.size ? `, size ${g.size}` : ''}
                  {g.colors?.length ? `, ${g.colors.join(' and ')}` : ''}
                </p>
                <p className="text-sm">You put it in {giving.pickupWords(g.offered_at)}</p>
                {g.note && <p className="text-sm">{g.note}</p>}
                <p>{giving.whereItIs(g)}</p>
                {g.answer_note && <p>They wrote: {g.answer_note}</p>}
                <div className="flex flex-wrap gap-2 mt-2">
                  {(g.pictures || []).map((p, i) =>
                    looks[p] ? (
                      <img
                        key={p}
                        src={looks[p]}
                        alt={`${g.what}, picture ${i + 1}`}
                        loading="lazy"
                        className="w-24 h-24 object-cover border border-[#5A5751]"
                      />
                    ) : null
                  )}
                </div>
                {g.status === 'offered' && (
                  <div className="mt-2">
                    <MeetPlan g={g} io={io} run={run} other="the clothes ministry" mine />
                  </div>
                )}
                {(g.status === 'offered' || write.people.length > 0) && (
                  <div className="mt-2">
                    <WriteTo people={write.people} church={write.church} about={`About the ${g.what} I am giving: `} />
                  </div>
                )}
                {['offered', 'ready'].includes(g.status) && (
                  <button
                    type="button"
                    className={`${BTN} mt-2 focus:outline`}
                    aria-label={`Take back ${g.what}`}
                    onClick={async () => {
                      setSaid((await io.takeGiftBack(g)) ? `${g.what} is taken back.` : giving.whyNot('answered'));
                      read();
                    }}
                  >
                    Take it back
                  </button>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
