// What a tenant told us, when they told us, and a button to change it (DR-2503).
//
// Darrell, 2026-12-28: "Make sure a tenant can update their data as well... And also, so they can see what they told us, when
// they told us... I'm not trying to have them see too much." So: their own answers and their own changes, with the day. What an
// owner or a manager wrote in the history is not listed here. The name, the address, the lease and the rent stay as they are above.
import React, { useCallback, useEffect, useState } from 'react';
import { MAIN, PLAIN, FIELD } from './NasShelf.jsx';
import { CONTACT_FIELDS, DETAIL_SECTIONS, changeLines } from './tenant-form.js';
import { changeHowToReachMe, loadRecordChanges, loadTenantRecord, saveTenancyDetails } from './tenant-form-cloud.js';
import { formatPhone } from '../../lib/member-contact.js';

const CLOUD = Object.freeze({ loadTenantRecord, loadRecordChanges, changeHowToReachMe, saveTenancyDetails });
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const trim = (v) => String(v ?? '').trim();
const digits = (v) =>
  trim(v)
    .replace(/\D/g, '')
    .replace(/^1(?=\d{10}$)/, '');
const whole = (e) => !e || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
const REACH = [
  { key: 'cell', label: 'My cell phone', type: 'tel' },
  { key: 'email', label: 'My email', type: 'email' },
];
const asked = new Set(DETAIL_SECTIONS.flatMap((s) => s.fields.map((f) => f.key)));
/** Every question, once: how to reach them first, then the form they already know. */
const SECTIONS = [{ title: 'How we reach you', fields: [...REACH, ...CONTACT_FIELDS.filter((f) => !asked.has(f.key))] }, ...DETAIL_SECTIONS];
const when = (at) => new Date(at).toLocaleString('en-US', { dateStyle: 'medium', timeStyle: 'short' });

function Box({ field, value, onChange }) {
  const common = { className: FIELD, value: value || '', 'data-testid': `mine-${field.key}`, onChange: (e) => onChange(e.target.value) };
  return (
    <label className={SMALL}>
      {field.label}
      {field.type === 'select' ? (
        <select {...common}>
          <option value="">Choose one</option>
          {field.options.map((o) => (
            <option key={o}>{o}</option>
          ))}
        </select>
      ) : field.type === 'textarea' ? (
        <textarea rows={2} maxLength={400} placeholder={field.placeholder} {...common} />
      ) : (
        <input type={field.type} inputMode={field.inputMode} maxLength={400} placeholder={field.placeholder} {...common} />
      )}
    </label>
  );
}

