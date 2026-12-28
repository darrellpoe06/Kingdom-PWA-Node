// =============================================================================
// PeopleTab — who is on this door, what each may do, and the invitation
// =============================================================================
// Moved out of PropertiesApp.jsx with DR-2222. Darrell, 2026-12-22: "make sure
// our manager, Earlene, is able to use this... she's not able to see what we're
// doing... unless we say she can see. And we also have check marks on those."
//
// The check marks used to be asked once, on the invitation, and could never be
// changed. They are here beside each person now, and the database rebuilds what
// that person holds from them (0357), as it does when access is taken away or
// given back. Only the owner is handed the three buttons.
// =============================================================================
import React, { useMemo, useState } from 'react';
import { CAPABILITY_LABELS, ROLE_CEILING, WAYS_TO_WORK, capabilitiesFor, defaultInviteCapabilities, wayOf } from './model.js';
import { peopleOnDoor, placeable, twoOf, whyNotReady } from './people.js';
import { formatPhone } from '../../lib/member-contact.js';
import { POE_PROPERTIES } from './config.js';
import { phoneLoginEmail } from '../../lib/supabase.js';
import { splitName } from '../../lib/person-name.js';
import { smsHref, telHref } from '../../lib/dispatch.js';

const serif = { fontFamily: '"Fraunces", serif' };
const when = (iso) => (iso ? new Date(iso).toLocaleString() : 'undated');
const Btn = ({ children, onClick, tone = 'ghost', disabled, ...rest }) => (
  <button
    type="button"
    onClick={onClick}
    disabled={disabled}
    className={`text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[44px] mr-2 mt-1 border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40 ${
      tone === 'primary'
        ? 'bg-[#2F5D50] text-white border-[#2F5D50] hover:bg-[#1A1815] hover:border-[#1A1815]'
        : 'bg-white text-[#1A1815] border-[#E8E4DC] hover:border-[#1A1815]'
    }`}
    {...rest}
  >
    {children}
  </button>
);
const Card = ({ title, children }) => (
  <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3">
    <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50] mb-2">{title}</h3>
    {children}
  </section>
);
const Empty = ({ children }) => (
  <p className="text-xs text-[#5A5751]" style={serif}>
    {children}
  </p>
);

const NONE = [];
const said = (a) => [a.name, ...(a.phones || []).map(formatPhone), a.email].filter(Boolean).join(' · ');
/** One person, two accounts, made one from the row where it matters (DR-2473). */
function TwoAccounts({ pair, onYes }) {
  const [busy, setBusy] = useState(false);
  return (
    <div className="my-2 border-2 border-[#1A1815] p-2 text-sm text-[#1A1815]" data-testid="two-accounts">
      <p>
        <b>This looks like one person with two accounts.</b>
      </p>
      <p className="break-words">1. {said(pair.one)}</p>
      <p className="break-words">2. {said(pair.two)}</p>
      <Btn
        tone="primary"
        disabled={busy}
        onClick={async () => {
          setBusy(true);
          await onYes(pair);
          setBusy(false);
        }}
      >
        {busy ? 'One moment…' : 'Yes, make them one'}
      </Btn>
    </div>
  );
}

