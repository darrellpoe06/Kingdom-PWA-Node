// What one person may do on the rentals, changed in place: on the People tab, and from PoeTech's own lists (DR-2289, DR-2488).
import React, { useState } from 'react';
import { CAPABILITY_LABELS, ROLE_CEILING, WAYS_TO_WORK, capabilitiesFor, defaultInviteCapabilities, wayOf } from './model.js';

const serif = { fontFamily: '"Fraunces", serif' };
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

/**
 * One person's responsibility and check marks, opened in place, saved together:
 * on call, a 1099 worker, or a manager, given and taken back here (DR-2289).
 */
export default function WhatTheyMayDo({ person, onSave }) {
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
    setCaps(
      as === person.roleLabel && person.capabilities.length ? person.capabilities : [...new Set([...defaultInviteCapabilities(as), ...person.capabilities])]
    );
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
      {way === 'on-call' && (
        <p className="text-xs text-[#5A5751]">They see a job when you send it to them, and nothing else. Good for someone who does one or two a year.</p>
      )}
      {way === 'manager' && person.roleLabel !== 'manager' && (
        <p className="text-xs text-[#5A5751]">This starts as soon as you save. Come back here to take it away.</p>
      )}
      {empty && (
        <p className="text-xs text-[#8A6510]">With nothing checked they would sign in to an empty app. Choose On call, or take away their access instead.</p>
      )}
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
