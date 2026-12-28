// Edit a person from any list in PoeTech: name, cell, email, and what they may do on the rentals (DR-2488, 0432).
//
// Darrell, 2026-12-28, on Signups: "I should be able to edit it from here as well... wherever I want... so we can have control."
// It writes to the person, not to the list, so it reads the same on every screen of every app.
import React, { lazy, Suspense, useCallback, useEffect, useState } from 'react';
import PersonDetails from './PersonDetails.jsx';
import { restRpc, readSnapshotToken } from '../lib/access-metrics-sync.js';
import { splitName } from '../lib/person-name.js';

const WhatTheyMayDo = lazy(() => import('../modules/properties/WhatTheyMayDo.jsx'));
const BTN = 'mt-1 text-xs px-2 py-1 min-h-[44px] border border-[#1A1815] text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]';
const ROLE = { manager: 'Property manager', field_worker: '1099 worker', tenant: 'Tenant', household: 'Household' };
const WHY = {
  'bad-phone': 'that cell number is missing digits',
  'bad-email': 'that email is missing something',
  'bad-name': 'that does not read as a name',
  'only-way': 'it is the only way they have in, so put the new one in its place',
  'already-here': 'somebody with that number or email is already on the list',
  'no-account': 'that account is no longer there',
};

/** Pure: what the database holds of a person, as the form reads it. */
export function personOf(id, held) {
  const { name, email, phones } = held || {};
  return {
    id,
    name: name || 'this person',
    named: !!name,
    phones: Array.isArray(phones) ? phones.filter(Boolean) : [],
    email: String(email || '').toLowerCase(),
  };
}

export default function EditPerson({ row, onDone, ask = restRpc }) {
  const [open, setOpen] = useState(false);
  const [held, setHeld] = useState(null);
  const [places, setPlaces] = useState([]);
  const [said, setSaid] = useState('');
  const [two, setTwo] = useState(null);
  const call = useCallback(
    async (fn, body) => {
      const { data, error } = await ask(fn, body, readSnapshotToken()).catch((e) => ({ error: e }));
      if (!error) return { data };
      return {
        why: /does not exist|could not find|schema cache/i.test(error.message || '')
          ? 'the database is still being updated for this; try again in a few minutes'
          : 'it did not go through, so try again',
      };
    },
    [ask]
  );
  const look = useCallback(async () => {
    const [who, where] = await Promise.all([call('person_as_written', { p_user: row.user_id }), call('persons_rental_places', { p_user: row.user_id })]);
    setHeld(who.data || { why: who.why || 'it could not be read' });
    setPlaces(Array.isArray(where.data) ? where.data : []);
  }, [call, row.user_id]);
  useEffect(() => {
    if (open) look();
  }, [open, look]);
  if (!row.user_id || row.category === 'our-probe') return null;
  const person = personOf(row.user_id, held);
  const save = async (_p, name, contact = {}) => {
    setTwo(null);
    const { first, last } = splitName(name);
    const before = splitName(person.named ? person.name : '');
    const renamed = first !== before.first || last !== before.last;
    const r = await call('admin_write_person', {
      p_user: row.user_id,
      p_first: renamed ? first : null,
      p_last: renamed ? last : null,
      p_phone: contact.phone ?? null,
      p_email: contact.email ?? null,
    });
    const back = r.data || {};
    if (back.saved) {
      setSaid(`Saved: ${[name, contact.phone, contact.email].filter(Boolean).join(' · ')}. It reads this way on every list.`);
      look();
      onDone?.(name);
      return { ok: true };
    }
    if (back.reason === 'two-accounts') {
      setTwo(back);
      setSaid(`That number or email already has an account. If it is ${name}, make the two one. Nothing was changed yet.`);
    } else setSaid(`Not saved: ${r.why || WHY[back.reason] || 'try again'}.`);
    return { ok: false };
  };
  const join = async () => {
    const r = await call('admin_same_person', { p_one: two.one, p_two: two.two });
    setSaid(
      r.data?.joined
        ? 'They are one account now. Either way of signing in opens it.'
        : 'They were not made one. Try “Same person as…” on this row, which says why.'
    );
    if (r.data?.joined) {
      setTwo(null);
      onDone?.();
    }
  };
  const may =
    (place) =>
    async (_p, caps, { role = place.role_label } = {}) => {
      const r = await call('set_property_role', { p_invites: [place.id], p_role: role, p_capabilities: caps, p_name: null });
      const ok = Number(r.data) > 0;
      setSaid(ok ? `Saved: ${ROLE[role] || role}, ${place.place}.` : `Not saved: ${r.why || 'only an owner of the rentals changes this'}.`);
      if (ok) {
        look();
        onDone?.();
      }
      return { ok };
    };
  if (!open)
    return (
      <button type="button" className={BTN} data-testid="edit-person" onClick={() => setOpen(true)}>
        Edit
      </button>
    );
  return (
    <div className="w-full border border-[#1A1815] bg-white p-3 mt-1 text-sm text-[#1A1815]" data-testid="edit-person-open">
      {!held && <p>One moment&hellip;</p>}
      {held?.why && <p role="alert">This could not be opened: {held.why}.</p>}
      {held && !held.why && (
        <PersonDetails key={`${person.name}${person.phones[0] || ''}${person.email}`} person={person} startOpen onSave={save} onClose={() => setOpen(false)} />
      )}
      {said && <p role="status">{said}</p>}
      {two && (
        <button type="button" className={BTN} onClick={join}>
          Yes, make them one
        </button>
      )}
      {places.map((p) => (
        <div key={p.id} className="border-t border-[#E8E4DC] pt-2 mt-2">
          <p>
            <b>Poe Properties: {ROLE[p.role_label] || p.role_label}</b>, {p.place}
            {p.came_in ? '' : ', has not opened it yet'}
          </p>
          {['manager', 'field_worker'].includes(p.role_label) && (
            <Suspense fallback={<p>One moment&hellip;</p>}>
              <WhatTheyMayDo
                person={{ ...person, id: p.id, roleLabel: p.role_label, capabilities: p.capabilities || [], everywhere: p.everywhere }}
                onSave={may(p)}
              />
            </Suspense>
          )}
        </div>
      ))}
    </div>
  );
}
