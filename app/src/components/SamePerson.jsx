// "Same person": two accounts of one person made one, from the sign-ups list (DR-2473, 0424). Darrell, 2026-12-28, over his
// manager's two rows. The list offers the match when the names, the email or the number agree; any other is picked by hand.
// Both rows are shown and asked about before anything moves, and what was done can be undone.
import React, { useState } from 'react';
import { restRpc, readSnapshotToken } from '../lib/access-metrics-sync.js';
import { ORIGINATOR } from '../lib/admin-allowlist.js';
import { ownNameOf } from '../lib/signup-metrics.js';
import { nationalDigits } from '../lib/member-contact.js';

const BTN = 'mt-1 text-xs px-2 py-1 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-50';
const WHY = {
  yours: 'These are your own. Join them in My profile, with your PIN.',
  'two-vaults': 'Both have a sealed password vault, and one cannot open the other. Nothing was changed.',
  'already-joined': 'One of these was already joined to another account. Nothing was changed.',
};
const norm = (n) =>
  String(n || '')
    .trim()
    .toLowerCase();
const digits = (p) => nationalDigits(String(p || '')) || '';

/** Pure: the accounts that look like the same person as this one. */
export function likelySame(row, rows = []) {
  const isPhone = (r) => /@phone\.poetech\.us$/i.test(r.email || '');
  const phoneOf = (r) => digits(isPhone(r) ? r.email.split('@')[0] : r.told_phone);
  return rows.filter((o) => {
    if (!o.user_id || o.user_id === row.user_id || o.category === 'our-probe') return false;
    const a = norm(row.display_name);
    const sameName = a.includes(' ') && !a.includes('@') && a === norm(o.display_name);
    const sameMail = [row.told_email, isPhone(row) ? '' : row.email].filter(Boolean).some((m) => norm(m) === norm(o.told_email) || norm(m) === norm(o.email));
    const p = phoneOf(row);
    return sameName || sameMail || (!!p && p === phoneOf(o));
  });
}

export default function SamePerson({ row, rows, label, onDone, found = [], ask = restRpc }) {
  const [open, setOpen] = useState(false);
  const [other, setOther] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const [join, setJoin] = useState('');
  if (!row.user_id || row.category === 'our-probe') return null;
  const seen = found.filter((f) => !f.yours).map((f) => (f.one === row.user_id ? f.two : f.two === row.user_id ? f.one : null));
  const guess = [...new Set([...rows.filter((r) => seen.includes(r.user_id)), ...likelySame(row, rows)])];
  const rest = rows.filter((r) => r.user_id && r.user_id !== row.user_id && r.category !== 'our-probe');
  const picked = rest.find((r) => r.user_id === other);
  const call = async (fn, body) => {
    setBusy(true);
    setSaid('');
    const { data, error } = await ask(fn, body, readSnapshotToken()).catch((e) => ({ error: e }));
    setBusy(false);
    return error ? { problem: 'That did not go through. Nothing was changed. Try again.' } : { data };
  };
  const make = async () => {
    const r = await call('admin_same_person', { p_one: row.user_id, p_two: other });
    if (r.problem || !(r.data && r.data.joined)) {
      setSaid(r.problem || WHY[r.data && r.data.reason] || 'Nothing was changed.');
      return;
    }
    setJoin(r.data.joined);
    setSaid('They are one account now. Either way of signing in opens it, with everything both had.');
  };
  const undo = async () => {
    const r = await call('admin_not_same_person', { p_join: join });
    setSaid(r.problem || (r.data === true ? 'Undone. They are two accounts again.' : 'Nothing was changed.'));
    if (r.data === true) setJoin('');
  };
  if (!open)
    return (
      <button
        type="button"
        data-testid="same-person-open"
        className={`${BTN} ${guess.length ? 'border-[#1A1815] bg-[#1A1815] text-white' : 'border-[#5A5751] text-[#5A5751]'}`}
        onClick={() => {
          setOther(guess.length === 1 ? guess[0].user_id : '');
          setOpen(true);
        }}
      >
        {guess.length ? `Same person as ${label(guess[0])}?` : 'Same person as…'}
      </button>
    );
  return (
    <div className="w-full border border-[#1A1815] bg-white p-3 mt-1 text-sm text-[#1A1815]" data-testid="same-person">
      {!join && (
        <>
          <label className="block">
            The same person as
            <select
              value={other}
              onChange={(e) => setOther(e.target.value)}
              className="block w-full mt-1 p-2 min-h-[44px] border border-[#1A1815] bg-white focus:outline focus:outline-2 focus:outline-[#B85838]"
            >
              <option value="">Choose the other account</option>
              {[...guess, ...rest.filter((r) => !guess.includes(r))].map((r) => (
                <option key={r.user_id} value={r.user_id}>
                  {label(r)}
                </option>
              ))}
            </select>
          </label>
          {picked && (
            <p className="mt-2">
              Make <b>{label(row)}</b> and <b>{label(picked)}</b> one account? Either way of signing in will open it, with everything both have.
            </p>
          )}
          <button type="button" disabled={!picked || busy} onClick={make} className={`${BTN} px-3 border-[#1A1815] bg-[#1A1815] text-white`}>
            {busy ? 'One moment…' : 'Yes, make them one'}
          </button>
        </>
      )}
      {said && (
        <p role="status" className="mt-2">
          {said}
        </p>
      )}
      {join && (
        <button type="button" disabled={busy} onClick={undo} className={`${BTN} px-3 border-[#1A1815]`}>
          Undo
        </button>
      )}{' '}
      <button
        type="button"
        className={`${BTN} px-3 border-[#1A1815]`}
        onClick={() => {
          setOpen(false);
          if (join && onDone) onDone();
        }}
      >
        {join ? 'Done' : 'Close'}
      </button>
    </div>
  );
}

