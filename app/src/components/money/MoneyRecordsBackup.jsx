// =============================================================================
// MoneyRecordsBackup — Money > Settings: an encrypted copy of the money records
// on THIS device, and a checked restore (DR-1883)
// =============================================================================
// Darrell, 2026-12-15: "Download my financial records", password-encrypted, with
// a validated restore, and a plain statement of what it includes and excludes.
//
// HONEST LIMIT, said on the card: this is a copy of what this device holds. It is
// not a database backup. The only complete backup is the NAS dump
// (scripts/money-backup.sh). Nothing leaves the device: the file is made and
// opened here, the password is never stored, and no network call is made.
//
// A restore is two steps: check the file (read-only, shows what is in it against
// what this device holds), then confirm. The records as they stood are kept on
// this device first so the restore can be undone.
// =============================================================================
import React, { useMemo, useState } from 'react';
import { recordVerifiedExport } from '../../lib/money-review-decisions.js';
import {
  INCLUDES,
  EXCLUDES,
  MIN_PASSWORD_LENGTH,
  checkPassword,
  createVerifiedExport,
  decryptRecords,
  describeRestore,
  applyRestore,
  isMoneyKey,
} from '../../lib/money-records-export.js';
import { idbUndoStore } from '../../lib/money-undo-store.js';

const CARD = 'bg-white border border-[#E8E4DC] rounded-2xl p-4 sm:p-5';
const INPUT =
  'min-h-[36px] px-3 rounded-lg border border-[#C9C3B6] text-[0.8125rem] text-[#1A1815] bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-[#5A6E3D]';
const BTN =
  'min-h-[36px] px-3 py-1.5 text-[0.75rem] font-semibold rounded-full border border-[#1A1815] bg-[#1A1815] text-white hover:bg-[#B85838] hover:border-[#B85838] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85838] disabled:opacity-50';
const BTN_QUIET =
  'min-h-[36px] px-3 py-1.5 text-[0.75rem] font-semibold rounded-full border border-[#C9C3B6] text-[#1A1815] bg-white hover:border-[#1A1815] focus:outline-none focus-visible:ring-2 focus-visible:ring-[#B85838] disabled:opacity-50';

const dayStamp = (d) => d.toISOString().slice(0, 10);
const readText = (f) =>
  typeof f.text === 'function'
    ? f.text()
    : new Promise((resolve, reject) => {
        const r = new FileReader();
        r.onload = () => resolve(String(r.result));
        r.onerror = () => reject(r.error);
        r.readAsText(f);
      });

