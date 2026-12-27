// The bus ministry's people: who drives, who runs it, and whose phone is connected (0412, DR-2451).
import React, { useState } from 'react';
import DirectMessages from './DirectMessages.jsx';
import { DRIVER_ROLES, driverRoleLabel } from '../lib/bus-ministry.js';

const BTN = 'text-sm px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-60';
const MAIN = `${BTN} bg-[#1A1815] text-white border-[#1A1815]`;
const SOFT = `${BTN} bg-white text-[#1A1815] border-[#C9BFA8]`;
const FIELD = 'w-full p-2 min-h-[44px] border border-[#C9BFA8] text-base bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';
const CARD = 'border border-[#E8E4DC] bg-white p-3 space-y-2';
const EMPTY = { displayName: '', phone: '', email: '', role: 'driver' };

/** What to say when a sign-in was not connected. Each one says what to do next. */
export const connectWords = (reason, name) =>
  ({
    'no-sign-in': `No sign-in has that number or email yet. Ask ${name} to open the app, choose a phone number and PIN, and use the same number that is here. Then tap this again.`,
    'no-number': `Add ${name} again with a phone number or an email, so the app can find the sign-in.`,
    'two-sign-ins': `The number and the email belong to two different sign-ins. Add ${name} again with only the one they use.`,
    'ask-office': 'The church office connects this one. Ask them to open this page and tap Connect.',
    connected: `${name} is already connected.`,
    'not-yours': 'Only the office or the coordinator can do this.',
  })[reason] || 'That did not go through. Check the connection and tap it again.';

function Connect({ d, connect }) {
  const [found, setFound] = useState(null);
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const go = async (yes) => {
    if (busy) return;
    setBusy(true);
    setSaid('');
    const r = await connect(d.id, yes);
    setBusy(false);
    if (r.connected) {
      setFound(null);
      setSaid(d.role === 'coordinator' ? `${d.displayName} can run the bus ministry now. Ask them to open this page again.` : `${d.displayName} is connected.`);
    } else if (r.found) setFound(r);
    else {
      setFound(null);
      setSaid(connectWords(r.reason, d.displayName));
    }
  };
  return (
    <div className="space-y-2">
      {!found && (
        <button type="button" className={MAIN} disabled={busy} onClick={() => go(null)}>
          {busy ? 'Looking…' : 'Connect their sign-in'}
        </button>
      )}
      {found && (
        <div className="border border-[#B85838] p-3 space-y-2" data-testid="is-this-them">
          <p className="text-sm text-[#1A1815]">
            Found a sign-in{found.name ? ` named “${found.name}”` : ' with no name on it'}, made {new Date(`${found.since}T12:00:00`).toLocaleDateString()}. Is
            this really {d.displayName}? Ask before you tap yes.{' '}
            {d.role === 'coordinator' ? 'It opens every rider’s name, phone and address.' : 'It opens the schedule and the riders.'}
          </p>
          <div className="flex gap-2 flex-wrap">
            <button type="button" className={MAIN} disabled={busy} onClick={() => go(found.found)}>
              Yes, connect
            </button>
            <button type="button" className={SOFT} disabled={busy} onClick={() => setFound(null)}>
              No
            </button>
          </div>
        </div>
      )}
      {said && (
        <p role="status" className="text-sm text-[#1A1815] border-l-4 border-[#B85838] pl-2">
          {said}
        </p>
      )}
    </div>
  );
}

