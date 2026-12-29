// Everything we keep to reach a tenant, in one place, and an owner changes any of it (DR-2497).
//
// Darrell, 2026-12-28: "Why can't I edit her information?!!!!!!!", "Edit!!!!!!!!!!!", "All contact information!!!!!!!"
import React, { useEffect, useState } from 'react';
import { MAIN, FIELD } from './NasShelf.jsx';
import { CONTACT_FIELDS } from './tenant-form.js';

const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const whole = (e) => !e || /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(e);
const trim = (v) => String(v ?? '').trim();

export default function EditTenant({ tenancy, patch, io, done }) {
  const was = { name: trim(tenancy.tenant_name), phone: trim(tenancy.tenant_phone), email: trim(tenancy.tenant_email) };
  const [who, setWho] = useState(was);
  const [had, setHad] = useState(null); // what is on file besides those three; null until it is read
  const [more, setMore] = useState({});
  const [why, setWhy] = useState('');
  const [busy, setBusy] = useState(false);
  useEffect(() => {
    let here = true;
    Promise.resolve(io.loadTenantRecord?.(tenancy.id)).then((r) => {
      if (!here) return;
      if (r?.ok) {
        setHad(r.details || {});
        setMore(r.details || {});
      } else setWhy('The rest of their contact information could not be read just now, so only these three can be changed.');
    });
    return () => {
      here = false;
    };
  }, [tenancy.id, io]);
  const main = ['name', 'phone', 'email'].some((k) => trim(who[k]) !== was[k]);
  const changed = had ? CONTACT_FIELDS.filter((f) => trim(more[f.key]) !== trim(had[f.key])).map((f) => f.key) : [];
  const bad = !whole(trim(who.email)) || !whole(trim(more.otherEmail));
  const save = async () => {
    setBusy(true);
    const did = [];
    let r = { ok: true };
    if (main) {
      r = await patch(
        { tenant_name: trim(who.name), tenant_phone: trim(who.phone) || null, tenant_email: trim(who.email).toLowerCase() || null },
        'their name, cell or email was corrected.'
      );
      if (r?.ok) did.push('their name, cell and email');
    }
    if (r?.ok && changed.length) {
      r = await io.saveTenancyDetails(tenancy.id, Object.fromEntries(changed.map((k) => [k, more[k] ?? ''])));
      if (r?.ok) did.push('the rest of their contact information');
    }
    setBusy(false);
    if (r?.ok) done(`Saved ${did.join(' and ')}.`);
    else
      setWhy(
        `${did.length ? `Saved ${did.join(' and ')}. The rest was not saved` : 'Not saved'}: ${r?.reason || 'the server could not be reached'}. What you typed is still here.`
      );
  };
  const box = (value, set, type = 'text') => ({
    className: FIELD,
    maxLength: 400,
    value,
    onChange: (e) => set(e.target.value),
    ...(type === 'textarea' ? { rows: 2 } : { type, autoCapitalize: type === 'email' ? 'none' : undefined }),
  });
  return (
    <div className="mt-3 grid gap-2 sm:grid-cols-2" data-testid="edit-tenant">
      <label className={SMALL}>
        Their whole name
        <input data-testid="who-name" {...box(who.name, (v) => setWho({ ...who, name: v }))} />
      </label>
      <label className={SMALL}>
        Cell phone
        <input data-testid="who-phone" {...box(who.phone, (v) => setWho({ ...who, phone: v }), 'tel')} />
      </label>
      <label className={SMALL}>
        Email
        <input data-testid="who-email" {...box(who.email, (v) => setWho({ ...who, email: v }), 'email')} />
      </label>
      <p className={`${SMALL} self-end`}>They get into this home by signing in with this cell or this email.</p>
      {had &&
        CONTACT_FIELDS.map((f) => {
          const Tag = f.type === 'textarea' ? 'textarea' : 'input';
          return (
            <label key={f.key} className={SMALL}>
              {f.label}
              <Tag data-testid={`who-${f.key}`} {...box(more[f.key] || '', (v) => setMore({ ...more, [f.key]: v }), f.type)} />
            </label>
          );
        })}
      <button
        type="button"
        className={`${MAIN} focus:outline focus:outline-2`}
        disabled={busy || bad || !trim(who.name) || !(main || changed.length)}
        data-testid="who-save"
        onClick={save}
      >
        {busy ? 'Saving\u2026' : 'Save'}
      </button>
      {bad && <p className="text-sm text-[#8C2F2F]">An email does not look whole yet.</p>}
      {why && (
        <p role="status" className="text-sm text-[#8C2F2F]">
          {why}
        </p>
      )}
    </div>
  );
}
