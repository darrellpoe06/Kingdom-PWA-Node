// =============================================================================
// PlacePeople — a home's people, where the home is; and every home's, where the
// applications are (DR-2274). The rules live in place-people.js.
// The family's screen only: an application is read under its own policy (0152),
// and whoever may not read them is shown the tenants alone, never "nobody applied".
// =============================================================================
import React, { useEffect, useMemo, useState } from 'react';
import { peopleLine, peopleOfHome } from './place-people.js';
import PastApplicationDoor from './PastApplicationDoor.jsx';
import { answerSections } from './applications.js';
import { loadApplications } from './applications-cloud.js';
import { APPLICATIONS_CHANGED } from './past-applications.js';
import { homeName, isOwnHome } from './homes.js';
import { isRentedDoor } from '../../lib/door-occupancy.js';

const head = 'text-[0.625rem] uppercase tracking-wider text-[#5A5751] mt-3 mb-1';
// A plain day ("2026-11-01") is that day everywhere; a moment is the reader's own day.
const day = (v) => {
  const s = String(v || '');
  const d = /^\d{4}-\d{2}-\d{2}$/.test(s) ? new Date(`${s}T12:00:00`) : new Date(s);
  return s && !Number.isNaN(d.getTime()) ? d.toLocaleDateString('en-US', { year: 'numeric', month: 'short', day: 'numeric' }) : '';
};

/** Everything a person answered, folded until it is wanted. */
function Said({ app }) {
  const [open, setOpen] = useState(false);
  if (app.closed) return <PastApplicationDoor app={app} />;
  return (
    <>
      <button type="button" aria-expanded={open} onClick={() => setOpen(!open)} className="underline text-[0.8125rem] text-[#2F5D50] min-h-[44px]">
        {open ? 'Close the application' : 'Read the application'}
      </button>
      {open && (
        <div className="border-l-2 border-[#E8E4DC] pl-3 mb-2">
          {answerSections(app).map((s) => (
            <dl key={s.id} className="text-[0.8125rem] leading-relaxed mb-2">
              {s.rows.map((r) => (
                <div key={r.key} className="flex flex-wrap gap-x-2">
                  <dt className="text-[#5A5751]">{r.label}:</dt>
                  <dd className="text-[#1A1815] break-words">{r.value}</dd>
                </div>
              ))}
            </dl>
          ))}
        </div>
      )}
    </>
  );
}

const stay = (t) =>
  [t.from ? `from ${day(t.from)}` : 'move-in day not written down', t.to ? `${t.here ? 'lease ends' : 'to'} ${day(t.to)}` : ''].filter(Boolean).join(', ');

