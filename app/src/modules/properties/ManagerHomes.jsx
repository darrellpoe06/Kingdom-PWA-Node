// Which homes a manager has, and when (DR-2315). For the owner: choose. For the
// manager: the homes closed now, and the place to say why one is needed.
//
// Darrell, 2026-12-24: "give... the 3 advertised spaces right now, to management...
// all the other spaces to management... if they don't have an issue, what's the
// point? Or when they want to take payment or payment is coming up... we want to be
// able to know when people are going to records and why."
import React, { useEffect, useMemo, useState } from 'react';
import { PLAIN, MAIN, FIELD } from './NasShelf.jsx';
import * as cloud from './manager-homes-cloud.js';
import { GivePastApplications } from './PastApplicationDoor.jsx';

const CARD = 'bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3';
const H = 'text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';

function OneManager({ person, instanceId, rule, ops, onSaved }) {
  const [how, setHow] = useState(rule?.how || '');
  const [always, setAlways] = useState(() => new Set(rule?.always_homes || []));
  const [homes, setHomes] = useState(null);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  useEffect(() => {
    let live = true;
    ops.homesToday(instanceId, person.id).then((r) => live && setHomes(r));
    return () => {
      live = false;
    };
  }, [instanceId, person.id, ops, rule]);
  const list = (homes?.ok && homes.data) || [];
  const isOpen = (h) => h.reason === 'advertised' || always.has(h.rental_id) || (h.reason && h.reason !== 'always');
  const open = list.filter(isOpen).length;
  const save = async () => {
    setBusy(true);
    setSaid('');
    const r = await ops.setHomes(instanceId, person.id, how, [...always]);
    setBusy(false);
    setSaid(
      r.ok
        ? `Saved. ${how === 'every' ? `${person.name} has every rental.` : `${person.name} has the open homes below, and the others when there is a reason.`}`
        : `Not saved: ${r.reason}.`
    );
    if (r.ok) onSaved?.();
  };
  const choice = (id, words, small) => (
    <label className="flex items-start gap-3 min-h-[44px] py-2 text-sm text-[#1A1815]">
      <input type="radio" className="w-5 h-5 mt-0.5" name={`homes-${person.id}`} checked={how === id} onChange={() => setHow(id)} data-testid={`homes-${id}`} />
      <span>
        {words}
        <span className={`block ${SMALL}`}>{small}</span>
      </span>
    </label>
  );
  return (
    <div className="border-t border-[#E8E4DC] pt-2 mt-2" data-testid={`manager-${person.id}`}>
      <p className="text-sm font-semibold text-[#1A1815]">{person.name}</p>
      {!rule && <p className={SMALL}>Now: only the homes you invited them to, always open. Nothing changes until you save.</p>}
      <div role="radiogroup" aria-label={`Homes for ${person.name}`}>
        {choice(
          'reason',
          'The advertised homes, and every other home when there is a reason',
          'An open job, a message from the tenant, rent coming up or not in yet, or a reason they write down. It closes again when that is settled.'
        )}
        {choice('every', 'Every rental, always', 'All of them, all the time.')}
      </div>
      {homes && !homes.ok && <p className="text-sm text-[#8C2F2F]">The homes could not be read: {homes.reason}.</p>}
      {how === 'reason' && homes?.ok && (
        <>
          <p
            className="text-sm text-[#1A1815] mt-2"
            data-testid="open-today"
          >{`Open today: ${open} of ${list.length}. Tick any home to keep it always open.`}</p>
          <ul>
            {list.map((h) => (
              <li key={h.rental_id} className="border-b border-[#E8E4DC]">
                <label className="flex items-center gap-3 min-h-[44px] text-sm text-[#1A1815]">
                  <input
                    type="checkbox"
                    className="w-5 h-5"
                    checked={always.has(h.rental_id) || h.reason === 'advertised'}
                    disabled={h.reason === 'advertised'}
                    data-testid={`always-${h.rental_id}`}
                    onChange={() =>
                      setAlways((s) => {
                        const next = new Set(s);
                        if (next.has(h.rental_id)) next.delete(h.rental_id);
                        else next.add(h.rental_id);
                        return next;
                      })
                    }
                  />
                  <span>
                    {h.home}
                    <span className={`block ${SMALL}`}>
                      {always.has(h.rental_id)
                        ? 'Always open'
                        : h.reason && h.reason !== 'always'
                          ? `Open now: ${cloud.REASON[h.reason]}`
                          : 'Closed now: no job, no message, and the rent is in'}
                    </span>
                  </span>
                </label>
              </li>
            ))}
          </ul>
        </>
      )}
      <button type="button" className={`${MAIN} mt-2`} disabled={busy || !how || !homes?.ok} data-testid="homes-save" onClick={save}>
        {busy ? 'Saving…' : 'Save'}
      </button>
      {said && (
        <p className="text-sm text-[#1A1815] mt-2" role="status" data-testid="homes-said">
          {said}
        </p>
      )}
      <GivePastApplications person={person} instanceId={instanceId} ops={ops.givePast ? ops : undefined} />
    </div>
  );
}

