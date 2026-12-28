// =============================================================================
// WaysIn — the email and the cell phone that open this account (DR-2377)
// =============================================================================
// Darrell 2026-12-25: "we prefer both, and we prefer to... be able to get in touch with
// people with both." What the account holds is shown; what it is missing can be added
// here, to this same account. If the number or email already opens another account of
// the same person, its PIN or password proves it and the two become one. A person with
// no email is never blocked by this.
import React, { useCallback, useEffect, useState } from 'react';
import { supabase, onAuthChange } from '../lib/supabase.js';
import { formatPhoneDisplay } from '../lib/phone-number.js';
import { alsoOnThisPhone } from '../lib/this-phone.js';
import { myWaysIn, addPhone, addEmail, comeHome } from '../lib/one-account.js';

const FIELD =
  'w-full border border-[#1A1815] px-3 py-2 min-h-[44px] text-base text-[#1A1815] bg-white focus:outline focus:outline-2 focus:outline-offset-1 focus:outline-[#B85838]';
const BTN =
  'text-sm font-semibold px-4 py-2 min-h-[44px] border-2 border-[#1A1815] disabled:opacity-50 focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]';

function AddForm({ kind, onAdded }) {
  const phone = kind === 'phone';
  const [who, setWho] = useState('');
  const [secret, setSecret] = useState('');
  const [again, setAgain] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const submit = async (e) => {
    e.preventDefault();
    if (secret !== again) {
      setSaid(phone ? 'The two PINs do not match.' : 'The two passwords do not match.');
      return;
    }
    setBusy(true);
    setSaid('');
    const r = phone ? await addPhone(supabase, who, secret) : await addEmail(supabase, who, secret);
    setBusy(false);
    if (r.ok)
      onAdded(
        r.joined
          ? 'Your two accounts are one now. Either way in opens it.'
          : phone
            ? 'Added. Your phone number and PIN open this account too.'
            : 'Added. Your email and password open this account too.'
      );
    else setSaid(r.message);
  };
  const id = `ways-${kind}`;
  return (
    <form onSubmit={submit} className="mt-2 space-y-2" data-testid={`ways-add-${kind}`}>
      <label htmlFor={id} className="block text-sm text-[#1A1815]">
        {phone ? 'Cell phone number' : 'Email address'}
        <input
          id={id}
          type={phone ? 'tel' : 'email'}
          autoComplete={phone ? 'tel' : 'email'}
          value={who}
          onChange={(e) => setWho(e.target.value)}
          className={FIELD}
        />
      </label>
      <label htmlFor={`${id}-1`} className="block text-sm text-[#1A1815]">
        {phone ? 'A 6-digit PIN' : 'A password, 8 characters or more'}
        <input
          id={`${id}-1`}
          type="password"
          inputMode={phone ? 'numeric' : undefined}
          maxLength={phone ? 6 : 72}
          autoComplete="new-password"
          value={secret}
          onChange={(e) => setSecret(e.target.value)}
          className={FIELD}
        />
      </label>
      <label htmlFor={`${id}-2`} className="block text-sm text-[#1A1815]">
        {phone ? 'The same PIN again' : 'The same password again'}
        <input
          id={`${id}-2`}
          type="password"
          inputMode={phone ? 'numeric' : undefined}
          maxLength={phone ? 6 : 72}
          autoComplete="new-password"
          value={again}
          onChange={(e) => setAgain(e.target.value)}
          className={FIELD}
        />
      </label>
      <p className="text-sm text-[#5A5751]">
        Already use this {phone ? 'number' : 'email'} here? Type its own {phone ? 'PIN' : 'password'}, and the two accounts become one.
      </p>
      {said && (
        <p role="alert" className="text-sm text-[#7A1F1F]">
          {said}
        </p>
      )}
      <button type="submit" disabled={busy || !who.trim() || !secret || !again} className={`${BTN} bg-[#1A1815] text-white`}>
        {busy ? 'One moment…' : phone ? 'Add my phone' : 'Add my email'}
      </button>
    </form>
  );
}

