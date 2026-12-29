// The 1099 worker's form, on their own phone or filled in for them by an owner; and what is ready, for the owner (DR-2491).
// Every box can be left and come back to. Nothing waits on it.
import React, { useCallback, useEffect, useState } from 'react';
import { MAIN, PLAIN, FIELD } from './NasShelf.jsx';
import { AGREEMENT, GROUPS, WORKER_OPS, changed, readyFor } from './worker-info.js';
import { LINKS, daySaid } from './worker-year.js';
import { localToday } from '../../lib/giving-records.js';

const CARD = 'bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const RING = 'focus:outline focus:outline-2';

function Field({ f, value, onChange }) {
  if (f.many) {
    const on = Array.isArray(value) ? value : [];
    return (
      <fieldset className="my-2">
        <legend className="text-sm text-[#1A1815]">{f.label}</legend>
        <div className="flex flex-wrap gap-x-4">
          {f.many.map((w) => (
            <label key={w} className="flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]">
              <input
                type="checkbox"
                className="w-5 h-5"
                checked={on.includes(w)}
                onChange={() => onChange(on.includes(w) ? on.filter((x) => x !== w) : [...on, w])}
              />
              <span>{w}</span>
            </label>
          ))}
        </div>
      </fieldset>
    );
  }
  return (
    <label className="block my-2 text-sm text-[#1A1815]">
      {f.label}
      {f.options ? (
        <select className={FIELD} value={value || ''} data-testid={`wi-${f.key}`} onChange={(e) => onChange(e.target.value)}>
          <option value="">Choose</option>
          {f.options.map((o) => (
            <option key={o} value={o}>
              {f.say ? f.say[o] : o}
            </option>
          ))}
        </select>
      ) : (
        <input
          type={f.type || 'text'}
          className={FIELD}
          maxLength={600}
          value={value || ''}
          placeholder={f.placeholder}
          data-testid={`wi-${f.key}`}
          onChange={(e) => onChange(e.target.value)}
        />
      )}
    </label>
  );
}

export function WorkerForm({ row, instanceId, ops = WORKER_OPS, onSaved, onClose }) {
  const [d, setD] = useState(row.details || {});
  const [busy, setBusy] = useState(false);
  const [note, setNote] = useState('');
  const put = (k) => (v) => {
    setNote('');
    setD((x) => ({ ...x, [k]: v }));
  };
  const patch = changed(row.details, d);
  const save = async (e) => {
    e.preventDefault();
    setBusy(true);
    const r = await ops.save(instanceId, row.person, patch);
    setBusy(false);
    setNote(r.ok ? 'Saved. You can come back and add more any time.' : `Not saved: ${r.reason}.`);
    if (r.ok) onSaved?.();
  };
  return (
    <form onSubmit={save} data-testid="worker-form">
      <p className={SMALL}>
        Fill in what you can. You can leave any of it and come back. Never type a Social Security number, a bank account or a driver&rsquo;s license here.
      </p>
      {GROUPS.map((g) => (
        <fieldset key={g.title} className="border-t border-[#E8E4DC] pt-2 mt-3">
          <legend className="text-base font-semibold text-[#1A1815]">{g.title}</legend>
          {g.note && <p className={SMALL}>{g.note}</p>}
          {g.fields
            .filter((f) => !f.when || f.when(d))
            .map((f) => (
              <Field key={f.key} f={f} value={d[f.key]} onChange={put(f.key)} />
            ))}
        </fieldset>
      ))}
      <div className="border-t border-[#E8E4DC] pt-2 mt-3">
        <p className="text-base font-semibold text-[#1A1815]">How we work together</p>
        <ul className="list-disc pl-5 text-sm text-[#1A1815]">
          {AGREEMENT.map((t) => (
            <li key={t}>{t}</li>
          ))}
        </ul>
        {row.mine ? (
          <label className="flex items-center gap-2 min-h-[44px] text-sm text-[#1A1815]">
            <input
              type="checkbox"
              className="w-5 h-5"
              checked={!!d.agreedOn}
              data-testid="wi-agree"
              onChange={(e) => {
                setNote('');
                setD((x) => ({ ...x, agreedOn: e.target.checked ? localToday() : '', agreedName: e.target.checked ? row.name : '' }));
              }}
            />
            <span>Yes, I agree{d.agreedOn ? `, ${daySaid(d.agreedOn)}` : ''}</span>
          </label>
        ) : (
          <p className={SMALL}>{d.agreedOn ? `They said yes on ${daySaid(d.agreedOn)}.` : 'They say yes to this themselves, on their own phone.'}</p>
        )}
      </div>
      <p className="text-sm text-[#1A1815] border-t border-[#E8E4DC] pt-2 mt-3">
        <b>The W-9:</b>{' '}
        {row.w9_on ? (
          `we have it, since ${daySaid(row.w9_on)}.`
        ) : (
          <>
            <a className={`underline ${RING}`} href={LINKS.w9} target="_blank" rel="noreferrer">
              open the IRS form
            </a>
            , fill it in, sign it, and hand it to us on paper when you can. Your work does not wait on it.
          </>
        )}
      </p>
      <button type="submit" className={`${MAIN} ${RING} mt-2`} disabled={busy || !Object.keys(patch).length} data-testid="wi-save">
        {busy ? 'Saving…' : 'Save'}
      </button>{' '}
      <button type="button" className={`${PLAIN} ${RING}`} onClick={onClose}>
        Close
      </button>
      {note && (
        <p role="status" className="text-sm text-[#1A1815] mt-2">
          {note}
        </p>
      )}
    </form>
  );
}

