// What customers asked the shop to make, from the shop's own app (DR-2509). The request is a row of the one CRM
// (crm_leads, DR-0081); it becomes an order only when the shop takes it.
import supabase from './supabase.js';
import { fetchMessages, groupThreads } from './business-messages.js';

export const OPEN_STAGES = Object.freeze(['new', 'contacted', 'engaged']);

/** The requests still open, newest first; null when they could not be read, never an empty list that hides it. */
export async function loadRequests(client = supabase) {
  try {
    const { data, error } = await client
      .from('crm_leads')
      .select('id,name,contact_value,notes,stage,created_at,history')
      .eq('pipeline', 'moore-orders')
      .eq('seed', false)
      .in('stage', OPEN_STAGES)
      .order('created_at', { ascending: false });
    return error || !Array.isArray(data) ? null : data;
  } catch {
    return null;
  }
}

/** Move one request on, and keep when it moved. True only when the database changed a row. */
export async function moveRequest(row, stage, client = supabase) {
  try {
    const history = [...(Array.isArray(row.history) ? row.history : []), { stage, at: new Date().toISOString() }];
    const { data, error } = await client.from('crm_leads').update({ stage, history }).eq('id', row.id).select('id');
    return !error && Array.isArray(data) && data.length === 1;
  } catch {
    return false;
  }
}

/** The order a request starts: their name, how to reach them, and their own words. Pure. */
export const orderFrom = (row) => ({
  customerName: row.name || 'No name given',
  contactValue: row.contact_value || '',
  channel: 'other',
  description: row.notes || '',
});

/** { customer id: name } for the threads of a business; {} when unread, and the thread keeps its number. */
export async function customerNames(slug, client = supabase) {
  try {
    const { data } = await client.rpc('business_customer_names', { p_instance_slug: slug });
    return Object.fromEntries((data || []).map((r) => [r.customer_user_id, r.name]));
  } catch {
    return {};
  }
}

/**
 * What waits on the shop, for its number and its bell (DR-2514): { requests, threads }, or null when it could not be read.
 * The database gives customers' names only to the people of the shop, so for anybody else this stops after one small read.
 */
export async function loadShopWaiting(client = supabase) {
  const requests = await loadRequests(client);
  if (!requests) return null;
  const names = await customerNames('moore-divahs', client);
  if (!Object.keys(names).length) return { requests, threads: [] };
  const got = await fetchMessages('moore-divahs');
  if (!got.ok) return null;
  return { requests, threads: groupThreads(got.rows).map((t) => ({ ...t, name: names[t.customerUserId] })) };
}
