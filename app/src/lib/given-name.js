// The name a person gave us, before any piece of their email (DR-2506).
//
// A person made a profile as "Grace Bell" and some twenty screens called her "grace.bell". What they typed is on the sign-in
// itself, so it is read there, with nothing to wait for. Their email's first half is only for somebody who gave no name.
import * as sb from './supabase.js';

/** From a session or a user: what they typed when they signed up, or ''. Digits and an address are not a name. */
export function givenName(who) {
  const user = (who && who.user) || who || {};
  const meta = user.user_metadata || {};
  const name = String(meta.full_name || meta.name || meta.display_name || '').trim();
  return name && !name.includes('@') && /\p{L}/u.test(name) ? name : '';
}

/** For a screen that holds only the email: the signed-in person's own name when it is theirs, else the email's first half. */
export function namedAs(email) {
  const mail = String(email || '');
  try {
    const mine = sb.readPersistedSession();
    if (mine && mail && String(mine.user.email || '').toLowerCase() === mail.toLowerCase()) return givenName(mine) || mail.split('@')[0];
  } catch {
    /* no stored sign-in here */
  }
  return mail.split('@')[0];
}