/** On the worker's own screen: one quiet button. */
export function MyWorkInfo({ instanceId, ops = WORKER_OPS }) {
  const [row, setRow] = useState(null);
  const [open, setOpen] = useState(false);
  const load = useCallback(async () => {
    if (!instanceId) return;
    const r = await ops.load(instanceId);
    setRow(r.ok ? (r.data || []).find((x) => x.mine) || null : null);
  }, [instanceId, ops]);
  useEffect(() => {
    load();
  }, [load]);
  if (!row) return null;
  const mine = readyFor(row);
  return (
    <section className={CARD} data-testid="my-work-info">
      {open ? (
        <WorkerForm key={row.set_at || 'new'} row={row} instanceId={instanceId} ops={ops} onSaved={load} onClose={() => setOpen(false)} />
      ) : (
        <>
          <button type="button" className={`${PLAIN} ${RING}`} onClick={() => setOpen(true)}>
            My work information
          </button>
          <span className={`${SMALL} ml-2`}>
            {mine.missing.length ? 'What you do, when you can work, and how to pay you. Add to it any time.' : 'All here. Change it any time.'}
          </span>
        </>
      )}
    </section>
  );
}

/** Beside a person on the owner's list: what is in hand, what is not, and the form to fill in for them. */
export function WorkerReady({ row, instanceId, ops = WORKER_OPS, onSaved }) {
  const [open, setOpen] = useState(false);
  const [bad, setBad] = useState('');
  if (!row) return null;
  const r = readyFor(row);
  const w9 = async (e) => {
    const res = await ops.w9(instanceId, row, e.target.checked ? localToday() : null);
    setBad(res.ok ? '' : `Not saved: ${res.reason}.`);
    if (res.ok) onSaved?.();
  };
  return (
    <div className="my-2 text-sm text-[#1A1815]" data-testid="worker-ready">
      <p>
        <b>
          Ready: {r.have} of {r.all}
        </b>
        {r.missing.length ? `. Still to get: ${r.missing.join(', ')}.` : '. Everything is in hand.'}
      </p>
      <label className="flex items-center gap-2 min-h-[44px]">
        <input type="checkbox" className="w-5 h-5" checked={!!row.w9_on} data-testid="ready-w9" onChange={w9} />
        <span>We have their signed W-9{row.w9_on ? `, since ${daySaid(row.w9_on)}` : ''}</span>
      </label>
      {bad && <p role="alert">{bad}</p>}
      {open ? (
        <div className="border border-[#E8E4DC] p-3">
          <WorkerForm key={row.set_at || 'new'} row={row} instanceId={instanceId} ops={ops} onSaved={onSaved} onClose={() => setOpen(false)} />
        </div>
      ) : (
        <button type="button" className={`${PLAIN} ${RING}`} onClick={() => setOpen(true)}>
          Work information
        </button>
      )}
    </div>
  );
}
