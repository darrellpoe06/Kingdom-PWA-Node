// Approved people waiting on a home, one list for each home (DR-2566). The rules live in waiting-list.js.
import React, { useState } from 'react';
import { THE_RULE, dayWords, homesToOffer, moneyDay, planDay, planOffer, today, waitingLists, waitingText } from './waiting-list.js';
import { statusUrl } from './application-status.js';
import { doorLabel } from './showcase.js';
import { smsHref } from '../../lib/dispatch.js';

const btn = 'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const ghost = `${btn} inline-flex items-center bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]`;
const primary = `${btn} inline-flex items-center bg-[#2F5D50] text-white border-[#2F5D50] hover:bg-[#1A1815] hover:border-[#1A1815]`;
const field = 'border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px] text-base focus:outline focus:outline-2 focus:outline-[#2F5D50]';

/** Asked when somebody is approved: is the home theirs now, or are they on the list? */
export function MoneyAsk({ app, has = null, how, setHow, day, setDay }) {
  const pick = (id, words, more) => (
    <label className="flex items-start gap-2 min-h-[44px] py-2 text-[0.9375rem] text-[#1A1815]">
      <input
        type="radio"
        name={`money-${app.id}`}
        className="mt-1 w-5 h-5 shrink-0"
        checked={how === id}
        onChange={() => setHow(id)}
        data-testid={`money-${id}`}
      />
      <span>
        <strong>{words}</strong>
        <span className="block text-[0.8125rem] text-[#5A5751]">{more}</span>
      </span>
    </label>
  );
  return (
    <fieldset className="mb-2" data-testid="money-ask">
      <legend className="text-[0.9375rem] font-semibold text-[#1A1815]">Do they have the first month’s rent and the deposit?</legend>
      {has && (
        <p className="text-[0.8125rem] text-[#8C2F2F]" data-testid="money-taken">
          {has.applicant_name} is already approved for this home.
        </p>
      )}
      {pick('now', 'Yes. The home is theirs.', 'Marked Approved. Next is setting up the home.')}
      {pick('later', 'Not yet. Approve them and put them on the waiting list.', `The listing stays up and says Pending, with no name. ${THE_RULE}`)}
      {how === 'later' && (
        <label className="block pl-7 text-[0.8125rem] text-[#5A5751]">
          The day they will have both
          <input
            type="date"
            className={`${field} block w-full mt-1`}
            min={today()}
            value={day}
            onChange={(e) => setDay(e.target.value)}
            data-testid="money-day"
          />
          <span className="block">You can leave it empty and add it later.</span>
        </label>
      )}
    </fieldset>
  );
}

