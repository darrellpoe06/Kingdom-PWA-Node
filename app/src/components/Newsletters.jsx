// The newsletters read straight from Gmail (DR-2345). Darrell, 2026-12-24: "get it out of my
// Gmail inbox and open it and use it. And don't make me forward it." The NAS opens them
// (infra/nas-lesson-mail/lesson_mail.py); here a lesson steward turns each on or off, adds one,
// opens an issue, and can start a lesson from it. Anyone else sees nothing.
import React, { useCallback, useEffect, useState } from 'react';
import { supabase } from '../lib/supabase.js';
import { localWhen } from '../lib/local-when.js';

const BTN =
  'min-h-[44px] border border-[#1A1815] bg-white px-3 text-sm text-[#1A1815] disabled:border-[#C9C2B6] disabled:text-[#5A5751] focus:outline focus:outline-2 focus:outline-offset-2 focus:outline-[#1A1815]';
const FIELD = 'min-h-[44px] w-full border border-[#C9C2B6] bg-white px-2 text-base text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#1A1815]';
const FOLD = 'min-h-[44px] flex items-center cursor-pointer text-sm font-semibold text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#1A1815]';

export default function Newsletters({ client = supabase }) {
  const [senders, setSenders] = useState([]);
  const [issues, setIssues] = useState([]);
  const [open, setOpen] = useState({});
  const [say, setSay] = useState('');
  const [busy, setBusy] = useState('');
  const [add, setAdd] = useState({ address: '', name: '' });

  const load = useCallback(async () => {
    if (!client?.from) return;
    try {
      const s = await client.from('newsletter_senders').select('address, name, is_on').order('name');
      if (s.error || !Array.isArray(s.data)) return;
      const i = await client.from('newsletter_issues').select('id, address, subject, sent_at, lesson_row').order('sent_at', { ascending: false }).limit(40);
      setSenders(s.data);
      setIssues(Array.isArray(i.data) ? i.data : []);
      if (i.error) setSay('The issues could not be read just now. Your choices below still work.');
    } catch {
      /* not signed in to a steward's account, or no signal: the section stays away */
    }
  }, [client]);
  useEffect(() => {
    load();
  }, [load]);

  if (!senders.length) return null;
  const nameOf = (a) => senders.find((s) => s.address === a)?.name || a;

  async function call(fn, args, key, done) {
    setBusy(key);
    setSay('');
    let error;
    try {
      ({ error } = await client.rpc(fn, args));
    } catch (e) {
      error = e;
    }
    setBusy('');
    setSay(error ? `That did not save: ${error.message || 'no answer'}. Nothing was changed.` : done);
    if (!error) await load();
    return !error;
  }
  async function read(id) {
    if (open[id]) return;
    const { data, error } = await client.from('newsletter_issues').select('words').eq('id', id).maybeSingle();
    setOpen((o) => ({ ...o, [id]: error || !data ? 'This issue could not be opened just now.' : data.words }));
  }
  async function onAdd(e) {
    e.preventDefault();
    const address = add.address.trim().toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(address)) {
      setSay('Type the address the newsletter comes from, like news@example.com.');
      return;
    }
    if (await call('newsletter_say', { p_address: address, p_on: true, p_name: add.name || null }, 'add', `${add.name || address} is on.`))
      setAdd({ address: '', name: '' });
  }

  return (
    <section className="bg-white border border-[#E8E4DC] p-4 sm:p-5" aria-labelledby="newsletters-title" data-testid="newsletters">
      <h3 id="newsletters-title" className="text-base text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>
        Newsletters from your Gmail
      </h3>
      <p className="mt-1 text-sm text-[#5A5751]">
        No forwarding. A new issue from one that is on is opened and starts a lesson, up to three a day. What you send yourself still goes first.
      </p>
      <p role="status" className="mt-1 text-sm text-[#1A1815]">
        {say}
      </p>
      {issues.length === 0 ? (
        <p className="mt-2 text-sm text-[#1A1815]">No issue has been opened yet.</p>
      ) : (
        <ul className="mt-2 divide-y divide-[#E8E4DC]">
          {issues.map((i) => (
            <li key={i.id} className="py-1">
              <details onToggle={(e) => e.currentTarget.open && read(i.id)}>
                <summary className={FOLD}>
                  <span>
                    {i.subject}
                    <span className="block text-xs font-normal text-[#5A5751]">
                      {nameOf(i.address)}, {localWhen(i.sent_at)}
                      {i.lesson_row ? '. Sent to become a lesson' : ''}
                    </span>
                  </span>
                </summary>
                <p className="whitespace-pre-wrap text-sm text-[#1A1815]">{open[i.id] || 'Opening…'}</p>
                {!i.lesson_row && (
                  <button
                    type="button"
                    className={`${BTN} my-2`}
                    disabled={busy === i.id}
                    onClick={() => call('newsletter_to_lesson', { p_issue: i.id }, i.id, 'Sent to become a lesson.')}
                  >
                    Make a lesson of it
                  </button>
                )}
              </details>
            </li>
          ))}
        </ul>
      )}
      <details className="mt-2">
        <summary className={FOLD}>
          Which newsletters are read ({senders.filter((s) => s.is_on).length} of {senders.length} on)
        </summary>
        <ul>
          {senders.map((s) => (
            <li key={s.address} className="flex min-h-[44px] items-center justify-between gap-2 border-t border-[#E8E4DC] py-1 text-sm text-[#1A1815]">
              <span className="min-w-0 break-words">
                {s.name}
                <span className="block text-xs text-[#5A5751]">{s.address}</span>
              </span>
              <button
                type="button"
                aria-pressed={s.is_on}
                aria-label={`${s.name}: ${s.is_on ? 'on, press to turn off' : 'off, press to turn on'}`}
                className={BTN}
                disabled={busy === s.address}
                onClick={() =>
                  call('newsletter_say', { p_address: s.address, p_on: !s.is_on, p_name: null }, s.address, `${s.name} is ${s.is_on ? 'off' : 'on'}.`)
                }
              >
                {s.is_on ? 'On' : 'Off'}
              </button>
            </li>
          ))}
        </ul>
        <form onSubmit={onAdd} className="mt-3 grid gap-2 sm:grid-cols-2">
          <label className="text-sm text-[#1A1815]">
            The address it comes from
            <input type="email" className={FIELD} value={add.address} onChange={(e) => setAdd({ ...add, address: e.target.value })} />
          </label>
          <label className="text-sm text-[#1A1815]">
            Its name
            <input className={FIELD} value={add.name} onChange={(e) => setAdd({ ...add, name: e.target.value })} />
          </label>
          <button type="submit" className={BTN} disabled={busy === 'add'}>
            Add this newsletter
          </button>
        </form>
      </details>
    </section>
  );
}
