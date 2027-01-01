// google-direct — Google sign-in with a public key and no secret (DR-2521).
//
// Google hands the browser a signed note that says who this is. Our own sign-in server checks Google's signature, that the
// note was made for this app, and that it answers the question this device asked (the nonce). Nothing has to be kept secret,
// so nothing has to be typed on the NAS. No script of Google's runs in our pages.
//
// The person comes back to the exact page they left. Asked for: name, email and picture. Never mail or files.

/** The public key of our sign-in project at Google. Public by design; it only works for poetech.us. The NAS reads the same one
 *  (infra/nas-supabase/google-public-key.txt). */
export const GOOGLE_CLIENT_ID = '602594586041-b2ej0q4n41r29kmojdp78ddb39p13ig1.apps.googleusercontent.com';
export const GOOGLE_HOST = 'poetech.us';
/** Where Google may send a person back. Google holds the same list; an address not on it is refused there. */
export const GOOGLE_RETURNS = Object.freeze(['/poetech-app/', '/lovecorner/app/', '/properties/app/', '/moore/app/', '/tlc/app/']);
/** Opening one of those apps with this on its address starts Google sign-in at once (functions/google-again.js). */
export const GOOGLE_GO = 'google_go';
const KEY = 'poe-google-asked';
const GOOD_FOR_MS = 10 * 60 * 1000;

const text = (bytes) => [...bytes].map((b) => b.toString(16).padStart(2, '0')).join('');
const random = () => text(crypto.getRandomValues(new Uint8Array(24)));
const sha256 = async (s) => text(new Uint8Array(await crypto.subtle.digest('SHA-256', new TextEncoder().encode(s))));

/** This road is open: the key is here, and this is the address Google knows. */
export function googleDirectHere(win = window, clientId = GOOGLE_CLIENT_ID) {
  return !!clientId && win.location.hostname === GOOGLE_HOST;
}

/** The address to send somebody to, with what to check when they come back kept on this device. */
export async function googleAddress({ win = window, clientId = GOOGLE_CLIENT_ID, popup = false } = {}) {
  const { pathname, search, origin } = win.location;
  const back = GOOGLE_RETURNS.find((p) => pathname.startsWith(p)) || GOOGLE_RETURNS[0];
  const nonce = random();
  const state = random();
  win.localStorage.setItem(KEY, JSON.stringify({ nonce, state, popup, back: pathname + search, at: Date.now() }));
  const q = new URLSearchParams({
    client_id: clientId,
    response_type: 'id_token',
    scope: 'openid email profile',
    redirect_uri: origin + back,
    nonce: await sha256(nonce),
    state,
    prompt: 'select_account',
  });
  return `https://accounts.google.com/o/oauth2/v2/auth?${q}`;
}

/** Somebody was sent here to start over on this road: take the word off the address, so coming back does not start it again, and go. */
export async function startGoogleIfAsked(win = window) {
  const q = new URLSearchParams(win.location.search);
  if (q.get(GOOGLE_GO) !== '1' || !googleDirectHere(win)) return false;
  const popup = q.get('oauth_popup') === '1';
  win.history.replaceState(null, '', win.location.pathname);
  win.location.replace(await googleAddress({ win, popup }));
  return true;
}

/** A person just came back from Google on this address: { token, nonce, back, popup, refused }, or null. Read once. */
export function backFromGoogle(win = window) {
  let h, asked;
  try {
    h = new URLSearchParams(String(win.location.hash || '').replace(/^#/, ''));
    if (!h.get('state') || !(h.get('id_token') || h.get('error'))) return null;
    asked = JSON.parse(win.localStorage.getItem(KEY) || 'null');
  } catch {
    return null;
  }
  // Only an answer to what this device asked, and only soon after.
  if (!asked || asked.state !== h.get('state')) return null;
  win.localStorage.removeItem(KEY);
  win.history?.replaceState(null, '', win.location.pathname); // the note does not stay in the address
  const late = Date.now() - asked.at > GOOD_FOR_MS;
  return { token: late ? null : h.get('id_token'), nonce: asked.nonce, back: asked.back, popup: asked.popup === true, refused: late ? 'late' : h.get('error') };
}

/** Our own server checks the note and signs the person in. */
export async function finishGoogle(client, came) {
  if (!came?.token) return { ok: false, error: came?.refused || 'nothing came back' };
  const { data, error } = await client.auth.signInWithIdToken({ provider: 'google', token: came.token, nonce: came.nonce });
  return { ok: !error && !!data?.session, error: error?.message || null };
}
