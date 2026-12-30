// One form for a person, the same wherever they are listed: first name, last name, cell phone, email (DR-2482, DR-2488).
import React, { useState } from 'react';
import { formatPhone } from '../lib/member-contact.js';
import { phoneLoginEmail } from '../lib/supabase.js';
import { splitName } from '../lib/person-name.js';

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

/** Everything the owner may write about a person, always all of it: name, cell and email (DR-2473, DR-2482). Open by itself while there is no name. */
export default function PersonDetails({ person, onSave, onClose = null, startOpen = false }) {
  const had = { ...splitName(person.named ? person.name : ''), cell: person.phones[0] ? formatPhone(person.phones[0]) : '', email: person.email || '' };
  const [open, setOpen] = useState(startOpen || !person.named);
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
      {(person.named || onClose) && <Btn onClick={() => (onClose ? onClose() : setOpen(false))}>Cancel</Btn>}
    </form>
  );
}
