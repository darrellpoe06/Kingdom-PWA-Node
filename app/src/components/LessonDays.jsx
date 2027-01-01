// A day without a lesson costs $5, added up where the whole family sees it (DR-2655). Darrell, 2027-01-01: "Keep track and quantify the
// totals and keep them somewhere where we can all see them." Every day is on the screen. Only an owner or admin changes anything.
import React, { useCallback, useEffect, useState } from 'react';
import { KINDS, byMonth, dollars, loadLessonDays, sayDay, setLessonDays, settle, tally } from '../lib/lesson-days.js';

const FOCUS = 'focus:outline focus:outline-2 focus:outline-[#B85838]';
const SMALL = 'text-[0.75rem] text-[#5A5751]';
const BTN = `min-h-[44px] px-3 border text-[0.8125rem] ${FOCUS}`;
const LOOK = {
  done: { box: 'bg-[#5A6E3D] text-white border-[#5A6E3D]', word: 'Did a lesson' },
  missed: { box: 'bg-white text-[#B85838] border-[#B85838] font-semibold', word: 'No lesson' },
  settled: { box: 'bg-[#FAF8F4] text-[#1A1815] border-[#B8860B]', word: 'No lesson' },
  open: { box: 'bg-white text-[#5A5751] border-[#5A5751] border-dashed', word: 'Today, not over yet' },
};
const wordsFor = (d, cents) =>
  `${sayDay(d.day)}: ${LOOK[d.state].word.toLowerCase()}${d.state === 'missed' ? `, ${dollars(cents)}` : d.kind ? `. ${KINDS[d.kind]}` : ''}`;

function Days({ days, cents, pick, onPick }) {
  return (
    <>
      {byMonth(days).map((m) => (
        <div key={m.key} className="mt-2">
          <p className={SMALL}>{m.label}</p>
          <ul className="grid grid-cols-7 gap-1 mt-1 max-w-sm">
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
                  className={`w-full border text-center text-[0.75rem] min-h-[44px] ${LOOK[d.state].box} ${pick === d.day ? 'ring-2 ring-[#1A1815]' : ''} ${FOCUS}`}
                >
                  {Number(d.day.slice(8))}
                </button>
              </li>
            ))}
          </ul>
        </div>
      ))}
      <p className={`${SMALL} mt-2 flex flex-wrap gap-x-4 gap-y-1`}>
        {Object.entries({ done: 'Did a lesson', missed: 'No lesson, owed', settled: 'No lesson: paid, grace or mercy' }).map(([k, w]) => (
          <span key={k} className="inline-flex items-center gap-1">
            <span aria-hidden="true" className={`inline-block w-3 h-3 border ${LOOK[k].box}`} />
            {w}
          </span>
        ))}
      </p>
    </>
  );
}

function Marks({ busy, onMark }) {
  return (
    <div className="flex flex-wrap gap-2 mt-2">
      {Object.entries(KINDS).map(([kind, word]) => (
        <button
          key={kind}
          type="button"
          disabled={busy}
          onClick={() => onMark(kind)}
          className={`${BTN} border-[#1A1815] bg-white text-[#1A1815] disabled:opacity-50`}
        >
          {word}
        </button>
      ))}
    </div>
  );
}

function OneDay({ d, person, canChange, act, busy }) {
  return (
    <div className="border border-[#1A1815] p-2 mt-2 text-[0.8125rem] text-[#1A1815]" data-testid="lesson-one-day">
      <p>
        {wordsFor(d, person.cents)}. Owed at the end of that day: <strong>{dollars(Math.max(0, d.total))}</strong>.
      </p>
      {canChange && d.state === 'missed' && <Marks busy={busy} onMark={(kind) => act(() => settle({ user: person.user_id, kind, day: d.day }))} />}
      {canChange && d.entry && (
        <button type="button" disabled={busy} onClick={() => act(() => settle({ undo: d.entry.id }))} className={`${BTN} border-[#1A1815] bg-white mt-2`}>
          Take that back: {dollars(person.cents)} is owed for this day
        </button>
      )}
    </div>
  );
}

