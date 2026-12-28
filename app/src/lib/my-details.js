// What the person signed in may still add (DR-2473): a first name, a last name, a picture, a cell phone and an email. It is
// offered where they look for it and never pushed at them. The phone and the email go through WaysIn, which proves them.
import supabase from './supabase.js';
import { loadMyProfile } from './profiles-sync.js';
import { myWaysIn } from './one-account.js';
import { ownNameOf } from './signup-metrics.js';

export const NEEDED = Object.freeze([
  { key: 'first', label: 'First name' },
  { key: 'last', label: 'Last name' },
  { key: 'photo', label: 'Picture' },
  { key: 'phone', label: 'Cell phone' },
  { key: 'email', label: 'Email' },
]);

/**
 * Pure: do we already hold a name for this person? What they signed up with, their profile, and the name on any place they
 * were given all count. The two boxes for a first and a last name came later (0417), so an account from before them has a name
 * and two empty boxes; that is not a missing name, and we never ask for what we have (Darrell, 2026-12-28).
 */
export function hasName(profile, user, seatNames = []) {
  if (profile && (profile.firstName || profile.lastName)) return true;
  const email = String((user && user.email) || '').toLowerCase();
  const meta = (user && user.user_metadata) || {};
  const real = (n) => {
    const name = ownNameOf(n, email);
    return !!name && name !== 'Member' && name.toLowerCase() !== email.split('@')[0];
  };
  return [profile && profile.displayName, meta.full_name, meta.name, meta.display_name, meta.first_name, ...seatNames].some(real);
}

/** Pure: what we do not hold yet. A name is asked for only when there is none at all. */
export function missingDetails(profile, ways, named = hasName(profile, null)) {
  const have = {
    first: named,
    last: named,
    photo: !!(profile && profile.photoThumb),
    phone: !!(ways && ways.phones && ways.phones.length),
    email: !!(ways && ways.email),
  };
  return NEEDED.filter((n) => !have[n.key]);
}

/** Pure: the button says what it is for, "Add my email or a picture", so nobody has to open it to find out. */
export function addWords(missing) {
  const has = (k) => missing.some((m) => m.key === k);
  const parts = [(has('first') || has('last')) && 'my name', has('phone') && 'my cell phone', has('email') && 'my email', has('photo') && 'my picture'].filter(Boolean);
  return `Add ${parts.length > 1 ? `${parts.slice(0, -1).join(', ')} or ${parts[parts.length - 1]}` : parts[0]}`;
}

/** The names on the places this person was given; [] when there are none or they could not be read. */
async function mySeatNames(uid) {
  try {
    const { data } = await supabase.from('instance_members').select('display_name').eq('user_id', uid);
    return (data || []).map((r) => r.display_name);
  } catch (_) {
    return [];
  }
}

/** { profile, missing }, or null when nobody is signed in, nothing is missing, or it could not be read. */
export async function loadMyDetails(uid, user = null) {
  if (!uid) return null;
  const [profile, ways] = await Promise.all([loadMyProfile(), myWaysIn(supabase)]);
  if (!ways || (profile && profile.fromDevice)) return null;
  const named = hasName(profile, user) || hasName(null, user, await mySeatNames(uid));
  const missing = missingDetails(profile, ways, named);
  return missing.length ? { profile, missing } : null;
}