/** Everything the owner may write about a person, always all of it: name, cell and email (DR-2473, DR-2482). Open by itself while there is no name. */
function TheirDetails({ person, onSave }) {
  const had = { ...splitName(person.named ? person.name : ''), cell: person.phones[0] ? formatPhone(person.phones[0]) : '', email: person.email || '' };
  const [open, setOpen] = useState(!person.named);
  const [f, setF] = useState(had);
  const [busy, setBusy] = useState(false);
  const [wrong, setWrong] = useState('');
  const start = () => {
    setF(had);
    setWrong('');
    setOpen(true);
  };
  if (!open) return <Btn onClick={start}>Change name, cell or email</Btn>;
  const box = 'block w-full text-base border border-[#E8E4DC] px-2 py-2 mt-1 min-h-[44px] focus:outline focus:outline-2 focus:outline-[#2F5D50]';
  const save = async (e) => {
    e.preventDefault();
    if (!f.first.trim()) return;
    const cell = f.cell.trim();
    const email = f.email.trim();
    if (cell && !phoneLoginEmail(cell)) return setWrong('That cell number is missing digits.');
    if (email && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) return setWrong('That email is missing something.');
    setWrong('');
    setBusy(true);
    const res = await onSave(person, `${f.first.trim()} ${f.last.trim()}`.trim(), {
      ...(cell !== had.cell ? { phone: cell } : {}),
      ...(email.toLowerCase() !== had.email ? { email } : {}),
    });
    setBusy(false);
    if (res && res.ok) setOpen(false);
  };
  const boxes = [
    ['first', 'First name', { maxLength: 60 }],
    ['last', 'Last name', { maxLength: 60 }],
    ['cell', 'Cell phone', { type: 'tel', inputMode: 'tel' }],
    ['email', 'Email', { type: 'email', maxLength: 200 }],
  ];
  return (
    <form onSubmit={save} noValidate className="my-2" data-testid="person-name-form" aria-label={`Name, cell and email for ${person.name}`}>
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
        {boxes.map(([key, label, more]) => (
          <label key={key} className="block text-xs" style={serif}>
            {label}
            <input type="text" autoComplete="off" value={f[key]} onChange={(e) => setF({ ...f, [key]: e.target.value })} className={box} {...more} />
          </label>
        ))}
      </div>
      <p className="text-xs text-[#5A5751] mt-1">Fill in what you know. Either one opens the same account.</p>
      {wrong && (
        <p role="alert" className="text-sm text-[#8A6510]">
          {wrong}
        </p>
      )}
      <Btn type="submit" tone="primary" disabled={busy || !f.first.trim()}>
        {busy ? 'Saving…' : 'Save'}
      </Btn>
      {person.named && <Btn onClick={() => setOpen(false)}>Cancel</Btn>}
    </form>
  );
}

/**
 * One person's responsibility and check marks, opened in place, saved together:
 * on call, a 1099 worker, or a manager, given and taken back here (DR-2289).
 */
function WhatTheyMayDo({ person, onSave }) {
  const [open, setOpen] = useState(false);
  const [way, setWay] = useState('');
  const [name, setName] = useState('');
  const [caps, setCaps] = useState(person.capabilities);
  const [busy, setBusy] = useState(false);
  const start = () => {
    setCaps(person.capabilities);
    setWay(wayOf(person.roleLabel, person.capabilities));
    setName(person.named ? person.name : '');
    setOpen(true);
  };
  if (!open) {
    return (
      <Btn onClick={start} aria-expanded="false">
        Change what they may do
      </Btn>
    );
  }
  const role = WAYS_TO_WORK.find((w) => w.id === way)?.role || person.roleLabel;
  const held = way === 'on-call' ? [] : capabilitiesFor(role, caps);
  const empty = way !== 'on-call' && held.length === 0;
  const pick = (next) => {
    setWay(next);
    const as = WAYS_TO_WORK.find((w) => w.id === next).role;
    // Made a manager: a manager's usual set, and whatever they already did.
    setCaps(as === person.roleLabel && person.capabilities.length ? person.capabilities : [...new Set([...defaultInviteCapabilities(as), ...person.capabilities])]);
  };
  const where = person.everywhere ? 'on every rental' : 'on this door';
  return (
    <fieldset className="border border-[#E8E4DC] p-2 my-2" data-testid="person-check-marks">
      <legend className="text-xs px-1">
        What {person.name} may do {where}
      </legend>
      {!person.named && (
        <label className="block text-xs mb-2" style={serif}>
          Their name
          <input type="text" value={name} onChange={(e) => setName(e.target.value)} className="block w-full text-sm border border-[#E8E4DC] px-2 py-2 mt-1" />
        </label>
      )}
      <div role="radiogroup" aria-label="How they work for you">
        {WAYS_TO_WORK.map((w) => (
          <label key={w.id} className="flex items-center gap-2 text-xs min-h-[44px] font-semibold" style={serif}>
            <input type="radio" name={`way-${person.id}`} checked={way === w.id} onChange={() => pick(w.id)} data-testid={`person-way-${w.id}`} />
            <span>{w.label}</span>
          </label>
        ))}
      </div>
      {way !== 'on-call' &&
        ROLE_CEILING[role].map((c) => (
          <label key={c} className="flex items-center gap-2 text-xs min-h-[44px]" style={serif}>
            <input
              type="checkbox"
              checked={caps.includes(c)}
              onChange={() => setCaps((now) => (now.includes(c) ? now.filter((x) => x !== c) : [...now, c]))}
              data-testid={`person-cap-${c}`}
            />
            <span>{CAPABILITY_LABELS[c] || c}</span>
          </label>
        ))}
      {way === 'on-call' && <p className="text-xs text-[#5A5751]">They see a job when you send it to them, and nothing else. Good for someone who does one or two a year.</p>}
      {way === 'manager' && person.roleLabel !== 'manager' && (
        <p className="text-xs text-[#5A5751]">This starts as soon as you save. Come back here to take it away.</p>
      )}
      {empty && <p className="text-xs text-[#8A6510]">With nothing checked they would sign in to an empty app. Choose On call, or take away their access instead.</p>}
      <Btn
        tone="primary"
        disabled={busy || empty}
        onClick={async () => {
          setBusy(true);
          const res = await onSave(person, held, { role, name: name.trim() });
          setBusy(false);
          if (res && res.ok) setOpen(false);
        }}
      >
        {busy ? 'Saving…' : 'Save'}
      </Btn>
      <Btn onClick={() => setOpen(false)}>Cancel</Btn>
    </fieldset>
  );
}