function CountsTable({ rows }) {
  return (
    <table className="w-full text-[0.75rem] text-[#1A1815]">
      <thead>
        <tr className="text-left text-[#5A5751]">
          <th scope="col" className="font-medium py-0.5">
            Collection
          </th>
          <th scope="col" className="font-medium py-0.5 text-right">
            In the file
          </th>
          <th scope="col" className="font-medium py-0.5 text-right">
            On this device now
          </th>
        </tr>
      </thead>
      <tbody>
        {rows.map((r) => (
          <tr key={r.key} className="border-t border-[#E8E4DC]">
            <td className="py-0.5">{r.key}</td>
            <td className="py-0.5 text-right">{r.inFile}</td>
            <td className="py-0.5 text-right">{r.onDevice}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default function MoneyRecordsBackup({ money, undoStore = null, cryptoImpl = null, iterations = undefined }) {
  const data = (money && money.data) || {};
  const setData = money && money.setData;
  const undo = useMemo(() => undoStore || idbUndoStore(), [undoStore]);
  const opts = useMemo(() => {
    const o = {};
    if (cryptoImpl) o.cryptoImpl = cryptoImpl;
    if (iterations) o.iterations = iterations;
    return o;
  }, [cryptoImpl, iterations]);

  const [pw, setPw] = useState('');
  const [pw2, setPw2] = useState('');
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [made, setMade] = useState(null);

  const [rpw, setRpw] = useState('');
  const [rText, setRText] = useState('');
  const [rName, setRName] = useState('');
  const [checked, setChecked] = useState(null);
  const [sure, setSure] = useState(false);
  const [rNote, setRNote] = useState('');
  const [rError, setRError] = useState('');
  const [hasUndo, setHasUndo] = useState(false);

  React.useEffect(() => {
    let live = true;
    undo
      .load()
      .then((v) => {
        if (live) setHasUndo(!!v);
      })
      .catch(() => {});
    return () => {
      live = false;
    };
  }, [undo]);

  const moneyKeysHere = Object.keys(data).filter(isMoneyKey);

  const makeFile = async () => {
    setError('');
    setMade(null);
    const bad = checkPassword(pw);
    if (bad) return setError(bad);
    if (pw !== pw2) return setError('The two passwords do not match.');
    setBusy(true);
    try {
      const out = await createVerifiedExport(data, pw, opts);
      const blob = new Blob([out.text], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `poe-fos-money-records-${dayStamp(new Date())}.json`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(url), 2000);
      recordVerifiedExport(out.manifest.counts);
      setMade(out);
      setPw('');
      setPw2('');
    } catch (e) {
      setError(`The file was not made (${(e && e.message) || 'unknown error'}). Nothing was saved.`);
    } finally {
      setBusy(false);
    }
  };

  const onPick = async (e) => {
    const f = e.target.files && e.target.files[0];
    setChecked(null);
    setSure(false);
    setRNote('');
    setRError('');
    if (!f) return;
    try {
      setRText(await readText(f));
      setRName(f.name);
    } catch {
      setRError('That file could not be read. Nothing was changed.');
    }
    e.target.value = '';
  };

  const checkFile = async () => {
    setRError('');
    setRNote('');
    setChecked(null);
    setSure(false);
    if (!rText) return setRError('Choose a records file first.');
    if (!rpw) return setRError('Enter the password for that file.');
    setBusy(true);
    try {
      const res = await decryptRecords(rText, rpw, opts);
      if (!res.ok) return setRError(`${res.problems[0]} Nothing was changed.`);
      setChecked({ payload: res.payload, plan: describeRestore(res.payload, data) });
      setRpw('');
    } finally {
      setBusy(false);
    }
  };

  const restore = async () => {
    if (!checked || !sure || typeof setData !== 'function') return;
    setBusy(true);
    setRError('');
    try {
      const before = {};
      for (const k of Object.keys(checked.payload.records)) before[k] = data[k] === undefined ? null : data[k];
      await undo.save({ savedAt: new Date().toISOString(), records: before });
      setData((d) => applyRestore(d, checked.payload));
      setHasUndo(true);
      setChecked(null);
      setSure(false);
      setRText('');
      setRName('');
      setRNote('Restored on this device. The records as they stood were kept, so you can undo.');
    } catch (e) {
      setRError(`The restore did not run (${(e && e.message) || 'unknown error'}). Nothing was changed.`);
    } finally {
      setBusy(false);
    }
  };

  const undoRestore = async () => {
    setBusy(true);
    setRError('');
    try {
      const saved = await undo.load();
      if (!saved) return setRError('There is nothing to undo.');
      setData((d) => {
        const next = { ...d };
        for (const k of Object.keys(saved.records)) {
          if (saved.records[k] === null) delete next[k];
          else next[k] = saved.records[k];
        }
        return next;
      });
      await undo.clear();
      setHasUndo(false);
      setRNote('Undone. The records are back as they were before the restore.');
    } catch (e) {
      setRError(`The undo did not run (${(e && e.message) || 'unknown error'}).`);
    } finally {
      setBusy(false);
    }
  };

  return (
    <section data-testid="money-records-backup" className={`${CARD} space-y-4`}>
      <h3 className="text-base text-[#1A1815] font-semibold">Your money records: encrypted copy and restore</h3>
      <p className="text-[0.8125rem] text-[#5A5751] leading-relaxed">
        <strong className="text-[#1A1815]">This is a copy of what this device holds. It is not a complete database backup.</strong> Nothing leaves this device:
        the file is made and opened here, and your password is never stored or sent.
      </p>
      <div className="grid sm:grid-cols-2 gap-3 text-[0.75rem] leading-relaxed">
        <div data-testid="records-includes">
          <h4 className="font-semibold text-[#1A1815]">Includes</h4>
          <ul className="list-disc pl-4 text-[#5A5751]">
            {INCLUDES.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
          <p className="mt-1 text-[#5A5751]">Found on this device right now: {moneyKeysHere.length ? moneyKeysHere.join(', ') : 'no money collections'}.</p>
        </div>
        <div data-testid="records-excludes">
          <h4 className="font-semibold text-[#1A1815]">Does not include</h4>
          <ul className="list-disc pl-4 text-[#5A5751]">
            {EXCLUDES.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>

      <div className="space-y-2">
        <h4 className="text-[0.8125rem] font-semibold text-[#1A1815]">Download</h4>
        <div className="flex flex-wrap gap-2">
          <label className="text-[0.6875rem] text-[#5A5751]">
            Password (at least {MIN_PASSWORD_LENGTH} characters)
            <input
              type="password"
              autoComplete="new-password"
              value={pw}
              onChange={(e) => setPw(e.target.value)}
              className={`${INPUT} block`}
              data-testid="records-password"
            />
          </label>
          <label className="text-[0.6875rem] text-[#5A5751]">
            Type it again
            <input
              type="password"
              autoComplete="new-password"
              value={pw2}
              onChange={(e) => setPw2(e.target.value)}
              className={`${INPUT} block`}
              data-testid="records-password-again"
            />
          </label>
        </div>
        <button type="button" className={BTN} onClick={makeFile} disabled={busy} data-testid="records-download">
          Download my financial records
        </button>
        <p className="text-[0.6875rem] text-[#5A5751]">
          Keep the password somewhere safe. A lost password cannot be recovered, and the file cannot be opened without it.
        </p>
        {error && (
          <p role="alert" data-testid="records-error" className="text-[0.8125rem] text-[#991B1B]">
            {error}
          </p>
        )}
        {made && (
          <div data-testid="records-made" className="text-[0.75rem] text-[#5A6E3D]">
            <p>
              <strong>Saved and checked.</strong> The file was opened again with your password and its counts matched ({Math.round(made.bytes / 1024)} KB, made{' '}
              {made.manifest.exportedAt.slice(0, 16).replace('T', ' ')} UTC). It holds:{' '}
              {Object.entries(made.manifest.counts)
                .map(([k, n]) => `${k} ${n}`)
                .join(', ')}
              .
            </p>
            <p className="text-[#5A5751]">
              Not covered: {made.manifest.keysLeftOut.length} other parts of the app (photos, church, study and the rest) and anything that is not on this
              device.
            </p>
          </div>
        )}
      </div>

      <div className="space-y-2 border-t border-[#E8E4DC] pt-3">
        <h4 className="text-[0.8125rem] font-semibold text-[#1A1815]">Restore from a file</h4>
        <p className="text-[0.75rem] text-[#5A5751]">
          Step 1 only checks the file and shows what it holds against this device. Nothing changes until you confirm in step 2.
        </p>
        <div className="flex flex-wrap gap-2 items-end">
          <label className="text-[0.6875rem] text-[#5A5751]">
            Records file
            <input type="file" accept=".json,application/json" onChange={onPick} className={`${INPUT} block`} data-testid="records-file" />
          </label>
          <label className="text-[0.6875rem] text-[#5A5751]">
            Its password
            <input
              type="password"
              autoComplete="off"
              value={rpw}
              onChange={(e) => setRpw(e.target.value)}
              className={`${INPUT} block`}
              data-testid="records-restore-password"
            />
          </label>
          <button type="button" className={BTN_QUIET} onClick={checkFile} disabled={busy} data-testid="records-check">
            Step 1: check the file
          </button>
        </div>
        {rName && <p className="text-[0.6875rem] text-[#5A5751]">Chosen: {rName}</p>}
        {rError && (
          <p role="alert" data-testid="records-restore-error" className="text-[0.8125rem] text-[#991B1B]">
            {rError}
          </p>
        )}
        {checked && (
          <div data-testid="records-checked" className="space-y-2">
            <p className="text-[0.75rem] text-[#5A6E3D]">
              <strong>The file is intact.</strong> It was made {checked.plan.exportedAt.slice(0, 16).replace('T', ' ')} UTC.
            </p>
            <CountsTable rows={checked.plan.rows} />
            {checked.plan.willRemoveRows.length > 0 && (
              <p data-testid="records-fewer" className="text-[0.75rem] text-[#991B1B]">
                Restoring would leave fewer rows than this device has now: {checked.plan.willRemoveRows.map((r) => `${r.key} by ${r.fewerBy}`).join(', ')}.
                Download a copy of the current records first if you want to keep them.
              </p>
            )}
            <p className="text-[0.75rem] text-[#5A5751]">
              Would replace: {checked.plan.willReplace.length ? checked.plan.willReplace.join(', ') : 'nothing (the file matches this device)'}. If you are
              signed in, the app&apos;s normal sync may carry a restore to your other devices.
            </p>
            <label className="flex items-start gap-2 text-[0.75rem] text-[#1A1815]">
              <input type="checkbox" checked={sure} onChange={(e) => setSure(e.target.checked)} data-testid="records-sure" />
              <span>I understand this replaces those collections on this device with the file&apos;s. The current records are kept so I can undo.</span>
            </label>
            <button type="button" className={BTN} onClick={restore} disabled={busy || !sure} data-testid="records-restore">
              Step 2: restore on this device
            </button>
          </div>
        )}
        {rNote && (
          <p role="status" data-testid="records-restore-note" className="text-[0.8125rem] text-[#5A6E3D]">
            {rNote}
          </p>
        )}
        {hasUndo && (
          <button type="button" className={BTN_QUIET} onClick={undoRestore} disabled={busy} data-testid="records-undo">
            Undo the last restore
          </button>
        )}
      </div>
    </section>
  );
}
