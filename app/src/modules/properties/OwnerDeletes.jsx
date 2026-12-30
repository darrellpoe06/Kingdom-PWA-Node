// The owner's way to delete a tenant for good, and the list of who was put out or deleted
// (DR-2396). Drawn for an owner only; the database refuses anybody else.
import React, { useEffect, useState } from 'react';
import { PLAIN, FIELD } from './NasShelf.jsx';
import * as cloud from './owner-deletes.js';
import { sameName, BACKUPS_KEPT } from './application-record.js';

const GONE = 'px-3 py-2 min-h-[44px] text-sm border bg-[#8C2F2F] text-white border-[#8C2F2F] disabled:opacity-40 focus:outline focus:outline-2';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';

export function DeleteTenant({ tenancy, livesHere = false, onGone = () => {}, ops = cloud }) {
  const [step, setStep] = useState(''); // '' | 'ask' | 'test' | 'real'
  const [name, setName] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const who = String(tenancy?.tenant_name || '').trim();
  if (!tenancy?.id || !who || who === cloud.A_FORMER_TENANT) return said ? <p role="status">{said}</p> : null;
  const go = async () => {
    setBusy(true);
    const r = await ops.deleteTenant(tenancy.id, { test: step === 'test', name });
    setBusy(false);
    if (!r.ok) {
      setSaid(`Not deleted: ${r.reason}.`);
      return;
    }
    setStep('');
    setSaid(`${who}: deleted for good.`);
    onGone();
  };
  const close = () => {
    setStep('');
    setName('');
    setSaid('');
  };
  if (!step)
    return (
      <div className="mt-3">
        <button type="button" className={PLAIN} data-testid="delete-tenant" onClick={() => setStep('ask')}>
          Delete {who} for good
        </button>
        {said && (
          <p role="status" className="text-sm text-[#1A1815] mt-1">
            {said}
          </p>
        )}
      </div>
    );
  return (
    <div className="mt-3 border border-[#8C2F2F] p-3 text-sm text-[#1A1815] space-y-2" data-testid="delete-tenant-ask">
      <p className="font-semibold">Delete {who} for good?</p>
      {livesHere && <p>They are written down as living here. If they only moved out, use “They have moved out” instead. That keeps their record.</p>}
      {step === 'ask' && (
        <div className="flex flex-wrap gap-2">
          <button type="button" className={PLAIN} onClick={() => setStep('test')}>
            It was a test
          </button>
          <button type="button" className={PLAIN} onClick={() => setStep('real')}>
            It was a real person
          </button>
        </div>
      )}
      {step === 'test' && <p>Everything under this name goes: the rent, the repairs, the messages, the papers and their sign-in.</p>}
      {step === 'real' && (
        <>
          <p>
            Their name, phone, messages, papers, notes, household and sign-in go. The rent amounts and the repairs stay with the home, under “
            {cloud.A_FORMER_TENANT}”, for your taxes and the home’s history. What is already in your books stays there.
          </p>
          <p>The IRS generally wants records kept at least three years. A lease or a letter you may need, save a copy first.</p>
          <label className={SMALL}>
            Type their name to delete it
            <input className={FIELD} value={name} autoComplete="off" data-testid="delete-tenant-name" onChange={(e) => setName(e.target.value)} />
          </label>
        </>
      )}
      <p className={SMALL}>
        It cannot be undone. The last {BACKUPS_KEPT} nightly backups still hold it until they are replaced. That it was done is written down.
      </p>
      <div className="flex flex-wrap gap-2">
        {step !== 'ask' && (
          <button type="button" className={GONE} disabled={busy || (step === 'real' && !sameName(name, who))} data-testid="delete-tenant-yes" onClick={go}>
            {busy ? 'Deleting…' : 'Yes, delete for good'}
          </button>
        )}
        <button type="button" className={PLAIN} disabled={busy} onClick={close}>
          Keep it
        </button>
      </div>
      {said && (
        <p role="alert" className="text-[#8C2F2F]">
          {said}
        </p>
      )}
    </div>
  );
}

export function PutOutLog({ instanceId, ops = cloud }) {
  const [got, setGot] = useState(null);
  useEffect(() => {
    let on = true;
    ops.loadPutOutLog(instanceId).then((r) => on && setGot(r));
    return () => {
      on = false;
    };
  }, [instanceId, ops]);
  return (
    <section className="bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3" data-testid="put-out-log">
      <h3 className="text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2">Who was put out, and what was deleted</h3>
      <p className={SMALL}>
        Only an owner or an admin can put somebody out or delete for good, and only they see this. Nobody can change it. A deleted person’s name is not kept.
      </p>
      {!got ? (
        <p className={`${SMALL} mt-2`}>Reading&hellip;</p>
      ) : !got.ok ? (
        <p className="text-sm text-[#8C2F2F] mt-2">This could not be read: {got.reason}.</p>
      ) : !got.data?.length ? (
        <p className={`${SMALL} mt-2`}>Nothing yet. It starts on the day this was turned on.</p>
      ) : (
        <ul className="mt-2">
          {got.data.map((r) => (
            <li key={r.id} className="border-t border-[#E8E4DC] py-2 text-sm text-[#1A1815]">
              {cloud.saysWhat(r)}
              <span className={`block ${SMALL}`}>
                {new Date(r.at).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: 'numeric', minute: '2-digit' })}
                {r.by_name ? `, by ${r.by_name}` : ''}
              </span>
            </li>
          ))}
        </ul>
      )}
    </section>
  );
}