export function HomePeople({ rental, rentals = [], tenancies = [], applications = [], canReadApplications = true, record = null }) {
  const p = useMemo(() => peopleOfHome({ rental, rentals, tenancies, applications }), [rental, rentals, tenancies, applications]);
  const person = (t) => (
    <li key={t.id} className="border-t border-[#E8E4DC] py-2">
      <span className="block text-[0.9375rem] text-[#1A1815]">{t.name}</span>
      <span className="block text-[0.8125rem] text-[#5A5751]">
        {stay(t)}
        {t.application ? ` · applied ${day(t.application.created_at)}` : ''}
      </span>
      {t.phone && (
        <a className="underline text-[0.8125rem] text-[#1A1815]" href={`tel:${t.phone}`}>
          {t.phone}
        </a>
      )}
      {t.application && (
        <div>
          <Said app={t.application} />
        </div>
      )}
    </li>
  );
  return (
    <div data-testid="home-people">
      <h4 className={head}>Lives here now</h4>
      {p.now.length ? (
        <ul>{p.now.map(person)}</ul>
      ) : (
        <p className="text-[0.875rem] text-[#1A1815]">{isRentedDoor(rental) ? 'Rented. The tenant is not written down yet.' : 'Nobody. This home is empty.'}</p>
      )}
      {record && (
        <p className="text-[0.8125rem] text-[#5A5751]" data-testid="home-people-record">
          {record}
        </p>
      )}
      {p.before.length > 0 && (
        <>
          <h4 className={head}>Lived here before</h4>
          <ul>{p.before.map(person)}</ul>
        </>
      )}
      {canReadApplications && (
        <>
          <h4 className={head}>Who applied{p.applicants.length ? ` (${p.applicants.length})` : ''}</h4>
          {p.applicants.length === 0 && <p className="text-[0.875rem] text-[#5A5751]">No application for this home is on file.</p>}
          <ul>
            {p.applicants.map(({ app, got, words }) => (
              <li key={app.id} className="border-t border-[#E8E4DC] py-2" data-testid={`applied-${app.id}`}>
                <span className="block text-[0.9375rem] text-[#1A1815]">{app.applicant_name || 'No name given'}</span>
                <span className="block text-[0.8125rem] text-[#5A5751]">
                  Applied {day(app.created_at)} · <span className={got ? 'font-semibold text-[#2F5D50]' : ''}>{words}</span>
                </span>
                {app.decision_reason && <span className="block text-[0.8125rem] text-[#5A5751]">Reason recorded: {app.decision_reason}</span>}
                <Said app={app} />
              </li>
            ))}
          </ul>
        </>
      )}
    </div>
  );
}

/** On a home's own pages: reads the applications itself. */
export default function PlacePeople({ rental, rentals, tenancies, owner = false, record = null, load = loadApplications }) {
  const [got, setGot] = useState({ state: 'loading', rows: [] });
  useEffect(() => {
    let here = true;
    const read = () =>
      load().then(
        (r) => here && setGot(r?.ok ? { state: 'ok', rows: r.applications } : { state: 'failed', rows: [] }),
        () => here && setGot({ state: 'failed', rows: [] })
      );
    read();
    window.addEventListener(APPLICATIONS_CHANGED, read);
    return () => {
      here = false;
      window.removeEventListener(APPLICATIONS_CHANGED, read);
    };
  }, [load]);
  if (!rental?.id || isOwnHome(rental)) return null;
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="place-people">
      <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50]">Who applied and who lived here</h3>
      {got.state === 'failed' && (
        <p role="alert" className="text-[0.8125rem] text-[#8C2F2F] mt-2">
          The applications could not be read just now. That is not the same as there being none.
        </p>
      )}
      <HomePeople
        rental={rental}
        rentals={rentals}
        tenancies={tenancies}
        applications={got.rows}
        record={record}
        canReadApplications={got.state === 'ok' && (owner || got.rows.length > 0)}
      />
    </section>
  );
}

/** On the Applications page: every home, one line each, opened to its people. */
export function EveryHomesPeople({ rentals = [], tenancies = [], applications = [] }) {
  const homes = useMemo(
    () => (rentals || []).filter((r) => r?.id && !isOwnHome(r)).map((r) => ({ r, p: peopleOfHome({ rental: r, rentals, tenancies, applications }) })),
    [rentals, tenancies, applications]
  );
  if (!homes.length) return null;
  return (
    <details className="mt-3" data-testid="every-homes-people">
      <summary className="cursor-pointer min-h-[44px] flex items-center text-sm text-[#1A1815]">By home: who applied, who got it, who lived there</summary>
      {homes.map(({ r, p }) => (
        <details key={r.id} className="border-t border-[#E8E4DC]">
          <summary className="cursor-pointer min-h-[44px] py-2 text-sm text-[#1A1815]">
            {homeName(r)}
            <span className="block text-[0.8125rem] text-[#5A5751]">{peopleLine(p, { rented: isRentedDoor(r) })}</span>
          </summary>
          <HomePeople rental={r} rentals={rentals} tenancies={tenancies} applications={applications} />
        </details>
      ))}
    </details>
  );
}
