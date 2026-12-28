// Who lives here, their number, and what is really happening (DR-2320).
//
// Darrell, 2026-12-24: "He's not moving out. We just want him to be the tenant
// that's existing in there... every situation that's possible should be available...
// when our manager has to call him because he's late, she's got his number."
import React, { useEffect, useState } from 'react';
import { PLAIN, MAIN, FIELD } from './NasShelf.jsx';
import { CLOUD } from './who-lives-here-cloud.js';
import { smsHref } from '../../lib/dispatch.js';
import { formatPhone } from '../../lib/member-contact.js';
import { localToday } from '../../lib/giving-records.js';
import { sayDate } from './document-defaults.js';
import { DeleteTenant } from './OwnerDeletes.jsx';

const CARD = 'bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const first = (n) =>
  String(n || '')
    .trim()
    .split(/\s+/)[0];

/** Somebody is named on this home, and nobody has said they left. */
export const livesHere = (t) => Boolean(t && String(t.tenant_name || '').trim() && t.status !== 'ended');

export default function WhoLivesHere({ tenancy, rental = null, owner = false, go = () => {}, onChanged = () => {}, io = CLOUD, today = localToday() }) {
  const [open, setOpen] = useState('');
  const [day, setDay] = useState('');
  const [who, setWho] = useState({ name: '', phone: '', email: '' });
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const [undo, setUndo] = useState(null);
  const [leaving, setLeaving] = useState(null);
  const tid = tenancy?.id || null;
  useEffect(() => {
    let here = true;
    setLeaving(null);
    if (tid) Promise.resolve(io.leavingDay?.(tid)).then((d) => here && setLeaving(d || null));
    return () => {
      here = false;
    };
  }, [tid, io]);
  const name = String(tenancy?.tenant_name || '').trim();
  const save = async (go1, words, back = null) => {
    setBusy(true);
    const r = await go1();
    setBusy(false);
    setSaid(r?.ok ? words : `Not saved: ${r?.reason || 'the server could not be reached'}. Nothing changed.`);
    if (!r?.ok) return;
    setOpen('');
    setUndo(() => back); // a function kept, not run
    onChanged();
  };
  const patch = (p, summary) => io.updateTenancy(tenancy.id, p, { summary, instanceId: tenancy.instance_id });
  const status = said && (
    <p role="status" className="text-sm text-[#1A1815] mt-2">
      {said}{' '}
      {undo && (
        <button type="button" className={PLAIN} disabled={busy} data-testid="still-lives-here" onClick={undo}>
          That was a mistake. They still live here
        </button>
      )}
    </p>
  );
  if (!livesHere(tenancy))
    return (
      <section className={CARD} data-testid="who-lives-here">
        <p className="text-sm text-[#1A1815]">Nobody is written down as living here.</p>
        {owner && (
          <button type="button" className={`${PLAIN} mt-2`} onClick={() => go('applications')}>
            Say who lives here
          </button>
        )}
        {status}
      </section>
    );
  const phone = String(tenancy.tenant_phone || '').trim();
  const email = String(tenancy.tenant_email || '').trim();
  const badEmail = who.email.trim() !== '' && !/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(who.email.trim());
  const gone = () => {
    const was = { status: tenancy.status, lease_end: tenancy.lease_end || null, moving_out_on: leaving };
    const home = { status: rental?.status, tenant_name: rental?.tenant_name ?? null };
    const back = () =>
      save(async () => {
        const r = await patch(was, `it was written down by mistake that ${name} moved out. They still live here.`);
        if (r?.ok && rental?.id) await io.updateRental(rental.id, home, { summary: `${name} still lives here` });
        return r;
      }, `${name} lives here, as before.`);
    save(
      async () => {
        const r = await patch({ status: 'ended', lease_end: day, moving_out_on: null }, `${name} moved out on ${sayDate(day)}.`);
        if (r?.ok && rental?.id) await io.updateRental(rental.id, { status: 'vacant', tenant_name: null }, { summary: `${name} moved out on ${sayDate(day)}` });
        return r;
      },
      `Written down: ${name} moved out on ${sayDate(day)}. Their history stays on this home.`,
      back
    );
  };
  const toggle = (id) => {
    setOpen(open === id ? '' : id);
    setSaid('');
    setUndo(null);
    setDay('');
    setWho({ name, phone, email });
  };
  return (
    <section className={CARD} data-testid="who-lives-here">
      <p className="text-[0.9375rem] text-[#1A1815]">
        <strong>{name}</strong> lives here.
        {Number(tenancy.monthly_rent) > 0 ? ` $${Number(tenancy.monthly_rent).toLocaleString('en-US')} a month.` : ' The rent is not written down.'}
      </p>
      {leaving && (
        <p className="text-sm font-semibold text-[#1A1815]" data-testid="leaving">
          They said they are moving out on {sayDate(leaving)}. They live here until you say they have gone.
        </p>
      )}
      <p className="text-sm text-[#1A1815]" data-testid="their-number">
        {phone ? (
          <>
            <a className="underline inline-flex items-center min-h-[44px] mr-4 text-[#2F5D50] focus:outline focus:outline-2" href={`tel:${phone}`}>
              Call {formatPhone(phone) || phone}
            </a>
            <a
              className="underline inline-flex items-center min-h-[44px] text-[#2F5D50] focus:outline focus:outline-2"
              href={smsHref(phone, `Hi ${first(name)}, this is Poe Properties. `)}
            >
              Text them
            </a>
          </>
        ) : (
          'No phone number is written down.'
        )}
      </p>
      <p className="text-sm text-[#1A1815] break-words" data-testid="who-email-shown">
        {email ? (
          <a className="underline inline-flex items-center min-h-[44px] text-[#2F5D50] focus:outline focus:outline-2" href={`mailto:${email}`}>
            {email}
          </a>
        ) : (
          'No email is written down.'
        )}
      </p>
      <div className="flex flex-wrap gap-2 mt-2">
        {owner && (
          <button type="button" className={PLAIN} aria-expanded={open === 'who'} data-testid="change-who" onClick={() => toggle('who')}>
            Edit name, cell or email
          </button>
        )}
        <button type="button" className={PLAIN} onClick={() => go('rent')}>
          They paid, or they are late
        </button>
        <button type="button" className={PLAIN} onClick={() => go('board')}>
          Something is broken
        </button>
        {owner && (
          <>
            <button type="button" className={PLAIN} onClick={() => go('documents')}>
              A paper: lease, renewal, notice
            </button>
            {leaving ? (
              <button
                type="button"
                className={PLAIN}
                disabled={busy}
                data-testid="staying"
                onClick={() =>
                  save(async () => {
                    const r = await patch({ moving_out_on: null }, `${name} is staying.`);
                    if (r?.ok) setLeaving(null);
                    return r;
                  }, `Written down: ${name} is staying.`)
                }
              >
                They are staying after all
              </button>
            ) : (
              <button type="button" className={PLAIN} aria-expanded={open === 'leaving'} data-testid="told-us" onClick={() => toggle('leaving')}>
                They told us they are leaving
              </button>
            )}
            <button type="button" className={PLAIN} aria-expanded={open === 'gone'} data-testid="have-gone" onClick={() => toggle('gone')}>
              They have moved out
            </button>
          </>
        )}
      </div>
      {open === 'who' && (
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <label className={SMALL}>
            Their whole name
            <input className={FIELD} value={who.name} data-testid="who-name" onChange={(e) => setWho({ ...who, name: e.target.value })} />
          </label>
          <label className={SMALL}>
            Cell phone
            <input className={FIELD} type="tel" value={who.phone} data-testid="who-phone" onChange={(e) => setWho({ ...who, phone: e.target.value })} />
          </label>
          <label className={SMALL}>
            Email
            <input className={FIELD} type="email" autoCapitalize="none" value={who.email} data-testid="who-email" onChange={(e) => setWho({ ...who, email: e.target.value })} />
          </label>
          <p className={`${SMALL} self-end`}>They get into this home by signing in with this cell or this email.</p>
          <button
            type="button"
            className={MAIN}
            disabled={busy || !who.name.trim() || badEmail || (who.name.trim() === name && who.phone.trim() === phone && who.email.trim() === email)}
            data-testid="who-save"
            onClick={() =>
              save(
                () => patch({ tenant_name: who.name.trim(), tenant_phone: who.phone.trim() || null, tenant_email: who.email.trim().toLowerCase() || null }, 'their name, cell or email was corrected.'),
                'Saved. Nothing else changed.'
              )
            }
          >
            Save
          </button>
          {badEmail && <p className="text-sm text-[#8C2F2F]">That email does not look whole yet.</p>}
        </div>
      )}
      {(open === 'leaving' || open === 'gone') && (
        <div className="mt-3" data-testid="say-the-day">
          <label className={SMALL}>
            {open === 'gone' ? 'The day they moved out' : 'The day they said they are leaving'}
            <input
              className={FIELD}
              type="date"
              value={day}
              {...(open === 'gone' ? { max: today } : { min: today })}
              data-testid="the-day"
              onChange={(e) => setDay(e.target.value)}
            />
          </label>
          <p className={`${SMALL} my-2`}>
            {open === 'gone' ? 'This ends their time on this home from that day.' : 'They stay the tenant until you say they have gone.'}
          </p>
          <button
            type="button"
            className={MAIN}
            disabled={busy || !day}
            data-testid="say-it"
            onClick={
              open === 'gone'
                ? gone
                : () =>
                    save(
                      async () => {
                        const r = await patch({ moving_out_on: day }, `${name} said they are moving out on ${sayDate(day)}.`);
                        if (r?.ok) setLeaving(day);
                        return r;
                      },
                      `Written down: ${name} is leaving on ${sayDate(day)}.`
                    )
            }
          >
            {!day
              ? 'Choose the day first'
              : open === 'gone'
                ? `Yes, ${name} moved out on ${sayDate(day)}`
                : `Write down that ${name} is leaving on ${sayDate(day)}`}
          </button>
        </div>
      )}
      {status}
      {owner && <DeleteTenant tenancy={tenancy} livesHere onGone={onChanged} />}
    </section>
  );
}
