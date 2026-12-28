// Making an account asks for the name, the cell phone and the email together, so nobody ends up with two (DR-2473). Darrell,
// 2026-12-28, of his manager and of himself: one was made with a phone, another with an email, and the app called them two
// people. One PIN opens the account by the phone or by the email. An email that already has an account is never given a second
// one: the person is told, and signs in to the one they have.
import { saveContactEmail, signInWithPhonePin, signUpWithPassword, signUpWithPhonePin, supabase, validatePhonePin } from './supabase.js';
import { addEmail, addPhone } from './one-account.js';

const real = () => ({ saveContactEmail, signInWithPhonePin, signUpWithPassword, signUpWithPhonePin, addEmail, addPhone });
export const ALREADY =
  'You already have an account with that email. Tap "Already have a profile? Sign in" and use it. Your cell phone can be added once you are in.';

/** The email side of an account opened by a PIN: long, random, never shown. The email itself opens with the PIN. */
export const unseenPassword = (c = globalThis.crypto) => [...c.getRandomValues(new Uint8Array(24))].map((n) => n.toString(16).padStart(2, '0')).join('');

/** What is missing or mistyped, in words, or ''. */
export function whyNotYet({ name, phone, email, pin, pinConfirm }) {
  if (!String(name || '').trim()) return 'Please add your first name.';
  const v = validatePhonePin(phone, pin);
  if (v.error) return v.error.message;
  if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(email || '').trim())) return 'Please enter your email address.';
  return pin === pinConfirm ? '' : 'The two PINs don’t match.';
}

/** { data, error } as supabase-js answers; `had` when the phone and PIN were already theirs. */
export async function signUpTogether({ name, phone, email, pin }, io = real()) {
  const secret = unseenPassword();
  const theirs = await io.signInWithPhonePin(phone, pin);
  if (!theirs.error && theirs.data && theirs.data.session) {
    const added = await io.addEmail(supabase, email, secret);
    if (!added.ok) await io.saveContactEmail(email).catch(() => {});
    return { ...theirs, had: true };
  }
  const made = await io.signUpWithPassword(email, secret, name);
  if (made.error) return /already|registered|exists/i.test(String(made.error.message || '')) ? { data: { session: null }, error: { message: ALREADY } } : made;
  // Some servers answer a taken email with an account that has no way in, and no error.
  if (made.data && made.data.user && Array.isArray(made.data.user.identities) && !made.data.user.identities.length)
    return { data: { session: null }, error: { message: ALREADY } };
  if (!made.data || !made.data.session) {
    // The server wants the email answered first, and it cannot send one: the phone and PIN open it today.
    const byPhone = await io.signUpWithPhonePin(phone, pin, name);
    if (!byPhone.error) await io.saveContactEmail(email).catch(() => {});
    return byPhone;
  }
  const phoneOn = await io.addPhone(supabase, phone, pin);
  if (phoneOn.ok) return made;
  // The number opens another account with another PIN, or the server did not answer. The PIN must still open this one, so the
  // person is never left with a password nobody knows.
  const { error } = await supabase.auth.updateUser({ password: pin, data: { phone } });
  return { ...made, phoneNotOn: phoneOn.reason || 'unreachable', stuck: !!error };
}
