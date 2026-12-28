// What the person signed in may still add (DR-2473): a first name, a last name, a picture, a cell phone and an email. It is
// offered where they look for it and never pushed at them. The phone and the email go through WaysIn, which proves them.
import supabase from './supabase.js';
import { loadMyProfile } from './profiles-sync.js';
import { myWaysIn } from './one-account.js';

export const NEEDED = Object.freeze([
  { key: 'first', label: 'First name' },
  { key: 'last', label: 'Last name' },
  { key: 'photo', label: 'Picture' },
  { key: 'phone', label: 'Cell phone' },
  { key: 'email', label: 'Email' },
]);

/** Pure: which of the five are not there yet. */
export function missingDetails(profile, ways) {
  const have = {
    first: !!(profile && profile.firstName),
    last: !!(profile && profile.lastName),
    photo: !!(profile && profile.photoThumb),
    phone: !!(ways && ways.phones && ways.phones.length),
    email: !!(ways && ways.email),
  };
  return NEEDED.filter((n) => !have[n.key]);
}

/** { profile, missing }, or null when nobody is signed in, nothing is missing, or it could not be read. */
export async function loadMyDetails(uid) {
  if (!uid) return null;
  const [profile, ways] = await Promise.all([loadMyProfile(), myWaysIn(supabase)]);
  if (!ways || (profile && profile.fromDevice)) return null;
  const missing = missingDetails(profile, ways);
  return missing.length ? { profile, missing } : null;
}
