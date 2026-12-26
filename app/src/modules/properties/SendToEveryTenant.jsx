// =============================================================================
// SendToEveryTenant — one paper, a signature from each tenant (DR-2275)
// =============================================================================
// Each tenant gets their own copy in their own papers, so each one's openings and
// signature stand alone. Whoever already has this exact paper is left alone.
// =============================================================================
import React, { useState } from 'react';
import { addDocument, loadDoorPapers, requestSignatures } from './cloud.js';
import PickWho, { theChosen } from './PickWho.jsx';

export async function sendToEach(doc, tenants, counsel, io = { addDocument, loadDoorPapers, requestSignatures }) {
  const out = { sent: [], had: [], failed: [] };
  const held = await io.loadDoorPapers({ tenancyIds: tenants.map((t) => t.id) });
  if (!held.ok) return { ...out, failed: tenants.map((t) => t.tenant_name) };
  for (const t of tenants) {
    const has = held.documents.find((d) => d.tenancy_id === t.id && d.storage_path === doc.storage_path);
    if (has && has.sign_status !== 'none') {
      out.had.push(t.tenant_name);
      continue;
    }
    const made = has
      ? { ok: true, document: has }
      : await io.addDocument({
          instance_id: t.instance_id,
          tenancy_id: t.id,
          kind: doc.kind,
          title: doc.title,
          storage_path: doc.storage_path,
          mime_type: doc.mime_type || null,
          byte_size: doc.byte_size || null,
          source: doc.source || 'upload',
        });
    const asked = made.ok ? await io.requestSignatures(made.document.id, ['tenant'], counsel) : made;
    (asked.ok ? out.sent : out.failed).push(t.tenant_name);
  }
  return out;
}

export function SendToEveryTenant({ doc, tenants: all = [], onDone }) {
  const [picked, setPicked] = useState(null); // null is every tenant (DR-2395)
  const tenants = theChosen(all, picked);
  const [counsel, setCounsel] = useState(false);
  const [busy, setBusy] = useState(false);
  const [said, setSaid] = useState('');
  const generated = doc.source === 'generated';
  const noLogin = tenants.filter((t) => !t.tenant_user_id);
  const send = async () => {
    setBusy(true);
    const r = await sendToEach(doc, tenants, counsel);
    setBusy(false);
    const words = [
      r.sent.length && `Sent to ${r.sent.join(', ')}.`,
      r.had.length && `${r.had.join(', ')} already had it.`,
      r.failed.length && `Not sent to ${r.failed.join(', ')}. Try again.`,
    ]
      .filter(Boolean)
      .join(' ');
    if (r.failed.length) setSaid(words);
    else onDone(words);
  };
  return (
    <div className="mt-2 border-l-2 border-[#2F5D50] pl-3 text-sm text-[#1A1815]" data-testid="every-tenant">
      <PickWho
        id="paper"
        all="Every tenant"
        people={all.map((t) => ({ id: t.id, label: t.tenant_name, about: t.property_label || '' }))}
        picked={picked}
        setPicked={setPicked}
        disabled={busy}
      />
      {tenants.length > 0 && <p>Each of these tenants gets their own copy to read and sign: {tenants.map((t) => t.tenant_name).join(', ')}.</p>}
      {noLogin.length > 0 && (
        <p className="mt-1 text-[#5A5751]">No login yet: {noLogin.map((t) => t.tenant_name).join(', ')}. It will be waiting when they sign in.</p>
      )}
      {generated && (
        <label className="flex items-start gap-2 mt-2">
          <input type="checkbox" checked={counsel} onChange={(e) => setCounsel(e.target.checked)} />
          <span>Counsel has reviewed this document.</span>
        </label>
      )}
      <button
        type="button"
        disabled={busy || !tenants.length || (generated && !counsel)}
        onClick={send}
        className="mt-2 text-[0.6875rem] uppercase tracking-wider px-3 py-2 min-h-[44px] bg-[#2F5D50] text-white border border-[#2F5D50] disabled:opacity-40 focus:outline focus:outline-2 focus:outline-[#2F5D50]"
      >
        {busy ? 'Sending' : !tenants.length ? 'Choose who gets it' : `Send to ${tenants.length} tenant${tenants.length === 1 ? '' : 's'}`}
      </button>
      {said && (
        <p role="alert" className="mt-2 text-[#B85838]">
          {said}
        </p>
      )}
    </div>
  );
}