const REASON = {
  told: 'one gave the other’s number or email',
  contact: 'one person in your contacts',
  name: 'the same name',
  'mail-name': 'the email spells the name',
  'phone-in-hand': 'opened on the same phone',
  internet: 'the same internet',
  days: 'made in the same days',
};

/** Everyone who looks like one person with two accounts, in one place, and why. Every account is looked at. */
export function TwoAccountsList({ rows, label, found, onDone }) {
  if (!found.length) return null;
  const by = new Map(rows.map((r) => [r.user_id, r]));
  const pairs = found.map((f) => ({ ...f, a: by.get(f.one), b: by.get(f.two) })).filter((f) => f.a && f.b);
  if (!pairs.length) return null;
  return (
    <section
      className="border-2 border-[#1A1815] bg-white p-3 mb-3 text-sm text-[#1A1815]"
      data-testid="two-accounts-list"
      aria-label="People with two accounts"
    >
      <h3 className="text-base font-semibold">
        {pairs.length === 1 ? 'One person looks like they have two accounts' : `${pairs.length} pairs of accounts look like one person each`}
      </h3>
      <p>Every account was looked at. Nothing is joined until you say yes.</p>
      <ul className="divide-y divide-[#E8E4DC]">
        {pairs.map((p) => (
          <li key={p.one + p.two} className="py-2">
            <p className="break-words">
              <b>{label(p.a)}</b> and <b>{label(p.b)}</b>
            </p>
            <p>
              Why:{' '}
              {p.why
                .map((w) => REASON[w])
                .filter(Boolean)
                .join(', ')}
              .
            </p>
            {p.yours ? (
              <p>Yours. Join them in My profile, with your PIN.</p>
            ) : (
              <SamePerson row={p.a} rows={[p.a, p.b]} label={label} onDone={onDone} found={[p]} />
            )}
          </li>
        ))}
      </ul>
    </section>
  );
}

/** What the look across every account found: [] while it is not there yet or not allowed. */
export async function findTwoAccounts(ask = restRpc) {
  try {
    const { data, error } = await ask('admin_likely_same', {}, readSnapshotToken());
    return !error && Array.isArray(data) ? data : [];
  } catch {
    return [];
  }
}

/** What each account says about its person, beside the list (0424): { id: { name, told_email, told_phone, rental_roles } }. */
export async function accountFacts(ask = restRpc) {
  try {
    const token = readSnapshotToken();
    const also = (fn) => Promise.resolve(ask(fn, {}, token)).catch(() => ({}));
    const [facts, where, came] = await Promise.all([ask('admin_account_facts', {}, token), also('admin_where_and_since'), also('admin_signed_up_in')]);
    const all = !facts.error && facts.data && typeof facts.data === 'object' ? { ...facts.data } : {};
    for (const [id, w] of Object.entries((where && !where.error && where.data) || {})) all[id] = { ...all[id], ...w };
    for (const [id, c] of Object.entries((came && !came.error && came.data) || {})) all[id] = { ...all[id], ...c };
    return all;
  } catch {
    return {};
  }
}
/** Pure: a row with those. The name on their seat stays; one that is only an address or a number gives way to their own. */
export function withFacts(row, facts = {}) {
  const f = facts[row.user_id];
  if (!f) return row;
  const { name, ...rest } = f;
  if (String(row.email || '').toLowerCase() === ORIGINATOR.email) Object.assign(rest, { since: ORIGINATOR.began, began_it: true });
  // Since the first thing on record of them, when a sign-in was made again later.
  if (rest.since && Date.parse(rest.since) < Date.parse(row.created_at)) rest.created_at = rest.since;
  // A seat made with no name was given the front of the email, "darrellpoejr". That is not a name: theirs is shown over it (DR-2536).
  const seat = ownNameOf(row.display_name, row.email);
  const stem = String(row.email || '').split('@')[0].toLowerCase();
  const chosen = seat && seat.toLowerCase() !== stem ? seat : null;
  return { ...row, ...rest, display_name: chosen || name || row.display_name };
}