/** The owner's page: each manager who has signed in, and their homes. */
export default function ManagerHomes({ instanceId, invites = [], ops = cloud }) {
  const [rules, setRules] = useState(null);
  const [again, setAgain] = useState(0);
  const managers = useMemo(() => {
    const m = new Map();
    for (const i of invites || [])
      if (i.role_label === 'manager' && !i.revoked && i.claimed_by && i.instance_id === instanceId)
        m.set(i.claimed_by, { id: i.claimed_by, name: String(i.display_name || '').trim() || m.get(i.claimed_by)?.name || 'Your manager' });
    return [...m.values()];
  }, [invites, instanceId]);
  useEffect(() => {
    let live = true;
    if (instanceId) ops.loadRules(instanceId).then((r) => live && setRules(r));
    return () => {
      live = false;
    };
  }, [instanceId, ops, again]);
  return (
    <section className={CARD} data-testid="manager-homes">
      <h3 className={H}>Your managers and their homes</h3>
      <p className={SMALL}>
        What they may do is on their check marks, under People. To read leases and forms they need &ldquo;See the property history and papers&rdquo;. Our own
        home is never a manager&rsquo;s. They can message every tenant either way.
      </p>
      {managers.length === 0 && (
        <p className="text-sm text-[#1A1815] mt-2">No manager has signed in yet. Invite one, or make a 1099 worker a manager, under People.</p>
      )}
      {rules && !rules.ok && <p className="text-sm text-[#8C2F2F] mt-2">This could not be read just now: {rules.reason}.</p>}
      {rules?.ok &&
        managers.map((p) => {
          const rule = (rules.data || []).find((r) => r.person === p.id) || null;
          return (
            <OneManager key={`${p.id}-${rule?.set_at || ''}`} person={p} instanceId={instanceId} rule={rule} ops={ops} onSaved={() => setAgain((n) => n + 1)} />
          );
        })}
    </section>
  );
}

/** The manager's side: what is closed now, and a line to open one with a reason. */
export function ClosedHomes({ instanceId, onOpened, ops = cloud }) {
  const [homes, setHomes] = useState([]);
  const [home, setHome] = useState('');
  const [words, setWords] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  useEffect(() => {
    let live = true;
    if (instanceId) ops.closedToMe(instanceId).then((r) => live && setHomes((r.ok && r.data) || []));
    return () => {
      live = false;
    };
  }, [instanceId, ops]);
  if (!homes.length) return null;
  const go = async () => {
    setBusy(true);
    setSaid('');
    const r = await ops.openHome(home, words.trim());
    setBusy(false);
    if (r.ok && r.data !== 'closed' && r.data !== 'none') {
      setSaid('Open until this time tomorrow.');
      setHomes((s) => s.filter((h) => h.rental_id !== home));
      setWords('');
      setHome('');
      onOpened?.(home);
    } else setSaid(r.ok ? 'Write a few words about why.' : `Not opened: ${r.reason}.`);
  };
  return (
    <details className={CARD} data-testid="closed-homes">
      <summary className="cursor-pointer min-h-[44px] flex items-center text-sm text-[#1A1815]">{`${homes.length} other ${homes.length === 1 ? 'home is' : 'homes are'} closed right now`}</summary>
      <p className={SMALL}>
        A home opens by itself when it has a job, a message from the tenant, or rent coming up. If you need one now, say why. The owner sees it.
      </p>
      <label className="block text-[0.75rem] text-[#5A5751] mt-2">
        Which home
        <select className={FIELD} value={home} data-testid="closed-pick" onChange={(e) => setHome(e.target.value)}>
          <option value="">Choose a home</option>
          {homes.map((h) => (
            <option key={h.rental_id} value={h.rental_id}>
              {h.home}
            </option>
          ))}
        </select>
      </label>
      <label className="block text-[0.75rem] text-[#5A5751] mt-2">
        Why you need it
        <input
          type="text"
          className={FIELD}
          maxLength={300}
          value={words}
          data-testid="closed-why"
          placeholder="The insurance company asked for the lease"
          onChange={(e) => setWords(e.target.value)}
        />
      </label>
      <button type="button" className={`${PLAIN} mt-2`} disabled={busy || !home || words.trim().length < 4} data-testid="closed-open" onClick={go}>
        {busy ? 'Opening…' : 'Open it for a day'}
      </button>
      {said && (
        <p className="text-sm text-[#1A1815] mt-2" role="status">
          {said}
        </p>
      )}
    </details>
  );
}
