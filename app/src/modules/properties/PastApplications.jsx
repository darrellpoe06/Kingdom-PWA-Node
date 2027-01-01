// =============================================================================
// PastApplications — bring in the applications kept in the old form (DR-2248)
// =============================================================================
// Pick the file, read what was found in plain words, press once. Nothing is
// filed before that press, and the same file twice files nothing new.
// =============================================================================
import React, { useMemo, useState } from 'react';
import { APPLICATIONS_CHANGED, FRESH_DAYS, readPastApplications, textOfFile } from './past-applications.js';
import { applyUrl } from './apply-link.js';
import { importPastApplications } from './applications-cloud.js';

const btn = 'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const CLOUD = Object.freeze({ importPastApplications });
export const OLD_LINK_WORDS = `Thank you for your interest in Poe Properties. We have a new application. Please apply here: ${applyUrl()}`;
const many = (n) => `${n} application${n === 1 ? '' : 's'}`;

export default function PastApplications({ instanceId: mine = null, rentals = [], here = [], onDone = () => {}, io = CLOUD }) {
  const [text, setText] = useState('');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const [bad, setBad] = useState('');
  const [copied, setCopied] = useState('');
  const found = useMemo(() => (text ? readPastApplications(text, rentals) : null), [text, rentals]);
  const fresh = (found?.rows || []).filter((r) => r.fresh);
  // They are read from where they are kept, once; a file is for a later one (Darrell, 2026-12-24).
  const newest = here.map((a) => String(a.created_at || '')).sort().pop();
  // A new landlord has a space before they have a home in it (DR-2316).
  const instanceId = rentals.find((r) => r?.instance_id)?.instance_id || mine;

  const pick = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    setSaid('');
    setBad('');
    setText('');
    try {
      const t = await textOfFile(file);
      const r = readPastApplications(t, rentals);
      if (r.ok) setText(t);
      else setBad(r.reason);
    } catch {
      setBad('That file could not be opened. Pick the .csv or .zip the form gave you.');
    }
  };
  const bring = async () => {
    setBusy(true);
    setBad('');
    const r = await io.importPastApplications(instanceId, found.rows);
    setBusy(false);
    if (!r.ok) {
      setBad(`They were not brought in: ${r.error || r.reason}. Nothing was half done; press it again.`);
      return;
    }
    const already = found.rows.length - r.added;
    setSaid(`${many(r.added)} brought in.${already ? ` ${already} already here.` : ''}`);
    setText('');
    onDone();
    // The current tenants just below may now be filled in from these.
    window.dispatchEvent(new CustomEvent(APPLICATIONS_CHANGED));
  };

  return (
    <details className="border border-[#E8E4DC] p-2 mb-2" data-testid="past-applications-in">
      <summary className="cursor-pointer min-h-[44px] flex items-center text-sm text-[#1A1815]">
        {here.length ? `Applications from your old form: all ${here.length} are here` : 'Bring in applications from your old form'}
      </summary>
      <p className="text-[0.8125rem] text-[#5A5751] my-2">
        {here.length
          ? `They came straight from the form and are kept on your own server, the newest from ${new Date(newest).toLocaleDateString('en-US', { month: 'long', year: 'numeric' })}. Nothing to upload. If someone uses the old form after that, its file can be added here, and nothing is added twice.`
          : 'Open the old form, then Responses, the three dots, and Download responses. Pick that file here, just as it is.'}
      </p>
      <label className={`${btn} inline-flex items-center cursor-pointer bg-white text-[#1A1815] border-[#E8E4DC]`}>
        {here.length ? 'Add a newer file' : 'Pick the file'}
        <input type="file" accept=".csv,.zip,text/csv,application/zip" className="sr-only" onChange={pick} data-testid="past-file" />
      </label>
      <div className="my-3 border-l-2 border-[#2F5D50] pl-3 text-sm text-[#1A1815]" data-testid="close-old-form">
        <p className="font-semibold">Does somebody still have the old link?</p>
        <p>
          The old form does not reach this app by itself. In the old form, turn off Accepting responses and put these words there. Whoever opens the old link is then sent here.
        </p>
        <p className="my-2 border border-[#E8E4DC] p-2">{OLD_LINK_WORDS}</p>
        <button
          type="button"
          className={`${btn} bg-white text-[#1A1815] border-[#E8E4DC]`}
          onClick={async () => {
            try {
              await navigator.clipboard.writeText(OLD_LINK_WORDS);
              setCopied('Copied.');
            } catch {
              setCopied('This phone did not copy it. Press and hold the words above.');
            }
          }}
        >
          Copy these words
        </button>
        <span role="status" className="ml-2">
          {copied}
        </span>
      </div>
      {found?.ok && (
        <div className="mt-2" data-testid="past-found">
          <p className="text-sm text-[#1A1815]">
            {many(found.rows.length)} found. {found.placed} matched to one of your homes; the rest keep the address they wrote.
            {found.dropped.length > 0 && ` Left out: ${found.dropped.join(', ')}.`}
          </p>
          <p className="text-[0.8125rem] text-[#5A5751] my-1">
            {found.rows
              .slice(0, 5)
              .map((r) => r.name)
              .join(', ')}
            {found.rows.length > 5 ? ` and ${found.rows.length - 5} more` : ''}
          </p>
          {fresh.length > 0 && (
            <p className="text-sm font-semibold text-[#1A1815] my-1" data-testid="past-fresh">
              Sent in the last {FRESH_DAYS} days: {fresh.map((r) => r.name).join(', ')}. {fresh.length === 1 ? 'This one comes' : 'These come'} in as new and waiting on you, unless already here.
            </p>
          )}
          <button type="button" className={`${btn} bg-[#2F5D50] text-white border-[#2F5D50]`} disabled={busy || !instanceId} onClick={bring}>
            {busy ? 'Bringing them in…' : `Bring in ${many(found.rows.length)}`}
          </button>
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
    </details>
  );
}
