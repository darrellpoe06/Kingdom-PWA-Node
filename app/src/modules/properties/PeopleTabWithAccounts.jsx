// The People tab with the accounts people already have (DR-2473). Darrell, 2026-12-28: making someone a manager is done here, in
// Poe Properties, and nowhere else.
import React, { useCallback, useEffect, useState } from 'react';
import PeopleTab from './PeopleTab.jsx';
import { WorkerReady } from './WorkerInfo.jsx';
import { WORKER_OPS } from './worker-info.js';
import { loadPeopleToPlace, makeOne, namePerson, writeContact } from './people-cloud.js';

const WHY = {
  'two-vaults': 'both have a sealed password vault, and one cannot open the other',
  'already-joined': 'one of these was already joined to another account',
  yours: 'your own two are joined in My profile, with your PIN',
};

const NOT_SAVED = {
  'bad-phone': 'that cell number is missing digits',
  'bad-email': 'that email is missing something',
  'only-way': 'it is the only way they have in, so put the new one in its place',
  'already-here': 'somebody with that number or email is already on the list',
};

export default function PeopleTabWithAccounts({ owner, instanceId, say, refresh, ...rest }) {
  const [seen, setSeen] = useState({ known: [], same: [] });
  const [info, setInfo] = useState([]);
  const load = useCallback(async () => {
    if (!owner || !instanceId) return;
    setSeen(await loadPeopleToPlace(instanceId));
    const r = await WORKER_OPS.load(instanceId);
    setInfo(r.ok ? r.data || [] : []);
  }, [owner, instanceId]);
  const ready = (p) => {
    if (!['field_worker', 'manager'].includes(p.roleLabel)) return null;
    const row = info.find((x) => (x.invites || []).some((i) => p.ids.includes(i)));
    return row ? <WorkerReady row={row} instanceId={instanceId} onSaved={load} /> : null;
  };
  useEffect(() => {
    load();
  }, [load]);
  const same = async ({ one, two }) => {
    const r = await makeOne(one.user_id, two.user_id);
    say(
      r.ok
        ? `${one.name || two.name || 'They'} has one account now. Either way of signing in opens it.`
        : `Nothing was changed: ${WHY[r.reason] || 'it did not go through, so try again'}.`
    );
    if (r.ok) {
      refresh();
      load();
    }
  };
  // The cell and email first: if they already open another account, that is said, with one tap to make the two one.
  const details = async (person, name, contact = {}) => {
    const c = await writeContact(person.ids, contact);
    if (c.reason === 'two-accounts') {
      setSeen((s) => ({ ...s, same: [...s.same.filter((p) => !(p.one === c.one && p.two === c.two)), { one: c.one, two: c.two, weight: 9, why: ['told'] }] }));
      say(`That number or email already has an account. If it is ${name}, tap “Yes, make them one”. Nothing was changed yet.`);
      return { ok: false };
    }
    if (!c.ok) {
      say(`Not saved: ${NOT_SAVED[c.reason] || 'it did not go through, so try again'}.`);
      return c;
    }
    const n = await namePerson(person.ids, name);
    say(n.ok ? `Saved: ${[name, contact.phone, contact.email].filter(Boolean).join(' · ')}.` : `The name was not saved: ${n.reason}.`);
    await Promise.all([refresh(), load()]); // the form closes on the new name, never on the old one (DR-2600)
    return n;
  };
  return <PeopleTab {...rest} onName={owner ? details : null} known={seen.known} same={seen.same} onSame={owner ? same : null} extra={owner ? ready : null} />;
}