function Child({ person, today, me, canChange, act, busy }) {
  const t = tally(person, today);
  const [amount, setAmount] = useState('');
  const [pick, setPick] = useState(null);
  const cents = Math.round(Number(amount || t.owed / 100) * 100);
  const mine = me === person.user_id;
  const given = Object.entries(t.sum).filter(([, c]) => c > 0);
  const amounts = (person.settled || []).filter((e) => !e.day);
  return (
    <section className="border-t border-[#E8E4DC] pt-3 mt-3" data-testid="lesson-days-person">
      <div className="flex items-baseline justify-between gap-3">
        <h3 className="text-base font-semibold text-[#1A1815]">{mine ? 'Your balance' : person.name}</h3>
        <p className={`text-2xl font-semibold ${t.owed ? 'text-[#B85838]' : 'text-[#5A6E3D]'}`} data-testid="lesson-days-owed">
          {dollars(t.owed)}
        </p>
      </div>
      <p className="text-[0.8125rem] text-[#1A1815]">
        {t.owed ? `${dollars(t.week)} from this week, ${dollars(t.month)} from this month.` : 'Perfect. Nothing is owed.'}
        {t.ahead ? ` ${dollars(t.ahead)} ahead.` : ''}
        {t.days.at(-1)?.state === 'open' ? ' Today still counts if a lesson is done before midnight.' : ' Today’s lesson is done.'}
        {t.row > 1 ? ` ${t.row} days in a row.` : ''}
      </p>
      <p className="text-[0.8125rem] text-[#5A5751]" data-testid="lesson-days-history">
        Since the first lesson, {sayDay(person.starts, { month: 'long', day: 'numeric', year: 'numeric' })}: {t.done} {t.done === 1 ? 'day' : 'days'} with a
        lesson and {t.missed} without, which comes to {dollars(t.cost)}.
        {given.length ? ` ${given.map(([k, c]) => `${KINDS[k]}: ${dollars(c)}`).join('. ')}.` : ''}
      </p>
      <Days days={t.days} cents={person.cents} pick={pick} onPick={setPick} />
      {pick && <OneDay d={t.days.find((d) => d.day === pick)} person={person} canChange={canChange} act={act} busy={busy} />}
      <details className="mt-2">
        <summary className={`min-h-[44px] flex items-center cursor-pointer text-[0.8125rem] underline text-[#1A1815] ${FOCUS}`}>
          The total at the end of every day
        </summary>
        <ol className="text-[0.8125rem] text-[#1A1815]" data-testid="lesson-days-ledger">
          {[...t.days].reverse().map((d) => (
            <li key={d.day} className="flex justify-between gap-3 border-t border-[#E8E4DC] py-1.5">
              <span>{wordsFor(d, person.cents)}</span>
              <span className="whitespace-nowrap">{dollars(Math.max(0, d.total))}</span>
            </li>
          ))}
        </ol>
      </details>
      {canChange && t.owed > 0 && (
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
  const [starts, setStarts] = useState(got.today);
  const [amount, setAmount] = useState(String((got.people[0]?.cents ?? 500) / 100));
  const save = async () => {
    for (const m of got.family || []) {
      if (!pick.has(m.user_id) && !on.has(m.user_id)) continue;
      const r = await setLessonDays({
        user: m.user_id,
        on: pick.has(m.user_id),
        starts: on.get(m.user_id)?.starts || starts,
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
        <legend className="text-[0.8125rem] text-[#1A1815]">Who does a lesson every day?</legend>
        <div className="flex flex-wrap gap-2 mt-1">
          {(got.family || []).map((m) => (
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
          {got.people.length ? 'Anybody added counts from' : 'Counting from'}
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
        <button
          type="submit"
          disabled={busy || !starts || (!pick.size && !on.size)}
          className={`${BTN} border-[#1A1815] bg-[#1A1815] text-white disabled:opacity-50`}
        >
          {got.people.length ? 'Save' : 'Start counting'}
        </button>
      </div>
    </form>
  );
}

export default function LessonDays({ demo = false, brief = false, tab = false, load = loadLessonDays }) {
  const [got, setGot] = useState(null);
  const [trouble, setTrouble] = useState('');
  const [busy, setBusy] = useState(false);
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
  // Only a family sees this, and a family that has not begun shows it only to whoever can begin it.
  if (demo || !got || (!got.people.length && !got.can_change))
    return tab ? <p className="text-[0.875rem] text-[#1A1815] my-3">{trouble || 'Nobody in this home has a lesson a day counted yet.'}</p> : null;
  if (brief)
    return got.people.length ? (
      <p className="text-[0.875rem] text-[#1A1815] my-2" data-testid="lesson-days-brief">
        A lesson every day:{' '}
        {got.people.map((p, i) => {
          const t = tally(p, got.today);
          return (
            <span key={p.user_id}>
              {i ? ', ' : ''}
              {p.user_id === got.me ? 'your balance is' : p.name}{' '}
              <strong className={t.owed ? 'text-[#B85838]' : 'text-[#5A6E3D]'}>{t.owed ? dollars(t.owed) : '$0, perfect'}</strong>
            </span>
          );
        })}
        . <span className="text-[#5A5751]">Every day is on the PoeTech home, under Lessons.</span>
      </p>
    ) : null;
  const owed = got.people.reduce((n, p) => n + tally(p, got.today).owed, 0);
  return (
    <section className="bg-white border border-[#1A1815] p-4 sm:p-5 my-4" aria-labelledby="lesson-days-h" data-testid="lesson-days">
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
      {got.people.map((p) => (
        <Child key={p.user_id} person={p} today={got.today} me={got.me} canChange={got.can_change} act={act} busy={busy} />
      ))}
      {got.can_change && <SetUp key={got.people.map((p) => `${p.user_id}${p.starts}${p.cents}`).join()} got={got} act={act} busy={busy} />}
    </section>
  );
}
