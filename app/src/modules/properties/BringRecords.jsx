// Bring in your records: one place, for a new landlord and for an old one (DR-2316).
//
// Darrell, 2026-12-24: "I want new landlords who want to subscribe... to be able to
// import all of their records... integrated in ways that make sense."
//
// Pick the file they already have. It says what it found in plain words, and lets
// them correct it. One press files all of it, or none. A file can be taken back out.
import React, { useEffect, useMemo, useState } from 'react';
import { PLAIN, MAIN, FIELD } from './NasShelf.jsx';
import { FIELDS, KINDS, planImport, sheetsOf } from './bring-records.js';
import * as cloud from './bring-records-cloud.js';
import { toCsv } from '../../lib/csv.js';

const CARD = 'bg-white border border-[#E8E4DC] p-3 sm:p-4 mb-3';
const H = 'text-[0.6875rem] uppercase tracking-[0.2em] font-semibold text-[#2F5D50] mb-2';
const SMALL = 'text-[0.8125rem] text-[#5A5751]';
const n = (count, one, many = `${one}s`) => `${count} ${count === 1 ? one : many}`;
const EXAMPLE = toCsv(
  ['Address', 'Unit', 'City', 'State', 'ZIP', 'Tenant', 'Phone', 'Email', 'Lease start', 'Lease end', 'Monthly rent', 'Deposit'],
  [
    {
      Address: '12 Elm Street',
      Unit: '2',
      City: 'Urbana',
      State: 'IL',
      ZIP: '61801',
      Tenant: 'Example Tenant',
      Phone: '217-555-0100',
      Email: 'tenant@example.com',
      'Lease start': '2026-01-01',
      'Lease end': '2026-12-31',
      'Monthly rent': '900',
      Deposit: '900',
    },
  ]
);
const sum = (c = {}) =>
  [c.home && n(c.home, 'home'), c.tenant && n(c.tenant, 'tenant'), c.payment && n(c.payment, 'payment'), c.repair && n(c.repair, 'repair')]
    .filter(Boolean)
    .join(', ') || 'nothing new';

function OneSheet({ sheet, onChange }) {
  const [open, setOpen] = useState(false);
  const sample = (c) => (sheet.shown || sheet.rows).map((r) => String(r?.[c] ?? '').trim()).find(Boolean) || '';
  return (
    <div className="border border-[#E8E4DC] p-2 mt-2" data-testid={`sheet-${sheet.name}`}>
      <label className="block text-sm text-[#1A1815]">
        <strong>{sheet.name}</strong>
        <select className={`${FIELD} mt-1`} value={sheet.kind} data-testid="sheet-kind" onChange={(e) => onChange({ ...sheet, kind: e.target.value })}>
          {Object.entries(KINDS).map(([k, words]) => (
            <option key={k} value={k}>
              {words}
            </option>
          ))}
        </select>
      </label>
      {sheet.kind === 'skip' && sheet.why && <p className={`${SMALL} mt-1`}>{sheet.why}</p>}
      {sheet.dropped.length > 0 && <p className={`${SMALL} mt-1`}>Never brought in: {sheet.dropped.join(', ')}.</p>}
      {sheet.headings.length > 0 && sheet.kind !== 'skip' && (
        <button type="button" className={`${PLAIN} mt-2`} aria-expanded={open} data-testid="sheet-columns" onClick={() => setOpen(!open)}>
          {open ? 'Done with the columns' : 'Check how each column was read'}
        </button>
      )}
      {open &&
        sheet.headings.map((h, c) =>
          sheet.dropped.includes(h) ? null : (
            <label key={`${h}-${c}`} className="block text-[0.75rem] text-[#5A5751] mt-2">
              {h}
              {sample(c) ? `, for example ${sample(c).slice(0, 40)}` : ''}
              <select
                className={FIELD}
                value={sheet.columns[c]}
                data-testid={`column-${c}`}
                onChange={(e) => onChange({ ...sheet, columns: sheet.columns.map((f, i) => (i === c ? e.target.value : f === e.target.value ? '' : f)) })}
              >
                <option value="">Keep it as a private note</option>
                {FIELDS.map(([id, words]) => (
                  <option key={id} value={id}>
                    {words}
                  </option>
                ))}
              </select>
            </label>
          )
        )}
    </div>
  );
}