export default function PeopleTab({ door, place, invites = [], onInvite, onRevoke = null, onRestore = null, onCapabilities = null, onName = null, known = NONE, same = NONE, onSame = null }) {
  // Email OR cell phone (Darrell, 2026-08-26). Many tenants and 1099 workers
  // have no email at all — that is the whole premise of the phone+PIN door
  // (DR-0172), and an invite that only accepts email locks those people out of
  // their own place.
  //
  // And a NAME (Darrell, 2026-10-10: "Names?!!!!"). The column, the writer and
  // the Dispatch roster all carried display_name; this form never asked for it,
  // so everyone invited from inside the door became a phone number for good.
  // See people.js for the full trace (DR-0869).
  const [everywhere, setEverywhere] = useState(false); // a manager starts on every rental (DR-2473)
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [roleLabel, setRoleLabel] = useState('tenant');
  const [caps, setCaps] = useState(() => defaultInviteCapabilities('tenant')); // start CHECKED for a worker (DR-1594)
  const [onCall, setOnCall] = useState(false); // a worker who is sent a job now and then (DR-2289)
  const ceiling = onCall ? [] : ROLE_CEILING[roleLabel] || [];
  const toggle = (c) => setCaps((prev) => (prev.includes(c) ? prev.filter((x) => x !== c) : [...prev, c]));
  const badPhone = phone.trim() !== '' && !phoneLoginEmail(phone);
  const badEmail = email.trim() !== '' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email.trim());
  const by = badEmail || (!phone.trim() && email.trim()) ? 'email' : 'phone';
  const identified = !badPhone && !badEmail && !!(phone.trim() || email.trim());
  const matches = placeable(known, name, { phone, email });
  const blocked = whyNotReady({ name, identified, by, door: !!place, role: roleLabel, caps, onCall });
  const { people, removed } = useMemo(
    () => peopleOnDoor(invites, { instanceId: door?.instance_id || null, tenancyId: door?.id || null, scopeRef: door?.rental_ref || null, known }),
    [invites, door, known]
  );
  // The invitation still has to REACH them. No gateway sends it (DR-0313): the
  // landlord's own messaging app does, with the door link already written.
  const inviteText = `You've been added to ${door?.property_label || 'your place'} on Poe Properties. Open ${POE_PROPERTIES.shareUrl} and sign in with this number to see your unit, report anything broken, and message us.`;
  return (
    <>
      <Card title={`On this door (${people.length})`}>
        {people.length === 0 ? (
          <Empty>Nobody has been invited to this door yet. Add the first person below — a tenant, their family, a 1099 worker, or a manager.</Empty>
        ) : (
          people.map((p) => (
            <div key={p.key} className="border-b border-[#F0EDE6] py-2" data-testid="door-person">
              {/* The name and the number, together (Darrell, 2026-12-28). */}
              <div className="flex flex-wrap items-baseline gap-x-3 gap-y-1 text-base text-[#1A1815]" style={serif} data-testid="person-who">
                <b>{p.named ? p.name : 'No name yet'}</b>
                {p.phones.map((n) => (
                  <a key={n} href={telHref(n)} className="underline whitespace-nowrap min-h-[44px] inline-flex items-center">
                    {formatPhone(n)}
                  </a>
                ))}
                {p.email && <span className="break-all">{p.email}</span>}
                {!p.phones.length && !p.email && <span>No way to reach them on file</span>}
              </div>
              <div className="text-[0.625rem] uppercase tracking-wider text-[#5A5751]">
                {p.roleName} · {p.joined ? `signed in ${when(p.joinedAt)}` : 'has not opened Poe Properties yet'}
              </div>
              {!p.named && <p className="text-xs text-[#5A5751]">{onName ? 'Write it here, or they put it in when they sign in.' : 'They are asked for it when they sign in.'}</p>}
              {onSame && twoOf(p, known, same).map((t) => (
                <TwoAccounts key={t.one.user_id + t.two.user_id} pair={t} onYes={onSame} />
              ))}
              {onName && <TheirDetails key={`${p.name}${p.phones[0] || ''}${p.email}`} person={p} onSave={onName} />}
              {onName && !p.joined && p.phones[0] && (
                <a
                  href={smsHref(p.phones[0], inviteText)}
                  className="inline-flex items-center text-[0.625rem] uppercase tracking-wider px-3 py-2 min-h-[44px] mt-1 border border-[#E8E4DC] text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#2F5D50]"
                >
                  Text them the link
                </a>
              )}
              <div className="text-xs text-[#5A5751]" style={serif}>
                {[p.everywhere ? 'Every rental' : '', ...p.grants].filter(Boolean).join(' · ')}
              </div>
              {onCapabilities && (ROLE_CEILING[p.roleLabel] || []).length > 0 && <WhatTheyMayDo person={p} onSave={onCapabilities} />}
              {onRevoke && <Btn onClick={() => onRevoke(p)}>Take away access</Btn>}
            </div>
          ))
        )}
        {removed.length > 0 && (
          <div className="text-xs text-[#5A5751] mt-2" data-testid="door-people-removed">
            <div>Access removed: {removed.map((p) => p.name).join(', ')}.</div>
            {onRestore &&
              removed.map((p) => (
                <Btn key={p.id} onClick={() => onRestore(p)}>
                  Give {p.name} access back
                </Btn>
              ))}
          </div>
        )}
      </Card>
      <Card title="Add someone">
        <input value={name} onChange={(e) => setName(e.target.value)} type="text" placeholder="Their name" aria-label="Their name" data-testid="invite-name" className="w-full text-base border border-[#E8E4DC] px-2 py-2 mb-2 min-h-[44px] focus:outline focus:outline-2 focus:outline-[#2F5D50]" style={serif} />
        {matches.length > 0 && (
          <div className="mb-2 border border-[#1A1815] p-2" data-testid="already-here">
            <p className="text-sm text-[#1A1815]">Already has an account. Tap to use it:</p>
            {matches.map((m) => (
              <button
                key={m.user_id}
                type="button"
                onClick={() => {
                  if (m.name) setName(m.name);
                  if (m.phones && m.phones[0]) setPhone(formatPhone(m.phones[0]));
                  if (m.email) setEmail(m.email);
                }}
                className="block w-full text-left text-base min-h-[44px] py-1 underline text-[#1A1815] break-words focus:outline focus:outline-2 focus:outline-[#2F5D50]"
              >
                {[m.name, ...(m.phones || []).map(formatPhone), m.email].filter(Boolean).join(' · ')}
              </button>
            ))}
          </div>
        )}
        <input value={phone} onChange={(e) => setPhone(e.target.value)} type="tel" inputMode="tel" placeholder="Cell phone" aria-label="Their cell phone" className="w-full text-base border border-[#E8E4DC] px-2 py-2 mb-2 min-h-[44px] focus:outline focus:outline-2 focus:outline-[#2F5D50]" style={serif} />
        <input value={email} onChange={(e) => setEmail(e.target.value)} type="email" placeholder="Email" aria-label="Their email" className="w-full text-base border border-[#E8E4DC] px-2 py-2 mb-2 min-h-[44px] focus:outline focus:outline-2 focus:outline-[#2F5D50]" style={serif} />
        <p className="text-xs text-[#5A5751] mb-2" style={serif}>
          Put in both when you have both: whichever they sign in with opens it. One is enough. A phone is not proven by a text, so use a number you know is theirs.
        </p>
        <select
          value={onCall ? 'on-call' : roleLabel}
          onChange={(e) => {
            const call = e.target.value === 'on-call';
            const as = call ? 'field_worker' : e.target.value;
            setOnCall(call);
            setRoleLabel(as);
            setCaps(call ? [] : defaultInviteCapabilities(as));
            setEverywhere(as === 'manager');
          }}
          aria-label="What they are"
          className="text-xs border border-[#E8E4DC] px-2 py-2 bg-white mb-2"
          style={serif}
        >
          <option value="tenant">Tenant (the lease signer)</option>
          <option value="household">Household member (their family)</option>
          <option value="field_worker">1099 worker</option>
          <option value="on-call">1099 worker, on call: only the jobs I send</option>
          <option value="manager">Property manager</option>
        </select>
        {['manager', 'field_worker'].includes(roleLabel) && (
          <div role="radiogroup" aria-label="Where" className="mb-2">
            {[
              [true, 'Every rental'],
              [false, `Only ${door?.property_label || place?.property_label || place?.display_name || 'this door'}`],
            ].map(([v, words]) => (
              <label key={words} className="flex items-center gap-2 text-sm min-h-[44px]" style={serif}>
                <input type="radio" name="invite-where" checked={everywhere === v} onChange={() => setEverywhere(v)} />
                <span>{words}</span>
              </label>
            ))}
          </div>
        )}
        {ceiling.length > 0 && (
          <div className="mb-2">
            {ceiling.map((c) => (
              <label key={c} className="flex items-center gap-2 text-xs py-1" style={serif}>
                <input type="checkbox" checked={caps.includes(c)} onChange={() => toggle(c)} data-testid={`invite-cap-${c}`} />
                <span>{CAPABILITY_LABELS[c] || c}</span>
              </label>
            ))}
          </div>
        )}
        <div className="flex flex-wrap items-center gap-2">
          <Btn
            tone="primary"
            disabled={!!blocked}
            onClick={() => {
              onInvite({ email: email.trim(), phone: phone.trim(), everywhere: everywhere && ['manager', 'field_worker'].includes(roleLabel), roleLabel, capabilities: caps, displayName: name.trim(), onCall });
              setName('');
              setEmail('');
              setPhone('');
              setCaps(onCall ? [] : defaultInviteCapabilities(roleLabel));
            }}
          >
            {roleLabel === 'manager' ? 'Make them a manager' : 'Add them'}
          </Btn>
          {phone.trim() && (
            <a
              href={identified ? smsHref(phone, inviteText) : undefined}
              className={`text-[0.625rem] uppercase tracking-wider px-3 py-2 border ${identified ? 'border-[#E8E4DC] text-[#1A1815]' : 'pointer-events-none opacity-40 border-[#E8E4DC]'}`}
            >
              Text them the link
            </a>
          )}
        </div>
        {/* A greyed-out button that does not say why is the defect Darrell met.
          The reason is always on screen when the button cannot be pressed. */}
        {blocked && (
          <p className="text-xs text-[#8A6510] mt-2" style={serif} data-testid="invite-blocked">
            {blocked}
          </p>
        )}
        <p className="text-xs text-[#5A5751] mt-2" style={serif}>
          They get exactly what is checked here, once they sign in with that number or email. You can take it away at any time.
        </p>
      </Card>
    </>
  );
}
