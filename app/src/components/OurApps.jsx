// Our apps: who, when, which one, and what they opened there (DR-2489, 0432).
//
// Darrell, 2026-12-28: "We have five apps... we should know who, when, and where, what... so that way we can support everything."
// Every line is a recorded visit. What somebody opened in the therapy app is never kept from the database to here: only that they came.
import React, { useCallback, useEffect, useState } from 'react';
import { restRpc, readSnapshotToken } from '../lib/access-metrics-sync.js';
import { DOORS, currentDoor } from '../lib/app-doors.js';
import SectionTabs from './SectionTabs.jsx';
import AppPattern from './AppPattern.jsx';
import { usedLabel } from '../lib/used-words.js';
import { dayLabel } from '../lib/person-onboarding.js';
import { formatPhone, isPhoneDoorEmail, phoneDoorDigits } from '../lib/member-contact.js';

const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const BTN = 'text-sm px-3 min-h-[44px] border border-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';
const SPANS = [
  [7, '7 days'],
  [30, '30 days'],
  [365, 'A year'],
];
const plural = (n, one, many = `${one}s`) => `${n} ${n === 1 ? one : many}`;
const when = (at) => new Date(at).toLocaleString('en-US', { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' });
const called = (p) => p.name || (isPhoneDoorEmail(p.at) ? formatPhone(phoneDoorDigits(p.at)) : p.at) || 'No name yet';

/** Pure: every app we have, each with its people: the ones who came in this span, then before it, then not yet. */
export function byApp(data) {
  const people = Array.isArray(data?.people) ? data.people : [];
  return DOORS.map((d) => {
    const here = people.filter((p) => p.door === d.key);
    return { ...d, came: here.filter((p) => p.last && p.days > 0), before: here.filter((p) => p.last && !p.days), notYet: here.filter((p) => !p.last) };
  });
}

/** Pure: how much they opened. A visit whose screens were never counted says so; it is not a zero (DR-2534). */
export const openedLine = (p) => (p.opens > 0 ? `${plural(p.opens, 'screen')} opened` : 'which screens was not counted');

/** Pure: the first day on record. The day counting began is not the day a person began. */
export const firstLine = (p, since) => (since && dayLabel(p.first) === dayLabel(since) ? `here before we began counting on ${dayLabel(since)}` : `first ${dayLabel(p.first)}`);

/** The tab this page opens on: the app it is read in. */
const hereNow = () => {
  try {
    return currentDoor(window.location.pathname, window.location.search).key;
  } catch {
    return DOORS[0].key;
  }
};

function Person({ p, label, since }) {
  return (
    <li className="border-t border-[#E8E4DC] py-2 text-sm text-[#1A1815]">
      <p>
        <b>{called(p)}</b>
        {p.role ? `, ${p.role}` : ''}
      </p>
      <p className={SMALL}>
        Last {when(p.last)} · {plural(p.days, 'day')} · {openedLine(p)} · {firstLine(p, since)}
      </p>
      {p.screens.length > 0 && <p className={SMALL}>Opened: {p.screens.map((s) => `${label(s.name)} (${s.n})`).join(', ')}</p>}
    </li>
  );
}

function OneApp({ a, label, since, ask, days }) {
  return (
    <section className="border border-[#E8E4DC] bg-white p-3 mb-3" data-testid={`app-${a.key}`}>
      <h4 className="flex items-center gap-2 text-base font-semibold text-[#1A1815]">
        <img src={a.icon} alt="" width="28" height="28" /> {a.label}
      </h4>
      <p className={SMALL}>{a.came.length ? `${plural(a.came.length, 'person', 'people')} came in` : 'Nobody came in'} during this time.</p>
      {a.came.length > 0 && <AppPattern door={a.key} days={days} ask={ask} token={readSnapshotToken()} />}
      {a.came.length > 0 && <h5 className="text-sm font-semibold text-[#1A1815] mt-3">Each person</h5>}
      <ul>
        {a.came.map((p) => (
          <Person key={p.user_id} p={p} label={label} since={since} />
        ))}
      </ul>
      {a.key === 'tlc' && a.came.length > 0 && <p className={SMALL}>What someone opens in the therapy app is private, so it is not shown.</p>}
      {a.before.length > 0 && <p className={`${SMALL} mt-1`}>Came before that: {a.before.map((p) => `${called(p)} (${dayLabel(p.last)})`).join(', ')}.</p>}
      {a.notYet.length > 0 && (
        <p className={`${SMALL} mt-1`} data-testid={`not-yet-${a.key}`}>
          Has a place here, no visit since we began recording: {a.notYet.map((p) => `${called(p)}${p.role ? ` (${p.role})` : ''}`).join(', ')}.
        </p>
      )}
    </section>
  );
}

export default function OurApps({ label = usedLabel, ask = restRpc }) {
  const [days, setDays] = useState(30);
  const [got, setGot] = useState(null);
  const load = useCallback(async () => {
    const { data, error } = await ask('admin_app_use', { p_days: days }, readSnapshotToken()).catch((e) => ({ error: e }));
    setGot(
      error
        ? {
            why: /does not exist|could not find|schema cache/i.test(error.message || '')
              ? 'the database is still being updated for this'
              : error.message || 'try again',
          }
        : data || {}
    );
  }, [ask, days]);
  useEffect(() => {
    load();
  }, [load]);
  return (
    <div data-testid="our-apps">
      <div className="flex flex-wrap items-center gap-2 mb-2" role="group" aria-label="How far back">
        {SPANS.map(([n, words]) => (
          <button
            key={n}
            type="button"
            aria-pressed={days === n}
            className={`${BTN} ${days === n ? 'bg-[#1A1815] text-white' : 'bg-white text-[#1A1815]'}`}
            onClick={() => setDays(n)}
          >
            {words}
          </button>
        ))}
      </div>
      {!got ? (
        <p className={SMALL}>Reading&hellip;</p>
      ) : got.why ? (
        <p className="text-sm text-[#8C2F2F]">This could not be read: {got.why}.</p>
      ) : (
        <>
          {/* One app at a time, on the same sliding tabs as every other page: nothing to scroll past (DR-2534). */}
          <SectionTabs
            variant="sub"
            ariaLabel="Our apps, one at a time"
            idBase="our-app"
            defaultId={hereNow()}
            sections={byApp(got).map((a) => ({
              id: a.key,
              label: `${a.label} (${a.came.length})`,
              render: () => <OneApp a={a} label={label} since={got.since} ask={ask} days={days} />,
            }))}
          />
          {got.since && (
            <p className={SMALL}>Which app a visit was in has been recorded since {dayLabel(got.since)}. Earlier visits count, without saying which app.</p>
          )}
        </>
      )}
    </div>
  );
}
