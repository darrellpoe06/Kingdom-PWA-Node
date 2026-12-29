// The bus ministry's people: who drives, who runs it, and whose phone is connected (0412, DR-2451).
import React, { useEffect, useRef, useState } from 'react';
import PersonHistory from '../modules/properties/PersonHistory.jsx';
import { QRCodeSVG } from 'qrcode.react';
import DirectMessages from './DirectMessages.jsx';
import { CHURCH_TITLES, DRIVER_ROLES, JOB_DUTIES, driverRoleLabel, fullName, inviteStanding } from '../lib/bus-ministry.js';
import { PersonPicture, ProfileAvatar } from './ProfileCard.jsx';
import { busInviteLink, busInviteText, inviteHref } from '../lib/bus-invite.js';

const BTN = 'text-sm px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838] disabled:opacity-60';
const MAIN = `${BTN} bg-[#1A1815] text-white border-[#1A1815]`;
const SOFT = `${BTN} bg-white text-[#1A1815] border-[#C9BFA8]`;
const FIELD = 'w-full p-2 min-h-[44px] border border-[#C9BFA8] text-base bg-white text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';
const CARD = 'border border-[#E8E4DC] bg-white p-3 space-y-2';
const EMPTY = { title: '', first: '', last: '', phone: '', email: '', role: 'driver', userId: null };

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
        <button type="button" className={SOFT} disabled={busy} onClick={() => go(null)}>
          {busy ? 'Looking…' : 'They already signed in: connect them'}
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

