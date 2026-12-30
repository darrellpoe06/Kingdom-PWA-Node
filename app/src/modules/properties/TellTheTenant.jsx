// =============================================================================
// TellTheTenant — one update for the tenant, once we know (DR-2294)
// =============================================================================
// Darrell, 2026-12-24: "get what we know, analyze the truth, and then come
// together with a plan... The tenant just needs to know we're taking care of it
// [and] timelines." Everything else written on a job stays with the team.
// =============================================================================
import React, { useState } from 'react';
import { tellTenant } from './job-crew.js';
import { sayDate } from './document-defaults.js';
import { localToday } from '../../lib/giving-records.js';

const btn = 'text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] border focus:outline focus:outline-2 focus:outline-[#2F5D50] disabled:opacity-40';
const field = 'block w-full text-sm border border-[#E8E4DC] bg-white text-[#1A1815] px-2 py-2 min-h-[44px] mt-1';
const START = 'We are taking care of it.';

export function LastTold({ request, notes = [] }) {
  const last = notes.filter((n) => n.for_tenant && n.request_id === request.id).pop();
  if (!last && !request.expected_on) return null;
  return (
    <p className="text-sm text-[#1A1815] border-l-2 border-[#2F5D50] pl-2 mt-1" data-testid="tenant-update">
      {last ? last.body : `Expected by ${sayDate(request.expected_on)}.`}
    </p>
  );
}

export default function TellTheTenant({ request, notes = [], onDone = () => {}, tell = tellTenant }) {
  const [open, setOpen] = useState(false);
  const [body, setBody] = useState(START);
  const [by, setBy] = useState(request.expected_on || '');
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const send = async () => {
    setBusy(true);
    const r = await tell(request.id, body, by);
    setBusy(false);
    setSaid(r.ok ? 'The tenant sees it now.' : `That was not sent: ${r.error || r.reason}. Press it again.`);
    if (r.ok) {
      setOpen(false);
      onDone();
    }
  };
  return (
    <div className="mt-2" data-testid="tell-the-tenant">
      <LastTold request={request} notes={notes} />
      {!open ? (
        <button type="button" className={`${btn} bg-white text-[#1A1815] border-[#E8E4DC]`} onClick={() => setOpen(true)}>
          Update the tenant
        </button>
      ) : (
        <>
          <label className="block text-xs text-[#5A5751]">
            What the tenant reads. Only this, never our notes
            <textarea className={field} rows={2} maxLength={1500} value={body} onChange={(e) => setBody(e.target.value)} />
          </label>
          <label className="block text-xs text-[#5A5751] mt-2">
            Expected to be done by
            <input type="date" className={field} min={localToday()} value={by} onChange={(e) => setBy(e.target.value)} />
          </label>
          <button type="button" className={`${btn} mt-2 mr-2 bg-[#2F5D50] text-white border-[#2F5D50]`} disabled={busy || (!body.trim() && !by)} onClick={send}>
            {busy ? 'Sending…' : 'Send it to the tenant'}
          </button>
          <button type="button" className={`${btn} bg-white text-[#1A1815] border-[#E8E4DC]`} onClick={() => setOpen(false)}>
            Cancel
          </button>
        </>
      )}
      {said && (
        <p role="status" className="text-xs text-[#5A5751] mt-1">
          {said}
        </p>
      )}
    </div>
  );
}