export default function BringRecords({ instanceId, rentals = [], tenancies = [], onDone = () => {}, ops = cloud, read = sheetsOf }) {
  const [file, setFile] = useState('');
  const [sheets, setSheets] = useState([]);
  const [busy, setBusy] = useState('');
  const [said, setSaid] = useState('');
  const [bad, setBad] = useState('');
  const [past, setPast] = useState([]);
  const [sure, setSure] = useState('');
  const [again, setAgain] = useState(0);
  const plan = useMemo(() => (sheets.length ? planImport(sheets, { rentals, tenancies }) : null), [sheets, rentals, tenancies]);
  useEffect(() => {
    let live = true;
    if (instanceId) ops.broughtIn(instanceId).then((r) => live && setPast((r.ok && r.data) || []));
    return () => {
      live = false;
    };
  }, [instanceId, ops, again]);

  const pick = async (e) => {
    const f = e.target.files?.[0];
    e.target.value = '';
    if (!f) return;
    setBusy('read');
    setSaid('');
    setBad('');
    setSheets([]);
    try {
      const got = await read(f);
      setFile(f.name);
      setSheets(got);
      if (!got.some((s) => s.kind !== 'skip')) setBad('We could not tell what is in this file. Say what each list is below, or start from the example.');
    } catch {
      setBad('That file could not be opened. Save it as Excel (.xlsx) or CSV and pick it again.');
    }
    setBusy('');
  };
  const bring = async () => {
    setBusy('bring');
    setBad('');
    const r = await ops.bringIn(instanceId, file, plan.rows);
    setBusy('');
    if (!r.ok) {
      setBad(`Nothing was brought in: ${r.reason}. Your file is as it was; press it again when that is fixed.`);
      return;
    }
    const already = Object.values(r.data.same || {}).reduce((a, b) => a + b, 0);
    const refused = r.data.left_out || [];
    setSaid(
      `Brought in: ${sum(r.data.added)}.${already ? ` ${n(already, 'line')} ${already === 1 ? 'was' : 'were'} already here.` : ''}${refused.length ? ` Left out: ${refused.map((x) => `line ${x.line} (${x.why})`).join('; ')}.` : ''}`
    );
    setSheets([]);
    setAgain((v) => v + 1);
    onDone();
  };
  const undo = async (id) => {
    setBusy(id);
    setSaid('');
    setBad('');
    const r = await ops.takeOut(id);
    setBusy('');
    setSure('');
    if (!r.ok) setBad(`Not taken out: ${r.reason}.`);
    else
      setSaid(
        `${n(r.data.gone, 'record')} taken back out.${r.data.kept ? ` ${r.data.kept} kept, because somebody has used ${r.data.kept === 1 ? 'it' : 'them'} since.` : ''}`
      );
    setAgain((v) => v + 1);
    onDone();
  };
  const c = plan?.counts;
  return (
    <section className={CARD} data-testid="bring-records">
      <h3 className={H}>Bring in your records</h3>
      <p className="text-sm text-[#1A1815]">
        Have a spreadsheet, or a list from another app? Pick it just as it is. Homes, tenants, leases, rent payments and repairs each go where they belong.
      </p>
      <p className={`${SMALL} mt-1`}>
        Nothing is saved until you press the button. Nobody gets a message. Social Security, license, card and bank account numbers are never brought in.
      </p>
      <div className="flex flex-wrap gap-2 mt-2">
        <label className={`${MAIN} inline-flex items-center cursor-pointer`}>
          {busy === 'read' ? 'Reading…' : 'Pick the file'}
          <input type="file" accept=".xlsx,.xlsm,.xls,.ods,.csv,.tsv,.txt,text/csv" className="sr-only" data-testid="bring-file" onChange={pick} />
        </label>
        <a className={`${PLAIN} inline-flex items-center`} href={`data:text/csv;charset=utf-8,${encodeURIComponent(EXAMPLE)}`} download="example-rent-roll.csv">
          Start from an example
        </a>
      </div>
      {sheets.map((s, i) => (
        <OneSheet key={s.name} sheet={s} onChange={(next) => setSheets((all) => all.map((x, j) => (j === i ? next : x)))} />
      ))}
      {plan && plan.rows.length > 0 && (
        <div className="mt-3" data-testid="bring-found">
          <p className="text-sm text-[#1A1815]">
            Found:{' '}
            {[
              c.newHomes && n(c.newHomes, 'new home'),
              c.knownHomes && `${n(c.knownHomes, 'home')} already here`,
              c.tenants && `${n(c.tenants, 'tenant')}${c.past ? ` (${c.past} from the past)` : ''}`,
              c.payments && n(c.payments, 'payment'),
              c.repairs && n(c.repairs, 'repair'),
            ]
              .filter(Boolean)
              .join(', ')}
            .
          </p>
          <ul className={`${SMALL} my-1`}>
            {plan.rows
              .filter((r) => r.kind !== 'home')
              .slice(0, 4)
              .concat(plan.rows.filter((r) => r.kind === 'home').slice(0, 3))
              .map((r) => (
                <li key={`${r.kind}-${r.key}`}>
                  {r.kind === 'home' && `Home: ${r.name}${r.city ? `, ${r.city}` : ''}`}
                  {r.kind === 'tenant' &&
                    `Tenant: ${r.name}, ${plan.rows.find((h) => h.kind === 'home' && h.home === r.home)?.name || ''}${r.start ? `, from ${r.start}` : ''}${r.rent ? `, $${r.rent} a month` : ''}${r.ended ? ', past' : ''}`}
                  {r.kind === 'payment' && `Payment: $${r.amount} on ${r.on}${r.name ? ` from ${r.name}` : ''}`}
                  {r.kind === 'repair' && `Repair: ${r.title}${r.on ? `, ${r.on}` : ''}`}
                </li>
              ))}
          </ul>
          {plan.leftOut.length > 0 && (
            <details className={SMALL} data-testid="bring-left-out">
              <summary className="cursor-pointer min-h-[44px] flex items-center">{`${n(plan.leftOut.length, 'line')} will be left out. See which, and why.`}</summary>
              <ul>
                {plan.leftOut.slice(0, 100).map((x) => (
                  <li key={`${x.sheet}-${x.line}`}>{`${x.sheet}, line ${x.line}: ${x.why}`}</li>
                ))}
              </ul>
            </details>
          )}
          <button type="button" className={`${MAIN} mt-2`} disabled={!!busy || !instanceId} data-testid="bring-go" onClick={bring}>
            {busy === 'bring' ? 'Bringing them in…' : 'Bring these in'}
          </button>
          {!instanceId && <p className="text-sm text-[#8C2F2F] mt-1">Your space has not loaded yet. Open this page again in a moment.</p>}
        </div>
      )}
      {said && (
        <p role="status" className="text-sm text-[#2F5D50] mt-2" data-testid="bring-said">
          {said}
        </p>
      )}
      {bad && (
        <p role="alert" className="text-sm text-[#8C2F2F] mt-2">
          {bad}
        </p>
      )}
      <p className={`${SMALL} mt-3`}>
        Past applications come in under Applications. Pictures and papers go on each home: open it, then Pictures or Files, where you can pick many at once.
      </p>
      {past.length > 0 && (
        <div className="mt-3" data-testid="bring-past">
          <p className="text-sm font-semibold text-[#1A1815]">Files you brought in</p>
          {past.map((p) => (
            <div key={p.id} className="border-t border-[#E8E4DC] py-2 text-sm text-[#1A1815]">
              {p.file_name || 'A file'}, {new Date(p.brought_at).toLocaleDateString()}: {p.undone_at ? 'taken back out' : sum(p.counts)}
              {!p.undone_at &&
                (sure === p.id ? (
                  <span className="block mt-1">
                    Take out everything this file brought in? Anything used since stays.{' '}
                    <button type="button" className={PLAIN} disabled={!!busy} data-testid="undo-yes" onClick={() => undo(p.id)}>
                      {busy === p.id ? 'Taking it out…' : 'Yes, take it out'}
                    </button>{' '}
                    <button type="button" className={PLAIN} onClick={() => setSure('')}>
                      Keep it
                    </button>
                  </span>
                ) : (
                  <button type="button" className={`${PLAIN} ml-2`} data-testid="undo" onClick={() => setSure(p.id)}>
                    Take it back out
                  </button>
                ))}
            </div>
          ))}
        </div>
      )}
    </section>
  );
}
