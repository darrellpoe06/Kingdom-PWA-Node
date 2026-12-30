// Who is asking, and which saves of this app may wait for the signal (DR-2468, lib/held.js).
import supabase from '../../lib/supabase.js';
import { held, whenSent } from '../../lib/held.js';
import { ringForMessages } from './tell-the-landlord.js';

export const userId = async (client) => {
  let id = null;
  try {
    id = (await client.auth.getUser()).data?.user?.id || null;
  } catch {
    /* no signal */
  }
  if (id || !client.auth.getSession) return id;
  try {
    return (await client.auth.getSession()).data?.session?.user?.id || null;
  } catch {
    return null;
  }
};
// A work order, a note, a message or a picture made with no signal waits on the phone and goes by itself (DR-2468).
// Rent, terms, who is assigned and who may come in are not held: those ask the server or they do not happen.
export const saves = (client) => (client === supabase ? held : client);
export const kept = (r) => (r && r.held ? { waits: true } : {});
whenSent('tenant_messages', (op) => {
  if (op.rows?.tenancy_id) ringForMessages(op.rows.tenancy_id);
});