function OnTheList({ row, has, place, rentals, busy, onPaid, onPatch }) {
  const { app } = row;
  const [doing, setDoing] = useState('');
  const [day, setDay] = useState(moneyDay(app));
  const [home, setHome] = useState('');
  const [bad, setBad] = useState('');
  const offers = homesToOffer(app, rentals);
  const go = async (make, words) => {
    setBad('');
    try {
      await onPatch(app, make(), words);
      setDoing('');
    } catch (e) {
      setBad(e.message);
    }
  };
  const toggle = (id) => {
    setBad('');
    setDoing(doing === id ? '' : id);
  };
  return (
    <li className="border-t border-[#E8E4DC] py-3" data-testid={`waiting-${app.id}`}>
      <p className="text-[0.9375rem] text-[#1A1815]">
        <strong>{app.applicant_name || 'No name given'}</strong>
        {app.applicant_phone && (
          <a className="underline ml-2 inline-flex items-center min-h-[44px]" href={`tel:${app.applicant_phone}`}>
            {app.applicant_phone}
          </a>
        )}
      </p>
      <p className={`text-[0.875rem] ${row.here && !has ? 'font-semibold text-[#8C2F2F]' : 'text-[#1A1815]'}`}>{row.line}</p>
      <div className="flex flex-wrap gap-2 mt-2">
        {!has && app.rental_id && (
          <button type="button" className={primary} disabled={busy} onClick={() => toggle('paid')} data-testid={`waiting-paid-${app.id}`}>
            They have paid
          </button>
        )}
        <button
          type="button"
          className={ghost}
          disabled={busy}
          aria-expanded={doing === 'day'}
          onClick={() => toggle('day')}
          data-testid={`waiting-day-${app.id}`}
        >
          {app.money_on ? 'Change the day' : 'Add the day'}
        </button>
        {app.applicant_phone && (
          <a
            className={ghost}
            href={smsHref(app.applicant_phone, waitingText(app, { gone: Boolean(has), link: statusUrl(app.id) }))}
            data-testid={`waiting-text-${app.id}`}
          >
            Text them
          </a>
        )}
        <button
          type="button"
          className={`${has ? primary : ghost} focus:outline focus:outline-2`}
          disabled={busy}
          aria-expanded={doing === 'home'}
          onClick={() => toggle('home')}
          data-testid={`waiting-home-${app.id}`}
        >
          Offer another home
        </button>
      </div>
      {doing === 'paid' && (
        <div className="mt-2 border-l-2 border-[#2F5D50] pl-3">
          <p className="text-[0.875rem] text-[#1A1815]">
            You have {app.applicant_name}’s first month’s rent and deposit in hand, and {place} is theirs. This records it; it moves no money.
          </p>
          <button type="button" className={`${primary} mt-2`} disabled={busy} onClick={() => onPaid(app)} data-testid={`waiting-yes-${app.id}`}>
            Yes, the home is theirs
          </button>
        </div>
      )}
      {doing === 'day' && (
        <div className="mt-2 flex flex-wrap items-end gap-2">
          <label className="text-[0.8125rem] text-[#5A5751]">
            The day they will have both
            <input type="date" className={`${field} block mt-1`} min={today()} value={day} onChange={(e) => setDay(e.target.value)} />
          </label>
          <button type="button" className={primary} disabled={busy} onClick={() => go(() => planDay(app, day), `${app.applicant_name}: ${dayWords(day)}.`)}>
            Save the day
          </button>
        </div>
      )}
      {doing === 'home' &&
        (offers.length ? (
          <div className="mt-2 flex flex-wrap items-end gap-2">
            <label className="text-[0.8125rem] text-[#5A5751]">
              Which home?
              <select className={`${field} block mt-1`} value={home} onChange={(e) => setHome(e.target.value)}>
                <option value="">Choose one</option>
                {offers.map((r) => (
                  <option key={r.id} value={r.id}>
                    {doorLabel(r)}
                  </option>
                ))}
              </select>
            </label>
            <button
              type="button"
              className={primary}
              disabled={busy}
              onClick={() =>
                go(
                  () =>
                    planOffer(
                      app,
                      offers.find((r) => r.id === home),
                      place
                    ),
                  `${app.applicant_name} is on the list for the other home now. Text them so they know.`
                )
              }
            >
              Put them on that list
            </button>
          </div>
        ) : (
          <p className="mt-2 text-[0.875rem] text-[#1A1815]">No other home is empty right now. They stay approved, and stay here.</p>
        ))}
      {bad && (
        <p role="alert" className="mt-2 text-[0.8125rem] text-[#8C2F2F]">
          {bad}
        </p>
      )}
    </li>
  );
}

/** `onPaid(app)` gives them the home; `onPatch(app, patch, words)` saves and reads back. */
export default function WaitingList({ applications = [], rentals = [], busy = false, onPaid, onPatch }) {
  const lists = waitingLists(applications, rentals);
  if (!lists.length) return null;
  return (
    <section className="mb-3 border-2 border-[#2F5D50] p-3" data-testid="waiting-list">
      <h4 className="text-base font-semibold text-[#1A1815]">Approved, on the waiting list</h4>
      <p className="text-[0.8125rem] text-[#5A5751]">{THE_RULE}</p>
      {lists.map((l) => (
        <div key={l.key} className="mt-3">
          <h5 className="text-[0.9375rem] font-semibold text-[#2F5D50]">{l.place}</h5>
          {l.has && (
            <p className="text-[0.875rem] text-[#1A1815]" data-testid={`waiting-gone-${l.key}`}>
              This home went to {l.has.applicant_name}. {l.rows.length === 1 ? 'This person is' : 'These people are'} still approved: text them, or offer
              another home.
            </p>
          )}
          {!l.has && l.rental && <p className="text-[0.8125rem] text-[#5A5751]" data-testid={`waiting-pending-${l.key}`}>While this home is advertised, people looking see Pending on it. They never see who.</p>}
          <ol>
            {l.rows.map((row) => (
              <OnTheList key={row.app.id} row={row} has={l.has} place={l.place} rentals={rentals} busy={busy} onPaid={onPaid} onPatch={onPatch} />
            ))}
          </ol>
        </div>
      ))}
    </section>
  );
}