/** `missingOnly`: the small ask on a home page, gone once both are there or it is put away. */
export default function WaysIn({ missingOnly = false, onAdded = null }) {
  const [ways, setWays] = useState(null);
  const [others, setOthers] = useState([]);
  const [adding, setAdding] = useState('');
  const [done, setDone] = useState('');
  const [away, setAway] = useState(() => {
    try {
      return globalThis.sessionStorage.getItem('ways-in-later') === '1';
    } catch {
      return false;
    }
  });
  const read = useCallback(async () => {
    const w = await myWaysIn(supabase);
    setWays(w);
    comeHome(supabase, w);
    alsoOnThisPhone(supabase).then(setOthers);
  }, []);
  useEffect(
    () =>
      onAuthChange((s) => {
        if (s) read();
        else setWays(null);
      }),
    [read]
  );
  if (!ways) return null;
  const missing = [!ways.email && 'email', !ways.phones.length && 'phone'].filter(Boolean);
  if (missingOnly && !done && (away || !missing.length)) return null;
  const added = (words) => {
    setAdding('');
    setDone(words);
    read().then(() => onAdded && onAdded());
  };
  const row = (kind, name, value) => (
    <div className="flex flex-wrap items-baseline justify-between gap-2 py-1">
      <span className="text-sm text-[#1A1815] break-words min-w-0">
        <b>{name}:</b> {value || 'not added yet'}
      </span>
      {!value && adding !== kind && (
        <button
          type="button"
          onClick={() => {
            setAdding(kind);
            setDone('');
          }}
          className={`${BTN} bg-white text-[#1A1815]`}
        >
          Add {kind === 'email' ? 'email' : 'phone'}
        </button>
      )}
    </div>
  );
  return (
    <section className="border border-[#E8E4DC] bg-white p-3" aria-label="How you sign in" data-testid="ways-in">
      <h3 className="text-base font-semibold text-[#1A1815]">
        {missingOnly ? `Add your ${missing[0] === 'phone' ? 'cell phone' : 'email'}` : 'How you sign in'}
      </h3>
      <p className="text-sm text-[#5A5751]">
        {missingOnly ? 'Then either one opens your account, and we can reach you both ways.' : 'Either one opens this same account.'}
      </p>
      {others
        .filter((o) => missing.includes(o.kind))
        .map((o) => (
          <p key={o.kind + o.ends} className="my-2 border-2 border-[#1A1815] p-2 text-base text-[#1A1815]" data-testid="also-you">
            {o.kind === 'phone' ? `An account with a phone ending in ${o.ends}` : `An account with the email ${o.ends}`} was opened on this phone too. If it is yours, add it below with its own{' '}
            {o.kind === 'phone' ? 'PIN' : 'password'} and the two become one.
          </p>
        ))}
      {row('email', 'Email', [ways.email, ...(ways.emails || [])].filter(Boolean).join(', '))}
      {row('phone', 'Cell phone', ways.phones.map(formatPhoneDisplay).join(', '))}
      {!missingOnly && ways.email && adding !== 'email' && (
        <button
          type="button"
          onClick={() => {
            setAdding('email');
            setDone('');
          }}
          className="text-sm underline min-h-[44px] text-[#5A5751] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
        >
          Add another email of mine
        </button>
      )}
      {adding && <AddForm key={adding} kind={adding} onAdded={added} />}
      {done && (
        <p role="status" className="text-sm text-[#5A6E3D] mt-2">
          {done}
        </p>
      )}
      {missingOnly && !adding && (
        <button
          type="button"
          className="text-sm underline min-h-[44px] text-[#5A5751] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#B85838]"
          onClick={() => {
            setAway(true);
            setDone('');
            try {
              globalThis.sessionStorage.setItem('ways-in-later', '1');
            } catch {
              /* private window */
            }
          }}
        >
          {done ? 'Close' : missing[0] === 'email' ? 'Not now, or I have no email' : 'Not now'}
        </button>
      )}
    </section>
  );
}