export default function MyInformation({ tenancy, look = false, onChanged = () => {}, io = CLOUD }) {
  const [had, setHad] = useState(null);
  const [told, setTold] = useState([]);
  const [v, setV] = useState({});
  const [open, setOpen] = useState(false);
  const [busy, setBusy] = useState(false);
  const [sure, setSure] = useState(false);
  const [said, setSaid] = useState('');
  const [bad, setBad] = useState('');
  const { id, tenant_phone: cell, tenant_email: email } = tenancy;
  const read = useCallback(async () => {
    const [r, c] = await Promise.all([io.loadTenantRecord(id), io.loadRecordChanges(id)]);
    if (!r?.ok || !c?.ok) return setBad('Your information could not be read just now. Nothing is lost. Close the app and open it again.');
    setBad('');
    setHad(r.details || {});
    setTold(changeLines(c.changes.filter((x) => x.by_role === 'tenant')));
    return true;
  }, [id, io]);
  useEffect(() => {
    read();
  }, [read]);
  const now = { ...(had || {}), cell: formatPhone(cell) || trim(cell), email: trim(email) };
  const start = () => {
    setV(now);
    setSaid('');
    setBad('');
    setOpen(true);
  };
  const reach = digits(v.cell) !== digits(now.cell) || trim(v.email).toLowerCase() !== now.email.toLowerCase();
  const answers = SECTIONS.flatMap((s) => s.fields.map((f) => f.key)).filter((k) => k !== 'cell' && k !== 'email' && trim(v[k]) !== trim(now[k]));
  const wrong = !open
    ? ''
    : (now.cell && !digits(v.cell)) || (digits(v.cell) && digits(v.cell).length !== 10)
      ? 'A cell phone has 10 digits.'
      : (now.email && !trim(v.email)) || !whole(trim(v.email)) || !whole(trim(v.otherEmail))
        ? 'An email does not look whole yet.'
        : '';
  const save = async () => {
    // How we reach them is read back once before it is saved: a wrong digit is easy to type and hard to notice.
    if (reach && !sure) {
      setSure(true);
      return;
    }
    setSure(false);
    setBusy(true);
    let r = reach ? await io.changeHowToReachMe(id, digits(v.cell), trim(v.email)) : { ok: true };
    if (r?.ok && answers.length) r = await io.saveTenancyDetails(id, Object.fromEntries(answers.map((k) => [k, v[k] ?? ''])));
    if (!r?.ok) {
      setBusy(false);
      setBad('That did not save. What you typed is still here. Check your signal and press Save again.');
      return;
    }
    await read();
    setBusy(false);
    setOpen(false);
    setSaid('Saved. Thank you.');
    onChanged();
  };
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="my-information">
      <h3 className="text-[0.625rem] uppercase tracking-[0.25em] font-semibold text-[#2F5D50] mb-2">My information</h3>
      {had && !open && (
        <>
          {SECTIONS.map((s) => {
            const have = s.fields.filter((f) => trim(now[f.key]));
            return have.length ? (
              <div key={s.title} className="mb-2">
                <p className="text-xs font-semibold text-[#1A1815]">{s.title}</p>
                <dl className="text-sm">
                  {have.map((f) => (
                    <div key={f.key} className="border-t border-[#F0EDE6] py-1">
                      <dt className="text-xs text-[#5A5751]">{f.label}</dt>
                      <dd className="text-[#1A1815] break-words">{now[f.key]}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            ) : null;
          })}
          {!look && (
            <button type="button" className={`${MAIN} focus:outline focus:outline-2`} onClick={start} data-testid="update-my-information">
              Update my information
            </button>
          )}
          <p className={`${SMALL} mt-2`}>If your name changes, send us a message, because it is on your lease.</p>
          <details className="mt-1 text-sm" data-testid="what-i-told-you">
            <summary className="cursor-pointer min-h-[44px] flex items-center text-[#1A1815] focus:outline focus:outline-2">What I told you, and when</summary>
            {told.length ? (
              <ul>
                {told.map((c) => (
                  <li key={c.id} className="border-t border-[#F0EDE6] py-1 text-[#1A1815] break-words">
                    <span className="block text-xs text-[#5A5751]">{when(c.at)}</span>
                    {c.lines.length
                      ? c.lines.map((l) => (
                          <span key={l} className="block">
                            {l}
                          </span>
                        ))
                      : 'You checked it. Nothing had changed.'}
                  </li>
                ))}
              </ul>
            ) : (
              <p className="text-[#5A5751]">Nothing yet. What you save here is kept with its day.</p>
            )}
            <p className={`${SMALL} mt-1`}>Your messages, repairs, papers and pictures are in one list below, each with its day.</p>
          </details>
        </>
      )}
      {open && (
        <div data-testid="my-information-form">
          {SECTIONS.map((s) => (
            <fieldset key={s.title} className="mb-3 grid gap-2 sm:grid-cols-2">
              <legend className="text-xs font-semibold text-[#2F5D50] mb-1">{s.title}</legend>
              {s.fields.map((f) => (
                <Box key={f.key} field={f} value={v[f.key]} onChange={(x) => {
                  setSure(false);
                  setV((p) => ({ ...p, [f.key]: x }));
                }} />
              ))}
            </fieldset>
          ))}
          <p className={SMALL}>Your cell and email here are how we reach you. You still sign in the same way as before.</p>
          {sure && (
            <p role="status" className="text-sm font-semibold text-[#1A1815] my-2 break-words" data-testid="is-this-right">
              Is this right? {[digits(v.cell) !== digits(now.cell) && `Cell phone ${formatPhone(digits(v.cell))}`, trim(v.email).toLowerCase() !== now.email.toLowerCase() && `Email ${trim(v.email)}`].filter(Boolean).join('. ')}
            </p>
          )}
          {wrong && <p className="text-sm text-[#8C2F2F]">{wrong}</p>}
          <div className="flex flex-wrap gap-2 mt-2">
            <button
              type="button"
              className={`${MAIN} focus:outline focus:outline-2`}
              disabled={busy || Boolean(wrong) || !(reach || answers.length)}
              onClick={save}
              data-testid="save-my-information"
            >
              {busy ? 'Saving\u2026' : sure ? 'Yes, save it' : 'Save'}
            </button>
            <button type="button" className={PLAIN} onClick={() => setOpen(false)}>
              Cancel
            </button>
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
