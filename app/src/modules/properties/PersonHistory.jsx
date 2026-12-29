// Every name, cell and email somebody has had, first to latest, for the owners of a space (DR-2518, 0447).
// The same list a tenant's record has (DR-2505), for a worker, a manager, the bus ministry and a member.
import React from 'react';
import { supabase } from '../../lib/supabase.js';
import FirstToLatest from './FirstToLatest.jsx';

/** { ok, changes } for one person's rows; the database gives them to owners and admins alone. */
export async function loadHistory(record, ids, instanceId = null, client = null) {
  try {
    const { data, error } = await (client || supabase).rpc('first_to_latest', { p_record: record, p_subjects: ids, p_instance: instanceId });
    return error || !Array.isArray(data) ? { ok: false } : { ok: true, changes: data };
  } catch {
    return { ok: false };
  }
}

const FROM = { themselves: 'them', landlord: 'an owner', manager: 'somebody who helps run it', record: 'what was already on file' };

export default function PersonHistory({ record, ids, instanceId = null, load = loadHistory }) {
  const read = async () => {
    const got = await load(record, ids, instanceId);
    return got.ok ? { ok: true, changes: got.changes.map((c) => ({ ...c, by_role: FROM[c.by_role] || c.by_role })) } : got;
  };
  return <FirstToLatest tenancyId={ids[0]} load={read} />;
}
