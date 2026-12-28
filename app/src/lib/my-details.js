// What the app still needs from the person signed in (DR-2473): a first name, a last name, a picture, a cell phone and an
// email. Asked in every app, a little at a time, until it is there; "Not now" rests it for a day. Nothing is held back
// from a person who leaves one out. The phone and the email are asked by WaysIn, which proves them.
import supabase from './supabase.js';
import { loadMyProfile } from './profiles-sync.js';
import { myWaysIn } from './one-account.js';

const DAY = 24 * 60 * 60 * 1000;
const LATER = (uid) => `poe-details-later-${uid}`;
const NO_EMAIL = (uid) => `poe-details-no-email-${uid}`;
const DONE = (uid) => `poe-details-done-${uid}`;
const read = (k) => {
  try {
    return Number(globalThis.localStorage.getItem(k)) || 0;
  } catch {
    return 0;
  }
};
const write = (k, v) => {
  try {
    globalThis.localStorage.setItem(k, String(v));
  } catch {
    /* a private window asks again next time */
  }
};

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

/** "I have no email" is an answer: it is not asked again on this device. My profile still has the box. */
export const sayNoEmail = (uid) => write(NO_EMAIL(uid), 1);
export const restDetails = (uid, now = Date.now()) => write(LATER(uid), now);
export const detailsResting = (uid, now = Date.now()) => now - read(LATER(uid)) < DAY;

/** { profile, missing } or null when nobody is signed in, nothing is missing, or it could not be read. A failed read never asks. */
export async function loadMyDetails(uid) {
  if (!uid || read(DONE(uid)) > Date.now() - 30 * DAY) return null;
  const [profile, ways] = await Promise.all([loadMyProfile(), myWaysIn(supabase)]);
  if (!ways || (profile && profile.fromDevice)) return null;
  const missing = missingDetails(profile, ways).filter((m) => m.key !== 'email' || !read(NO_EMAIL(uid)));
  if (!missing.length) {
    write(DONE(uid), Date.now());
    return null;
  }
  return { profile, missing };
}