function Person({ d, canEdit, office, remove, connect, reportSkip }) {
  const [sure, setSure] = useState(false);
  const mine = canEdit && (office || d.role !== 'coordinator');
  return (
    <li className={CARD}>
      <div className="text-base text-[#1A1815]">
        <b>{d.displayName}</b> · {driverRoleLabel(d.role)}
      </div>
      <div className="text-sm text-[#5A5751] flex gap-3 flex-wrap">
        {d.phone && (
          <a href={`tel:${d.phone}`} className="underline inline-flex items-center min-h-[44px]">
            {d.phone}
          </a>
        )}
        {d.email && (
          <a href={`mailto:${d.email}`} className="underline inline-flex items-center min-h-[44px]">
            {d.email}
          </a>
        )}
      </div>
      {canEdit && (
        <p className="text-sm text-[#5A5751]">
          {d.userId ? '✓ Their phone is connected.' : 'Not connected to a sign-in yet, so nothing shows on their phone.'}
        </p>
      )}
      {mine && !d.userId && <Connect d={d} connect={connect} />}
      {mine &&
        (sure ? (
          <div className="flex gap-2 flex-wrap items-center">
            <span className="text-sm text-[#1A1815]">Take {d.displayName} off?</span>
            <button type="button" className={SOFT} onClick={async () => reportSkip(await remove(d.id))}>
              Yes, take off
            </button>
            <button type="button" className={MAIN} onClick={() => setSure(false)}>
              Keep
            </button>
          </div>
        ) : (
          <button type="button" className={SOFT} onClick={() => setSure(true)}>
            Remove
          </button>
        ))}
    </li>
  );
}

export default function BusRoster({ drivers, canEdit, office = false, reportSkip, dmRoster = [], save, remove, connect }) {
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState(EMPTY);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  // Only the office makes a coordinator, so only the office is offered it.
  const roles = DRIVER_ROLES.filter(([k]) => office || k !== 'coordinator');
  const add = async (e) => {
    e.preventDefault();
    if (!f.displayName.trim()) return;
    const r = await save({ ...f, displayName: f.displayName.trim(), phone: f.phone.trim(), email: f.email.trim() });
    reportSkip(r);
    if (r && r.saved) {
      setF(EMPTY);
      setAdding(false);
    }
  };
  return (
    <div className="space-y-3" data-testid="bus-roster">
      {!drivers.length && <p className="text-sm text-[#5A5751]">No one is on the list yet.</p>}
      {office && !drivers.some((d) => d.role === 'coordinator') && (
        <p className="text-sm text-[#1A1815] border-l-4 border-[#E7B23C] pl-2">
          No coordinator yet. Add them below with the role Coordinator. They run the bus ministry and nothing else in the church’s records.
        </p>
      )}
      <ul className="space-y-3">
        {drivers.map((d) => (
          <Person key={d.id} {...{ d, canEdit, office, remove, connect, reportSkip }} />
        ))}
      </ul>
      {canEdit &&
        (adding ? (
          <form className={CARD} onSubmit={add}>
            <label className="block text-sm text-[#1A1815]">
              Name
              <input className={FIELD} value={f.displayName} onChange={set('displayName')} />
            </label>
            <label className="block text-sm text-[#1A1815]">
              Phone, the one they sign in with
              <input className={FIELD} inputMode="tel" value={f.phone} onChange={set('phone')} placeholder="217-555-0100" />
            </label>
            <label className="block text-sm text-[#1A1815]">
              Email, if they sign in with one
              <input className={FIELD} type="email" value={f.email} onChange={set('email')} />
            </label>
            <label className="block text-sm text-[#1A1815]">
              Role
              <select className={FIELD} value={f.role} onChange={set('role')}>
                {roles.map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            {f.role === 'coordinator' && (
              <p className="text-sm text-[#5A5751]">
                A coordinator sees every ride request and keeps the drivers, routes, vans, schedule and reminders. They cannot make another coordinator or an
                admin.
              </p>
            )}
            <div className="flex gap-2">
              <button type="submit" className={MAIN} disabled={!f.displayName.trim()}>
                Save
              </button>
              <button type="button" className={SOFT} onClick={() => setAdding(false)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <button type="button" className={MAIN} onClick={() => setAdding(true)}>
            {office ? 'Add a driver or a coordinator' : 'Add a driver'}
          </button>
        ))}
      {dmRoster.length > 0 && (
        <div className="pt-3 border-t border-[#E8E4DC]">
          <DirectMessages roster={dmRoster} title="Message a driver 1:1" />
        </div>
      )}
    </div>
  );
}
