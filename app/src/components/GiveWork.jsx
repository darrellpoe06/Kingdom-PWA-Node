// Give a job to as many people as you want, with a word and a day if you have them, in one move (DR-2656). Darrell, 2027-01-01: "Why I got to do
// a separate note and a separate assignment?" and "don't make it mandatory to put a note. Just make it available."
import React, { useState } from 'react';
import { dayWords, namesOf, needsMoreTime } from '../lib/work-given.js';

const FOCUS = 'focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-1 focus-visible:outline-[#B85838]';
const SMALL = 'text-[0.75rem] text-[#5A5751]';
const BTN = `text-[0.8125rem] border px-3 min-h-[44px] disabled:opacity-50 ${FOCUS}`;
const LINE = `${BTN} border-[#B85838] text-[#B85838] bg-white`;
const FULL = `${BTN} border-[#1A1815] bg-[#1A1815] text-white`;
const FIELD = `border border-[#E8E4DC] bg-white px-2 text-base text-[#1A1815] ${FOCUS}`;
const keyOf = (p) => p.id || p.key || p.name;

/** Who, a word, and a day. Every one of them is optional; the caller decides what they are for. */
export function WhoWordDay({ id, people, value, onChange, hint = '' }) {
  const set = (more) => onChange({ ...value, ...more });
  const on = new Set(value.people);
  return (
    <div className="space-y-2">
      {people.length > 0 ? (
        <div role="group" aria-label="Who it is for" className="flex flex-wrap gap-2">
          {people.map((p) => (
            <button
              key={keyOf(p)}
              type="button"
              aria-pressed={on.has(keyOf(p))}
              data-testid="give-person"
              onClick={() => set({ people: on.has(keyOf(p)) ? value.people.filter((k) => k !== keyOf(p)) : [...value.people, keyOf(p)] })}
              className={`${BTN} ${on.has(keyOf(p)) ? 'bg-[#1A1815] text-white border-[#1A1815]' : 'bg-white text-[#1A1815] border-[#E8E4DC]'}`}
            >
              {on.has(keyOf(p)) ? '✓ ' : ''}
              {p.name}
            </button>
          ))}
        </div>
      ) : (
        hint && <p className={SMALL}>{hint}</p>
      )}
      <div className="flex flex-wrap gap-2">
        <input
          value={value.other}
          onChange={(e) => set({ other: e.target.value })}
          placeholder="Somebody else: their name"
          aria-label="Assign to which worker"
          className={`${FIELD} min-h-[44px] grow basis-40`}
        />
        {value.other.trim() && (
          <input
            type="tel"
            value={value.cell}
            onChange={(e) => set({ cell: e.target.value })}
            placeholder="Their cell, if you have it"
            aria-label="Their cell"
            className={`${FIELD} min-h-[44px] grow basis-40`}
          />
        )}
      </div>
      <label className={`${SMALL} block`} htmlFor={`${id}-word`}>
        Something to tell them, if you want
      </label>
      <textarea id={`${id}-word`} rows={2} value={value.word} onChange={(e) => set({ word: e.target.value })} className={`${FIELD} w-full py-2`} />
      <label className={`${SMALL} flex flex-wrap items-center gap-2`}>
        We would like it done by
        <input type="date" value={value.by} onChange={(e) => set({ by: e.target.value })} className={`${FIELD} min-h-[44px]`} />
      </label>
    </div>
  );
}
export const NOTHING = Object.freeze({ people: [], word: '', by: '', other: '', cell: '' });
/** Everybody tapped, and anybody typed in. */
export const chosen = (people, value) => [
  ...people.filter((p) => value.people.includes(keyOf(p))),
  ...(value.other.trim() ? [{ name: value.other.trim(), phone: value.cell.trim() }] : []),
];

