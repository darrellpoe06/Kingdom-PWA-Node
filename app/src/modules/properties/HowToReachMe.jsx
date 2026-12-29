// Somebody who lives with the tenant keeps their own cell and email here (DR-2517). They see their own, and nobody else's.
import React, { useCallback, useEffect, useState } from 'react';
import { MAIN, PLAIN, FIELD } from './NasShelf.jsx';
import { formatPhone } from '../../lib/member-contact.js';
import { whatWeHave } from '../../lib/what-we-have.js';
import { loadMyWays, tellThemHowToReachMe } from './household-cloud.js';

const CLOUD = Object.freeze({ loadMyWays, tellThemHowToReachMe, whatWeHave });
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const digits = (v) =>
  String(v || '')
    .replace(/\D/g, '')
    .replace(/^1(?=\d{10}$)/, '');
const when = (at) => new Date(at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

export default function HowToReachMe({ tenancyId, look = false, io = CLOUD }) {
  const [told, setTold] = useState(null);
  const [v, setV] = useState({ cell: '', email: '' });
  const [open, setOpen] = useState(false);
  const [sure, setSure] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const [bad, setBad] = useState('');
  const read = useCallback(async () => {
    const got = await io.loadMyWays(tenancyId);
    setBad(got ? '' : 'This could not be read just now. Nothing is lost. Close the app and open it again.');
    if (got) setTold(got);
  }, [io, tenancyId]);
  useEffect(() => {
    read();
  }, [read]);
  const now = told?.[0] || { phone: '', email: '' };
  const start = async () => {
    setSaid('');
    // The first time, the boxes hold what they signed up with; it is theirs to change.
    const mine = told?.length ? null : await io.whatWeHave({ cell: true }).catch(() => null);
    setV({ cell: formatPhone(now.phone) || mine?.cell || '', email: now.email || mine?.email || '' });
    setSure(false);
    setOpen(true);
  };
  const cell = digits(v.cell);
  const mail = v.email.trim().toLowerCase();
  const wrong =
    (cell && cell.length !== 10) || (now.phone && !cell)
      ? 'A cell phone has 10 digits.'
      : (mail && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(mail)) || (now.email && !mail)
        ? 'The email does not look whole yet.'
        : '';
  const same = cell === now.phone && mail === now.email;
  const save = async () => {
    if (!sure) return setSure(true);
    setSure(false);
    setBusy(true);
    const r = await io.tellThemHowToReachMe(tenancyId, cell, mail);
    setBusy(false);
    if (!r.ok) return setBad('That did not save. What you typed is still here. Check your signal and press Save again.');
    setOpen(false);
    setSaid('Saved. Thank you.');
    return read();
  };
  const box = (key, label, type) => (
    <label className={SMALL}>
      {label}
      <input
        type={type}
        maxLength={200}
        className={FIELD}
        value={v[key]}
        data-testid={`my-${key}`}
        onChange={(e) => {
          setSure(false);
          setV({ ...v, [key]: e.target.value });
        }}
      />
    </label>
  );
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="how-to-reach-me">
      <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50] mb-2">How we reach you</h3>
      {told && !open && (
        <>
          <p className="text-sm text-[#1A1815] break-words">
            {[formatPhone(now.phone), now.email].filter(Boolean).join(' · ') || 'We do not have your cell or email yet.'}
          </p>
          {!look && (
            <button type="button" className={`${MAIN} mt-2 focus:outline focus:outline-2`} onClick={start} data-testid="change-how-to-reach-me">
              {told.length ? 'Change it' : 'Add my cell and email'}
            </button>
          )}
          {told.length > 0 && (
            <details className="mt-1 text-sm">
              <summary className="cursor-pointer min-h-[44px] flex items-center text-[#1A1815] focus:outline focus:outline-2">
                What I told you, and when
              </summary>
              <ul>
                {told.map((t) => (
                  <li key={t.at} className="border-t border-[#F0EDE6] py-1 text-[#1A1815] break-words">
                    <span className="block text-xs text-[#5A5751]">{when(t.at)}</span>
                    {[formatPhone(t.phone), t.email].filter(Boolean).join(' · ')}
                  </li>
                ))}
              </ul>
            </details>
          )}
        </>
      )}
      {open && (
        <div className="grid gap-2 sm:grid-cols-2">
          {box('cell', 'My cell phone', 'tel')}
          {box('email', 'My email', 'email')}
          <div className="sm:col-span-2">
            <p className={SMALL}>You still sign in the same way as before. The people who run your home see this. The others in your home do not.</p>
            {sure && (
              <p role="status" className="text-sm font-semibold text-[#1A1815] my-2 break-words">
                Is this right? {[formatPhone(cell), mail].filter(Boolean).join(' · ')}
              </p>
            )}
            {wrong && <p className="text-sm text-[#8C2F2F]">{wrong}</p>}
            <div className="flex flex-wrap gap-2 mt-2">
              <button
                type="button"
                className={`${MAIN} focus:outline focus:outline-2`}
                disabled={busy || Boolean(wrong) || same || !(cell || mail)}
                onClick={save}
                data-testid="save-how-to-reach-me"
              >
                {busy ? 'Saving\u2026' : sure ? 'Yes, save it' : 'Save'}
              </button>
              <button type="button" className={PLAIN} onClick={() => setOpen(false)}>
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
      {said && (
        <p role="status" className="text-sm text-[#2F5D50] mt-2">
          {said}
        </p>
      )}
      {bad && (
        <p role="alert" className="text-sm text-[#8C2F2F] mt-2">
          {bad}
        </p>
      )}
    </section>
  );
}
