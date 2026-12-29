// A form starts with what the signed-in person already told us: their name, cell and email (DR-2509).
// "Why would we be asking that for anybody... you already have that information" (Darrell, 2026-12-28).
// Only an empty box is filled, it is theirs to change, and somebody not signed in sees the form as it was.
import { useEffect } from 'react';
import * as sb from './supabase.js';
import { givenName } from './given-name.js';
import { myWaysIn } from './one-account.js';

const real = (mail) => (/@(phone|joined)\.poetech\.us$/i.test(String(mail || '')) ? '' : String(mail || ''));
/** (217) 555-0161, from however it is kept. */
export const cellWords = (phone) => {
  const d = String(phone || '')
    .replace(/\D/g, '')
    .slice(-10);
  return d.length === 10 ? `(${d.slice(0, 3)}) ${d.slice(3, 6)}-${d.slice(6)}` : '';
};

/** { name, email, cell } for the person signed in, or null when nobody is. */
export async function whatWeHave({ cell = false } = {}) {
  let session = null;
  try {
    session = sb.readPersistedSession();
  } catch {
    /* no stored sign-in here */
  }
  if (!session) return null;
  const mine = { name: givenName(session), email: real(session.user.email), cell: '' };
  if (cell) {
    let ways = await myWaysIn(sb.supabase);
    // Seconds after a sign-up the cell is still being put on the account; one more look finds it.
    if (ways && !(ways.phones || []).length) {
      await new Promise((r) => setTimeout(r, 4000));
      ways = (await myWaysIn(sb.supabase)) || ways;
    }
    mine.cell = cellWords(ways && ways.phones && ways.phones[0] && ways.phones[0]);
    if (!mine.email) mine.email = real(ways && ways.email);
  }
  return mine;
}

/** Fill the empty boxes of a form once. `boxes` names them: { name: 'riderName', cell: 'riderPhone' }. */
export function useWhatWeHave(setForm, boxes) {
  useEffect(() => {
    let on = true;
    const put = (mine) => {
      if (!on || !mine) return;
      setForm((form) => {
        const next = { ...form };
        for (const [k, box] of Object.entries(boxes)) if (!next[box] && mine[k]) next[box] = mine[k];
        return next;
      });
    };
    whatWeHave().then(put, () => {});
    if (boxes.cell)
      whatWeHave({ cell: true }).then(
        (mine) => mine && put({ cell: mine.cell, email: mine.email }),
        () => {}
      );
    return () => {
      on = false;
    };
  }, []); // eslint-disable-line react-hooks/exhaustive-deps -- once, when the form opens
}