/** Three ways to hand it over, none of them needing a phone number: scan it, share it through any app, or copy it. */
function Invite({ d, invite, handed, start = false }) {
  const [link, setLink] = useState('');
  const [said, setSaid] = useState('');
  const [busy, setBusy] = useState(false);
  const make = async () => {
    if (busy) return;
    setBusy(true);
    setSaid('');
    const r = await invite(d.id);
    setBusy(false);
    if (r.token) setLink(busInviteLink(r.token));
    else setSaid(connectWords(r.reason, d.displayName));
  };
  // It opens whenever `start` turns true: the list can show a new name before its save has answered (2026-12-27).
  const here = useRef(null);
  useEffect(() => {
    if (start && !link) make();
  }, [start]); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (start && (link || said)) here.current?.scrollIntoView?.({ block: 'center' });
  }, [start, link, said]);
  const text = link && busInviteText(d, link);
  // What the list says about it. The app never claims a text was delivered: it knows what was tapped here.
  const tell = (how) => handed?.(d.id, how);
  const share = async () => {
    try {
      await navigator.share({ text });
      tell('shared');
    } catch (e) {
      if (!e || e.name !== 'AbortError') setSaid('Sharing did not open here. Copy it instead.');
    }
  };
  const copy = () =>
    navigator.clipboard
      .writeText(text)
      .then(() => {
        tell('copied');
        setSaid('Copied. Paste it into any message.');
      })
      .catch(() => setSaid('It could not be copied here. Let them scan the code.'));
  return (
    <div className="space-y-2" ref={here}>
      {start && (
        <p role="status" className="text-base text-[#1A1815] border-l-4 border-[#5A6E3D] pl-2">
          <b>{d.displayName} is on the list.</b> Nothing has been sent yet. {link ? 'Hand them this invite:' : ''}
        </p>
      )}
      {!link && (
        <button type="button" className={MAIN} disabled={busy} onClick={make}>
          {busy ? 'Making the invite…' : d.inviteMadeAt ? 'Make a new invite' : 'Invite them'}
        </button>
      )}
      {!link && d.inviteMadeAt && <p className="text-sm text-[#5A5751]">A new invite takes the place of the last one, and the last one stops working.</p>}
      {link && (
        <div className="border border-[#5A6E3D] p-3 space-y-3" data-testid="bus-invite">
          <p className="text-base text-[#1A1815]">
            <b>Here with you?</b> Have {d.displayName} point their phone’s camera at this.
          </p>
          <div className="bg-white p-3 inline-block" role="img" aria-label={`A code for ${d.displayName} to scan`}>
            <QRCodeSVG value={link} size={208} level="M" />
          </div>
          <p className="text-base text-[#1A1815]">
            <b>Not here?</b> Send it through any app. Wi-Fi is enough.
          </p>
          <div className="flex gap-2 flex-wrap">
            {typeof navigator !== 'undefined' && navigator.share && (
              <button type="button" className={MAIN} onClick={share}>
                Send it
              </button>
            )}
            <button type="button" className={SOFT} onClick={copy}>
              Copy it
            </button>
            {(d.phone || d.email) && (
              <a className={`${SOFT} inline-flex items-center`} href={inviteHref(d, text)} onClick={() => tell(d.phone ? 'text' : 'email')}>
                {d.phone ? 'Text it' : 'Email it'}
              </a>
            )}
          </div>
          <p className="text-sm text-[#5A5751]">They sign in, and it connects by itself. It works once, for 14 days. Give it only to {d.displayName}.</p>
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

function Person({ d, canEdit, office, remove, connect, invite, handed, setRole, start, reportSkip }) {
  const standing = inviteStanding(d);
  const [sure, setSure] = useState(false);
  const mine = canEdit && (office || d.role !== 'coordinator');
  return (
    <li className={CARD}>
      <div className="flex items-center gap-3 text-base text-[#1A1815]">
        <PersonPicture userId={d.userId || undefined} size={56}>
          <ProfileAvatar profile={{ displayName: d.displayName }} size={56} />
        </PersonPicture>
        <span>
          <b>{d.displayName}</b>
          <br />
          {driverRoleLabel(d.role)}
        </span>
      </div>
      <p className="text-sm text-[#1A1815]">{JOB_DUTIES[d.role]}</p>
      {d.mine && <p className="text-sm text-[#5A5751]">Riders see your name, your job and your picture. Change your picture under My profile, from the circle at the top.</p>}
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
          {standing.key === 'connected' ? '✓ ' : ''}
          {standing.words}
        </p>
      )}
      {office && <PersonHistory record="bus_drivers" ids={[d.id]} />}
      {office && !d.userId && <Invite d={d} invite={invite} handed={handed} start={start} />}
      {mine && !d.userId && <Connect d={d} connect={connect} />}
      {mine && (
        <label className="block text-sm text-[#1A1815]">
          Their job
          <select className={FIELD} value={d.role} onChange={async (e) => reportSkip(await setRole(d.id, e.target.value))}>
            {DRIVER_ROLES.filter(([k]) => office || k !== 'coordinator').map(([k, l]) => (
              <option key={k} value={k}>
                {l}
              </option>
            ))}
          </select>
        </label>
      )}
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

export default function BusRoster({ drivers, canEdit, office = false, reportSkip, dmRoster = [], save, remove, connect, invite, handed, setRole, people = [] }) {
  const [adding, setAdding] = useState(false);
  const [f, setF] = useState(EMPTY);
  const [fresh, setFresh] = useState(null); // just added: shown and invited at once, whether or not the live list has caught up
  const [saving, setSaving] = useState(false);
  const [gone, setGone] = useState(false);
  const set = (k) => (e) => setF((x) => ({ ...x, [k]: e.target.value }));
  // Only the office makes a coordinator, so only the office is offered it.
  const roles = DRIVER_ROLES.filter(([k]) => office || k !== 'coordinator');
  const others = people.filter((p) => !drivers.some((d) => d.userId === p.userId));
  const name = fullName(f);
  const list = fresh && !gone && !drivers.some((d) => d.id === fresh.id) ? [...drivers, fresh] : drivers;
  const waiting = list.filter((d) => !d.userId);
  const takeOff = async (id) => {
    const r = await remove(id);
    if (r && r.deleted && id === fresh?.id) setGone(true);
    return r;
  };
  const add = async (e) => {
    e.preventDefault();
    if (!name || saving) return;
    const person = { displayName: name, role: f.role, userId: f.userId, phone: f.phone.trim(), email: f.email.trim() };
    setSaving(true);
    const r = await save(person);
    setSaving(false);
    reportSkip(r);
    if (r && r.saved) {
      if (r.id) {
        setGone(false);
        setFresh({ ...person, id: r.id });
      }
      setF(EMPTY);
      setAdding(false);
    }
  };
  return (
    <div className="space-y-3" data-testid="bus-roster">
      {!list.length && <p className="text-sm text-[#5A5751]">No one is on the list yet.</p>}
      {canEdit && waiting.length > 0 && (
        <p className="text-base text-[#1A1815] border-l-4 border-[#E7B23C] pl-2" data-testid="still-waiting">
          <b>Not in yet:</b> {waiting.map((d) => d.displayName).join(', ')}. Under each name is what was sent and when.
        </p>
      )}
      {office && !list.some((d) => d.role === 'coordinator') && (
        <p className="text-sm text-[#1A1815] border-l-4 border-[#E7B23C] pl-2">
          No coordinator yet. Add them below with the role Coordinator. They run the bus ministry and nothing else in the church’s records.
        </p>
      )}
      <ul className="space-y-3">
        {list.map((d) => (
          <Person key={d.id} {...{ d, canEdit, office, connect, invite, handed, setRole, reportSkip }} remove={takeOff} start={d.id === fresh?.id} />
        ))}
      </ul>
      {canEdit &&
        (adding ? (
          <form className={CARD} onSubmit={add}>
            {office && others.length > 0 && (
              <label className="block text-sm text-[#1A1815]">
                Already in the church app? Pick their name, and there is nothing to send.
                <select
                  className={FIELD}
                  value={f.userId || ''}
                  onChange={(e) => {
                    const p = others.find((x) => x.userId === e.target.value);
                    setF((x) => ({ ...x, userId: p ? p.userId : null, first: p ? p.name : x.first, title: p ? '' : x.title, last: p ? '' : x.last }));
                  }}
                >
                  <option value="">Not in the list</option>
                  {others.map((p) => (
                    <option key={p.userId} value={p.userId}>
                      {p.name}
                    </option>
                  ))}
                </select>
              </label>
            )}
            <label className="block text-sm text-[#1A1815]">
              Title
              <select className={FIELD} value={f.title} onChange={set('title')}>
                <option value="">None</option>
                {CHURCH_TITLES.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
            </label>
            <label className="block text-sm text-[#1A1815]">
              First name
              <input className={FIELD} maxLength={60} value={f.first} onChange={set('first')} />
            </label>
            <label className="block text-sm text-[#1A1815]">
              Last name
              <input className={FIELD} maxLength={60} value={f.last} onChange={set('last')} />
            </label>
            <label className="block text-sm text-[#1A1815]">
              Phone, if you have it
              <input className={FIELD} inputMode="tel" value={f.phone} onChange={set('phone')} placeholder="217-555-0100" />
            </label>
            <label className="block text-sm text-[#1A1815]">
              Email, if you have it
              <input className={FIELD} type="email" value={f.email} onChange={set('email')} />
            </label>
            <label className="block text-sm text-[#1A1815]">
              Job
              <select className={FIELD} value={f.role} onChange={set('role')}>
                {roles.map(([k, l]) => (
                  <option key={k} value={k}>
                    {l}
                  </option>
                ))}
              </select>
            </label>
            <p className="text-sm text-[#1A1815]">{JOB_DUTIES[f.role]}</p>
            {f.role === 'coordinator' && (
              <p className="text-sm text-[#5A5751]">They open the bus ministry and nothing else. They cannot make another coordinator or an admin.</p>
            )}
            <div className="flex gap-2">
              <button type="submit" className={MAIN} disabled={!f.first.trim() || saving}>
                {saving ? 'Saving…' : !office ? 'Save' : f.userId ? 'Save and open it for them' : 'Save and make the invite'}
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