function OnIt({ r, busy, onOff, onAgree }) {
  const more = needsMoreTime(r);
  return (
    <li className="flex flex-wrap items-center gap-x-3 gap-y-1 border-t border-[#E8E4DC] py-1.5" data-testid="on-the-job">
      <span className="min-w-0 grow basis-56 text-[0.8125rem] text-[#1A1815]">
        <strong>{r.name}</strong>
        <span className={`block text-[0.75rem] ${more ? 'text-[#B85838] font-semibold' : 'text-[#5A5751]'}`}>
          {r.done_at
            ? 'Says their part is done'
            : more
              ? `Needs more time: ${dayWords(r.expected_on)}. You asked for ${dayWords(r.wanted_by)}`
              : r.expected_on
                ? `Expects to be done ${dayWords(r.expected_on)}`
                : r.wanted_by
                  ? `Asked for ${dayWords(r.wanted_by)}. No answer yet`
                  : r.id
                    ? 'Has not given a day yet'
                    : ''}
          {r.id && !r.user_id ? '. No sign-in here yet: text them' : ''}
        </span>
        {r.said && <span className="block text-[0.75rem] text-[#1A1815] whitespace-pre-line">“{r.said}”</span>}
      </span>
      {more && !r.done_at && onAgree && (
        <button type="button" disabled={busy} onClick={() => onAgree(r)} className={FULL} data-testid="agree-day">
          {dayWords(r.expected_on)} is good
        </button>
      )}
      {onOff && (
        <button type="button" disabled={busy} onClick={() => onOff(r)} className={LINE} aria-label={`Take ${r.name} off this job`}>
          Take off
        </button>
      )}
    </li>
  );
}

/** `on` is who is on it now; `people` is everybody it could go to. */
export default function GiveWork({ id, on = [], people = [], busy = false, open = true, onGive, onNote = null, onOff = null, onAgree = null }) {
  const [v, setV] = useState(NOTHING);
  const have = new Set(on.map((r) => r.name.toLowerCase()));
  const others = people.filter((p) => p?.name && !have.has(p.name.toLowerCase()));
  const picked = chosen(others, v);
  const say = Boolean(v.word.trim());
  const send = (to) => {
    onGive({ people: to, word: v.word, by: v.by });
    setV(NOTHING);
  };
  return (
    <div className="border border-[#E8E4DC] rounded-md p-2 space-y-2" data-testid="give-work">
      {on.length > 0 && (
        <div>
          <p className="text-[0.8125rem] font-semibold text-[#1A1815]">On this job</p>
          <ul>
            {on.map((r) => (
              <OnIt key={r.id || r.name} r={r} busy={busy} onOff={open ? onOff : null} onAgree={onAgree} />
            ))}
          </ul>
        </div>
      )}
      {open && (
        <>
          <p className="text-[0.8125rem] font-semibold text-[#1A1815]">
            {on.length ? 'Add somebody, or tell them something' : 'Who is it for? Choose as many as you want'}
          </p>
          <WhoWordDay
            id={id}
            people={others}
            value={v}
            onChange={setV}
            hint={on.length ? '' : 'No workers are on record yet. Add them under Real Estate, 1099 Workers.'}
          />
        </>
      )}
      {!open && onNote && (
        <>
          <label className={`${SMALL} block`} htmlFor={`${id}-word`}>
            Add a note
          </label>
          <textarea id={`${id}-word`} rows={2} value={v.word} onChange={(e) => setV({ ...v, word: e.target.value })} className={`${FIELD} w-full py-2`} />
        </>
      )}
      <div className="flex flex-wrap gap-2">
        {open && picked.length > 0 && (
          <button type="button" disabled={busy} onClick={() => send(picked)} className={FULL} data-testid="work-order-assign">
            Give it to {namesOf(picked.map((p) => p.name))}
          </button>
        )}
        {open && picked.length === 0 && on.length > 0 && (say || v.by) && (
          <button type="button" disabled={busy} onClick={() => send(on)} className={FULL} data-testid="work-order-tell">
            Tell {namesOf(on.map((r) => r.name))}
          </button>
        )}
        {onNote && say && picked.length === 0 && (
          <button
            type="button"
            disabled={busy}
            onClick={() => {
              onNote(v.word.trim());
              setV(NOTHING);
            }}
            className={LINE}
            data-testid="work-order-note-only"
          >
            Just keep it as a note
          </button>
        )}
      </div>
    </div>
  );
}
