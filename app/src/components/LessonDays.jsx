// A day without a lesson costs $5, added up where the whole family sees it (DR-2655). Darrell, 2027-01-01: "Keep track and quantify the
// totals and keep them somewhere where we can all see them." Every day is on the screen. Only an owner or admin changes anything.
// DR-2696: everybody in the house has their record, six ways to look at it, the proof behind each day, and a missed day always says what it
// cost; grace and mercy wait until the one who missed it has seen it or owned it.
import React, { useCallback, useEffect, useRef, useState } from 'react';
import { KINDS, bestRun, byMonth, dollars, loadLessonDays, periods, sawIt, sayDay, sayIt, setLessonDays, settle, tally } from '../lib/lesson-days.js';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-[#B85838]';
const SMALL = 'text-[0.75rem] text-[#5A5751]';
const BTN = `min-h-[44px] px-3 border text-[0.8125rem] ${FOCUS}`;
const LOOK = {
  done: { box: 'bg-[#5A6E3D] text-white border-[#5A6E3D]', word: 'Did a lesson' },
  missed: { box: 'bg-white text-[#B85838] border-[#B85838] font-semibold', word: 'No lesson' },
  settled: { box: 'bg-[#FAF8F4] text-[#1A1815] border-[#B8860B]', word: 'No lesson' },
  open: { box: 'bg-white text-[#5A5751] border-[#5A5751] border-dashed', word: 'Today, not over yet' },
};
const HOW = { test: 'took the test', finished: 'finished it', read: 'read it' };
const gave = (d) => (d.kind ? ` ${KINDS[d.kind]}.` : d.covered ? ' Covered by what was paid or given.' : '');
const lookOf = (d) => LOOK[d.covered ? 'settled' : d.state];
// A missed day always says what it cost, also when it was forgiven after.
const wordsFor = (d, cents) =>
  `${sayDay(d.day)}: ${LOOK[d.state].word.toLowerCase()}${(d.state === 'missed' || d.state === 'settled') && cents ? `, ${dollars(cents)}.${gave(d)}` : ''}`;
const people = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const when = (at) => new Date(at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Chicago' });

function Days({ days, cents, pick, onPick }) {
  return (
    <>
      {byMonth(days).map((m) => (
        <div key={m.key} className="mt-2">
          <p className={SMALL}>{m.label}</p>
          <ul className="grid grid-cols-7 gap-1 mt-1">
            {Array.from({ length: m.blanks }, (_, i) => (
              <li key={`b${i}`} aria-hidden="true" />
            ))}
            {m.days.map((d) => (
              <li key={d.day}>
                <button
                  type="button"
                  aria-label={wordsFor(d, cents)}
                  aria-pressed={pick === d.day}
                  onClick={() => onPick(pick === d.day ? null : d.day)}
                  data-testid="lesson-day"
                  data-state={d.state}
                  className={`w-full border text-center text-[0.75rem] min-h-[44px] ${lookOf(d).box} ${pick === d.day ? 'ring-2 ring-[#1A1815]' : ''} ${FOCUS}`}
                >
                  {Number(d.day.slice(8))}
                  {cents > 0 && (d.state === 'missed' || d.state === 'settled') && <span className="block text-[0.625rem]">{dollars(cents)}</span>}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className={`${SMALL} mt-2 flex flex-wrap gap-x-4 gap-y-1`}>
        {Object.entries(
          cents
            ? { done: 'Did a lesson', missed: 'No lesson, owed', settled: 'No lesson: paid, grace or mercy' }
            : { done: 'Did a lesson', missed: 'No lesson' }
        ).map(([k, w]) => (
          <span key={k} className="inline-flex items-center gap-1">
            <span aria-hidden="true" className={`inline-block w-3 h-3 border ${LOOK[k].box}`} />
            {w}
          </span>
        ))}
      </p>
    </>
  );
}

function Marks({ busy, onMark, wait = false }) {
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {Object.entries(KINDS).map(([kind, word]) => (
        <button
          key={kind}
          type="button"
          disabled={busy || (wait && kind !== 'paid')}
          onClick={() => onMark(kind)}
          className={`${BTN} border-[#1A1815] bg-white text-[#1A1815] disabled:opacity-50`}
        >
          {word}
        </button>
      ))}
    </div>
  );
}

/** The lessons a day rests on, by name. */
function Proof({ list }) {
  // The names of the lessons come from the lesson books, so they are asked for only when a day is opened, never by the first screen.
  const [name, setName] = useState(null);
  const some = list.length > 0;
  useEffect(() => {
    let on = true;
    if (some)
      import('../lib/recorded-lesson-title.js').then(
        (m) => on && setName(() => m.recordedLessonTitle),
        () => {}
      );
    return () => {
      on = false;
    };
  }, [some]);
  if (!list.length) return null;
  return (
    <ul className="mt-1 list-disc pl-5" data-testid="lesson-proof">
      {list.map((x) => (
        <li key={x.lesson}>
          {name ? name(x.lesson) : 'A lesson'}: {x.how.map((h) => HOW[h] || h).join(', ')}.
          {x.copied && ' This was copied here from another person’s phone, so it may not be theirs.'}
        </li>
      ))}
    </ul>
  );
}

function OneDay({ d, person, canChange, act, busy, saw }) {
  const proof = (person.proof || []).filter((x) => x.day === d.day);
  return (
    <div className="border border-[#1A1815] p-2 mt-2 text-[0.8125rem] text-[#1A1815]" data-testid="lesson-one-day">
      <p>
        {wordsFor(d, person.cents)}
        {person.cents > 0 && (
          <>
            {' '}
            Owed at the end of that day: <strong>{dollars(Math.max(0, d.total))}</strong>.
          </>
        )}
      </p>
      <Proof list={proof} />
      {canChange && d.state === 'missed' && !d.covered && (
        <Marks busy={busy} wait={!saw} onMark={(kind) => act(() => settle({ user: person.user_id, kind, day: d.day }))} />
      )}
      {canChange && d.entry && (
        <button type="button" disabled={busy} onClick={() => act(() => settle({ undo: d.entry.id }))} className={`${BTN} border-[#1A1815] bg-white mt-2`}>
          Take that back: {dollars(person.cents)} is owed for this day
        </button>
      )}
    </div>
  );
}

const TH = 'text-left font-semibold py-2 pr-2 align-bottom';
const TD = 'py-2 pr-2 border-t border-[#E8E4DC] align-top';
const NUM = `${TD} text-right whitespace-nowrap`;
function Table({ label, heads: allHeads, rows: allRows, testid }) {
  // A column with nothing in it on any row is left out, so the ones that say something fit a phone.
  const use = allHeads.map((h, i) => !['Forgiven', 'Paid'].includes(h) || allRows.some((row) => row[i] && row[i] !== dollars(0)));
  const heads = allHeads.filter((_, i) => use[i]);
  const rows = allRows.map((row) => row.filter((_, i) => use[i]));
  return (
    <div className="overflow-x-auto mt-2">
      <table className="w-full text-[0.8125rem] text-[#1A1815]" aria-label={label} data-testid={testid}>
        <thead>
          <tr>
            {heads.map((h, i) => (
              <th key={h} scope="col" className={i ? `${TH} text-right` : TH}>
                {h}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map((row) => (
            <tr key={row[0]}>
              {row.map((c, i) => (
                <td key={heads[i]} className={i ? NUM : TD}>
                  {c}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
const off = (cents) => (cents ? `−${dollars(cents)}` : dollars(0));

/** Weeks or months: how many days of it had a lesson, drawn and counted, and the money. */
function Periods({ days, cents, by }) {
  const list = periods(days, cents, by);
  const money = cents > 0;
  return (
    <Table
      label={by === 'week' ? 'By week' : 'By month'}
      testid={`lesson-days-${by}`}
      heads={['', 'Lesson', 'No lesson', ...(money ? ['Cost', 'Forgiven', 'Paid', 'Owed'] : [])]}
      rows={list.map((p) => [
        <span key="l">
          {p.label}
          <span aria-hidden="true" className="flex h-2 mt-1 w-28 border border-[#5A5751]">
            <span className="bg-[#5A6E3D]" style={{ width: `${(100 * p.done) / Math.max(1, p.done + p.missed)}%` }} />
          </span>
        </span>,
        p.done,
        p.missed,
        ...(money ? [dollars(p.cost), off(p.forgiven), off(p.paid), dollars(p.total)] : []),
      ])}
    />
  );
}

function EveryDay({ days, cents }) {
  return (
    <Table
      label="Every day"
      testid="lesson-days-ledger"
      heads={cents ? ['Day', 'Missed', 'Forgiven', 'Paid', 'Owed'] : ['Day', 'Lesson']}
      rows={[...days].reverse().map((d) => {
        const missed = d.state === 'missed' || d.state === 'settled';
        const name = `${sayDay(d.day)}: ${LOOK[d.state].word.toLowerCase()}`;
        return cents
          ? [name, missed ? dollars(cents) : '', d.forgiven ? off(d.forgiven) : '', d.paid ? off(d.paid) : '', dollars(Math.max(0, d.total))]
          : [sayDay(d.day), missed ? 'No' : d.state === 'done' ? 'Yes' : 'Not yet'];
      })}
    />
  );
}

function Money({ t, person }) {
  const given = Object.entries(t.sum).filter(([k, c]) => c > 0 && k !== 'paid');
  return (
    <Table
      label="The money"
      testid="lesson-days-money"
      heads={['What', 'How much']}
      rows={[
        [`${people(t.missed, 'day')} missed, ${dollars(person.cents)} each`, dollars(t.cost)],
        ...given.map(([k, c]) => [KINDS[k], off(c)]),
        ['Paid', off(t.sum.paid)],
        [<strong key="o">Owed now</strong>, <strong key="n">{dollars(t.owed)}</strong>],
      ]}
    />
  );
}

/** Every lesson behind the count, newest day first. */
function Lessons({ person, mine }) {
  const byDay = new Map();
  for (const x of person.proof || []) byDay.set(x.day, [...(byDay.get(x.day) || []), x]);
  if (!person.proof) return <p className="text-[0.8125rem] mt-2">Which lessons a grown-up read is shown to them, and to whoever runs the house.</p>;
  if (!byDay.size) return <p className="text-[0.8125rem] mt-2">{mine ? 'You have' : 'There is'} no lesson on the record yet.</p>;
  return (
    <div data-testid="lesson-days-lessons" className="text-[0.8125rem] text-[#1A1815]">
      {[...byDay].reverse().map(([d, list]) => (
        <div key={d} className="border-t border-[#E8E4DC] py-2 mt-2">
          <p className="font-semibold">{sayDay(d, { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</p>
          <Proof list={list} />
        </div>
      ))}
    </div>
  );
}

const VIEWS = [
  { id: 'calendar', label: 'Calendar' },
  { id: 'week', label: 'By week' },
  { id: 'month', label: 'By month' },
  { id: 'days', label: 'Every day' },
  { id: 'money', label: 'Money', counted: true },
  { id: 'lessons', label: 'Lessons' },
];

function Chips({ label, list, on, onPick }) {
  return (
    <div className="flex flex-wrap gap-2 mt-2" role="group" aria-label={label}>
      {list.map((x) => (
        <button
          key={x.id}
          type="button"
          aria-pressed={on === x.id}
          onClick={() => onPick(x.id)}
          className={`${BTN} ${on === x.id ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'bg-white text-[#1A1815] border-[#5A5751]'}`}
        >
          {x.label}
        </button>
      ))}
    </div>
  );
}

/** What they say of it, and when it can be forgiven. */
function Owning({ person, t, mine, canChange, act, busy, saw }) {
  if (!t.missed) return null;
  const last = (person.seen || [])[0];
  const said =
    last &&
    `${last.kind === 'owned' ? (mine ? 'You said' : `${person.name} said`) + ' it was so' : mine ? 'You saw this' : last.self ? `${person.name} saw this` : `You looked at this with ${person.name}`} on ${when(last.at)}: ${people(last.missed, 'day')} missed, ${dollars(last.cents)}.`;
  return (
    <div className="mt-2 text-[0.8125rem] text-[#1A1815]" data-testid="lesson-days-owning">
      {said && <p>{said}</p>}
      {mine && t.owed > 0 && !(saw && saw.kind === 'owned') && (
        <button
          type="button"
          disabled={busy}
          onClick={() => act(() => sayIt({ kind: 'owned' }))}
          className={`${BTN} border-[#1A1815] bg-white text-[#1A1815] mt-1`}
        >
          I missed these {people(t.missed, 'day')}. It comes to {dollars(t.cost)}.
        </button>
      )}
      {canChange && !mine && t.owed > 0 && (
        <div className="mt-2">
          {!saw && (
            <>
              <p>Grace and mercy open once {person.name} has seen this, or said it was so.</p>
              <button
                type="button"
                disabled={busy}
                onClick={() => act(() => sayIt({ kind: 'seen', user: person.user_id }))}
                className={`${BTN} border-[#1A1815] bg-white text-[#1A1815] mt-1 mb-2`}
              >
                We looked at this together
              </button>
            </>
          )}
          <button
            type="button"
            disabled={busy || !saw}
            onClick={() => act(() => settle({ user: person.user_id, kind: 'grace and mercy', cents: t.owed }))}
            className={`${BTN} block w-full min-h-[52px] border-[#5A6E3D] bg-[#5A6E3D] text-white font-semibold disabled:opacity-50`}
          >
            Grace and mercy: forgive {dollars(t.owed)}
          </button>
        </div>
      )}
    </div>
  );
}

function Child({ person, today, me, canChange, act, busy, view, setView }) {
  const t = tally(person, today);
  const [amount, setAmount] = useState('');
  const [pick, setPick] = useState(null);
  const cents = Math.round(Number(amount || t.owed / 100) * 100);
  const mine = me === person.user_id;
  const counted = person.cents > 0;
  const saw = sawIt(person, t.days);
  const given = Object.entries(t.sum).filter(([, c]) => c > 0);
  const views = VIEWS.filter((v) => counted || !v.counted);
  const shown = views.some((v) => v.id === view) ? view : 'calendar';
  // Opening your own page is seeing it: the record says so once a day, and grace and mercy can follow.
  const { owed, missed } = t;
  useEffect(() => {
    if (mine && counted && owed > 0) sayIt({ kind: 'seen' });
  }, [mine, counted, owed, missed]);
  const amounts = (person.settled || []).filter((e) => !e.day);
  return (
    <section className="border-t border-[#E8E4DC] pt-3 mt-3" data-testid="lesson-days-person">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-base font-semibold text-[#1A1815]">{mine ? (counted ? 'Your balance' : 'Your record') : person.name}</h3>
        {counted && (
          <p className={`text-2xl font-semibold ${t.owed ? 'text-[#B85838]' : 'text-[#5A6E3D]'}`} data-testid="lesson-days-owed">
            {dollars(t.owed)}
          </p>
        )}
      </div>
      <p className="text-[0.8125rem] text-[#1A1815]">
        {!counted
          ? ''
          : t.owed
            ? `Owed now. ${dollars(t.week)} from this week, ${dollars(t.month)} from this month.`
            : t.missed
              ? 'Nothing is owed now.'
              : 'Perfect. Not a day missed.'}
        {t.ahead ? ` ${dollars(t.ahead)} ahead.` : ''}
        {t.days.at(-1)?.state === 'open' ? ' Today still counts if a lesson is done before midnight.' : ' Today’s lesson is done.'}
        {t.row > 1 ? ` ${t.row} days in a row now.` : ''}
        {` Longest run: ${people(bestRun(t.days), 'day')}.`}
      </p>
      <p className="text-[0.8125rem] text-[#5A5751]" data-testid="lesson-days-history">
        Since the first lesson, {sayDay(person.starts, { month: 'long', day: 'numeric', year: 'numeric' })}: {t.done} {t.done === 1 ? 'day' : 'days'} with a
        lesson and {t.missed} without{counted ? `, which comes to ${dollars(t.cost)}` : ''}.
        {given.length ? ` ${given.map(([k, c]) => `${KINDS[k]}: ${dollars(c)}`).join('. ')}.` : ''}
      </p>
      {counted && <Owning person={person} t={t} mine={mine} canChange={canChange} act={act} busy={busy} saw={saw} />}
      <Chips label="Ways to look at it" list={views} on={shown} onPick={setView} />
      {shown === 'calendar' && (
        <>
          <Days days={t.days} cents={person.cents} pick={pick} onPick={setPick} />
          {pick && <OneDay d={t.days.find((d) => d.day === pick)} person={person} canChange={canChange && counted} act={act} busy={busy} saw={saw} />}
        </>
      )}
      {(shown === 'week' || shown === 'month') && <Periods days={t.days} cents={person.cents} by={shown} />}
      {shown === 'days' && <EveryDay days={t.days} cents={person.cents} />}
      {shown === 'money' && <Money t={t} person={person} />}
      {shown === 'lessons' && <Lessons person={person} mine={mine} />}
      {counted && canChange && t.owed > 0 && (
        <div className="mt-3">
          <label className={`${SMALL} flex flex-col w-32`}>
            Some or all of it
            <input
              type="number"
              inputMode="decimal"
              min="0.01"
              step="0.01"
              value={amount}
              placeholder={String(t.owed / 100)}
              onChange={(e) => setAmount(e.target.value)}
              className={`min-h-[44px] border border-[#E8E4DC] bg-white px-2 text-base text-[#1A1815] ${FOCUS}`}
            />
          </label>
          <Marks
            busy={busy || !(cents > 0)}
            wait={!saw}
            onMark={(kind) =>
              act(
                () => settle({ user: person.user_id, kind, cents }),
                () => setAmount('')
              )
            }
          />
        </div>
      )}
      {amounts.map((p) => (
        <p key={p.id} className={`${SMALL} mt-1`}>
          {KINDS[p.kind]}: {dollars(p.cents)},{' '}
          {new Date(p.at).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric', timeZone: 'America/Chicago' })}
          {canChange && (
            <button
              type="button"
              disabled={busy}
              onClick={() => act(() => settle({ undo: p.id }))}
              className={`ml-2 min-h-[44px] underline text-[#1A1815] ${FOCUS}`}
            >
              That was a mistake
            </button>
          )}
        </p>
      ))}
    </section>
  );
}

function SetUp({ got, act, busy }) {
  const on = new Map(got.people.map((p) => [p.user_id, p]));
  const [pick, setPick] = useState(
    () => new Set(got.people.length ? got.people.map((p) => p.user_id) : (got.family || []).filter((m) => m.child).map((m) => m.user_id))
  );
  const [starts, setStarts] = useState(''); // empty: from each one's first lesson
  const [amount, setAmount] = useState(String((got.people[0]?.cents ?? 500) / 100));
  const save = async () => {
    for (const m of got.family || []) {
      if (!pick.has(m.user_id) && !on.has(m.user_id)) continue;
      const r = await setLessonDays({
        user: m.user_id,
        on: pick.has(m.user_id),
        starts: on.get(m.user_id)?.starts || starts || m.first || got.today,
        cents: Math.round(Number(amount) * 100),
      });
      if (r.error) return r;
    }
    return {};
  };
  return (
    <form
      className="mt-3 border-t border-[#E8E4DC] pt-3"
      data-testid="lesson-days-set"
      onSubmit={(e) => {
        e.preventDefault();
        act(save);
      }}
    >
      <fieldset>
        <legend className="text-[0.8125rem] text-[#1A1815]">Who is charged for a day without a lesson? Dark means yes.</legend>
        <div className="flex flex-wrap gap-2 mt-1">
          {(got.family || [])
            .filter((m) => on.has(m.user_id) || !(got.family || []).some((x) => x !== m && !m.first && x.first && x.name === m.name))
            .map((m) => (
              <button
                key={m.user_id}
                type="button"
                aria-pressed={pick.has(m.user_id)}
                onClick={() => setPick((s) => (s.has(m.user_id) ? new Set([...s].filter((x) => x !== m.user_id)) : new Set([...s, m.user_id])))}
                className={`${BTN} ${pick.has(m.user_id) ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'bg-white text-[#1A1815] border-[#E8E4DC]'}`}
              >
                {m.name}
              </button>
            ))}
        </div>
      </fieldset>
      <div className="flex flex-wrap items-end gap-2 mt-2">
        <label className={`${SMALL} flex flex-col`}>
          Count from (empty: their first lesson)
          <input
            type="date"
            value={starts}
            max={got.today}
            onChange={(e) => setStarts(e.target.value)}
            className={`min-h-[44px] border border-[#E8E4DC] bg-white px-2 text-base text-[#1A1815] ${FOCUS}`}
          />
        </label>
        <label className={`${SMALL} flex flex-col`}>
          Dollars a day
          <input
            type="number"
            inputMode="decimal"
            min="0"
            step="0.01"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            className={`min-h-[44px] w-24 border border-[#E8E4DC] bg-white px-2 text-base text-[#1A1815] ${FOCUS}`}
          />
        </label>
        <button type="submit" disabled={busy || (!pick.size && !on.size)} className={`${BTN} border-[#1A1815] bg-[#1A1815] text-white disabled:opacity-50`}>
          {got.people.length ? 'Save' : 'Start counting'}
        </button>
      </div>
    </form>
  );
}

/** Everybody in the house in one table. A name opens that person. */
function SideBySide({ everyone, today, me, onPick }) {
  return (
    <Table
      label="Everybody in the house"
      testid="lesson-days-everyone"
      heads={['Name', 'Owed now', 'Lesson', 'No lesson', 'Missed', 'Forgiven', 'Paid', 'Longest run']}
      rows={everyone.map((p) => {
        const t = p.starts ? tally(p, today) : null;
        const name = (
          <button key={p.user_id} type="button" className={`underline min-h-[44px] text-left ${FOCUS}`} onClick={() => onPick(p.user_id)}>
            {p.name}
            {p.user_id === me ? ' (you)' : ''}
          </button>
        );
        if (!t) return [name, '', 0, '', '', '', '', ''];
        const money = p.cents > 0;
        return [
          name,
          money ? dollars(t.owed) : 'Not charged',
          t.done,
          t.missed,
          ...(money ? [dollars(t.cost), off(t.sum.grace + t.sum.mercy + t.sum['grace and mercy']), off(t.sum.paid)] : ['', '', '']),
          bestRun(t.days),
        ];
      })}
    />
  );
}

const VIEW_KEY = 'poe-lesson-days-view';
const WHO_KEY = 'poe-lesson-days-who'; // also the name of the word said to a record already open
const kept = (k) => {
  try {
    return window.localStorage.getItem(k);
  } catch {
    return null;
  }
};
const keep = (k, v) => {
  try {
    window.localStorage.setItem(k, v);
  } catch {
    /* for this visit only */
  }
};
/** A name tapped on the home is the one the record opens on, once. */
function takeWho() {
  try {
    const v = window.sessionStorage.getItem(WHO_KEY) || '';
    window.sessionStorage.removeItem(WHO_KEY);
    return v;
  } catch {
    return '';
  }
}
function openWho(id, go) {
  try {
    window.sessionStorage.setItem(WHO_KEY, id);
  } catch {
    /* it opens on everybody */
  }
  go();
  window.dispatchEvent(new CustomEvent(WHO_KEY, { detail: id }));
}

export default function LessonDays({ demo = false, brief = false, tab = false, load = loadLessonDays, onOpen = null }) {
  const [got, setGot] = useState(null);
  const [trouble, setTrouble] = useState('');
  const [busy, setBusy] = useState(false);
  const [who, setWho] = useState(() => (brief ? '' : takeWho()));
  const [view, setView] = useState(() => kept(VIEW_KEY) || 'calendar');
  const top = useRef(null);
  const asked = useRef(Boolean(who));
  const read = useCallback(async () => {
    const r = await load();
    if (r.error) setTrouble('This could not be read just now.');
    else {
      setTrouble('');
      setGot(r.data || null);
    }
  }, [load]);
  useEffect(() => {
    if (demo) return undefined;
    read();
    const again = () => document.visibilityState === 'visible' && read();
    document.addEventListener('visibilitychange', again);
    return () => document.removeEventListener('visibilitychange', again);
  }, [demo, read]);
  const act = async (what, then) => {
    setBusy(true);
    const r = await what();
    setBusy(false);
    if (r?.error) setTrouble(`It was not saved: ${r.error}`);
    else {
      if (then) then();
      await read();
    }
  };
  const ready = Boolean(got);
  useEffect(() => {
    if (!ready || !asked.current || !top.current) return;
    asked.current = false;
    top.current.scrollIntoView?.({ block: 'start' });
  }, [ready]);
  useEffect(() => {
    if (brief) return undefined;
    const hear = (e) => {
      takeWho();
      setWho(e.detail);
      top.current?.scrollIntoView?.({ block: 'start' });
    };
    window.addEventListener(WHO_KEY, hear);
    return () => window.removeEventListener(WHO_KEY, hear);
  }, [brief]);
  const others = got?.others || [];
  // Only a family sees this, and a family that has not begun shows it only to whoever can begin it.
  if (demo || !got || (!got.people.length && !got.can_change && !others.length))
    return tab ? <p className="text-[0.875rem] text-[#1A1815] my-3">{trouble || 'Nobody in this home has a lesson a day counted yet.'}</p> : null;
  if (brief)
    return got.people.length ? (
      <p className="text-[0.875rem] text-[#1A1815] my-2" data-testid="lesson-days-brief">
        A lesson every day:{' '}
        {got.people.map((p, i) => {
          const t = tally(p, got.today);
          const name = p.user_id === got.me ? 'your balance is' : p.name;
          return (
            <span key={p.user_id}>
              {i ? ', ' : ''}
              {onOpen ? (
                <button type="button" className={`underline min-h-[44px] ${FOCUS}`} onClick={() => openWho(p.user_id, onOpen)}>
                  {name}
                </button>
              ) : (
                name
              )}{' '}
              <strong className={t.owed ? 'text-[#B85838]' : 'text-[#5A6E3D]'}>{t.owed ? dollars(t.owed) : t.missed ? '$0 now' : '$0, perfect'}</strong>
              {t.missed
                ? ` (${people(t.missed, 'day')} missed${t.cost - t.sum.paid - t.owed > 0 ? `, ${dollars(t.cost - t.sum.paid - t.owed)} forgiven` : ''})`
                : ''}
            </span>
          );
        })}
        . <span className="text-[#5A5751]">{onOpen ? 'Tap a name for every day.' : 'Every day is in Learn, under Record.'}</span>
      </p>
    ) : null;
  const everyone = [...got.people, ...others];
  const pickedOne =
    everyone.find((p) => p.user_id === who) ||
    (who === 'all'
      ? null
      : everyone.length === 1 || !got.can_change
        ? everyone.find((p) => p.user_id === got.me) || (everyone.length === 1 ? everyone[0] : null)
        : null);
  const chips = [
    ...(everyone.length > 1 ? [{ id: 'all', label: 'Everyone' }] : []),
    ...everyone.map((p) => ({ id: p.user_id, label: p.user_id === got.me ? `${p.name} (you)` : p.name })),
  ];
  const look = (v) => {
    keep(VIEW_KEY, v);
    setView(v);
  };
  const owed = got.people.reduce((n, p) => n + tally(p, got.today).owed, 0);
  return (
    <section className="bg-white border border-[#1A1815] p-4 sm:p-5 my-4" aria-labelledby="lesson-days-h" data-testid="lesson-days" ref={top}>
      <h2 id="lesson-days-h" className="text-lg font-semibold text-[#1A1815]">
        A lesson every day
      </h2>
      <p className="text-[0.8125rem] text-[#5A5751]">
        {got.people.length
          ? `A day without a lesson is ${dollars(got.people[0].cents)}. Owed now, all together: ${dollars(owed)}.`
          : 'Choose who does a lesson every day. Each day without one is added up here, where the whole family sees it.'}
      </p>
      {trouble && (
        <p className="text-[0.8125rem] text-[#B85838]" role="alert">
          {trouble}
        </p>
      )}
      {chips.length > 1 && <Chips label="Whose record" list={chips} on={pickedOne ? pickedOne.user_id : 'all'} onPick={setWho} />}
      {!pickedOne && everyone.length > 0 && <SideBySide everyone={everyone} today={got.today} me={got.me} onPick={setWho} />}
      {pickedOne &&
        (pickedOne.starts ? (
          <Child
            key={pickedOne.user_id}
            person={pickedOne}
            today={got.today}
            me={got.me}
            canChange={got.can_change}
            act={act}
            busy={busy}
            view={view}
            setView={look}
          />
        ) : (
          <p className="text-[0.875rem] text-[#1A1815] mt-3">{pickedOne.name} has no lesson on the record yet.</p>
        ))}
      {got.can_change && (
        <details className="mt-4 border-t border-[#E8E4DC]" open={!got.people.length}>
          <summary className={`min-h-[44px] flex items-center cursor-pointer text-[0.8125rem] underline text-[#1A1815] ${FOCUS}`}>
            Change who is charged, and how much
          </summary>
          <SetUp key={got.people.map((p) => `${p.user_id}${p.starts}${p.cents}`).join()} got={got} act={act} busy={busy} />
        </details>
      )}
    </section>
  );
}
