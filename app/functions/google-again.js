// A phone still running an app from before DR-2521 sends Google sign-in to our own sign-in server's old address, which needs a secret
// we do not use: "missing OAuth secret" (Christina, 2027-01-01, 1:34 PM). Kong hands that address here, and the person is sent to
// the app they were in, on the road that works. A return address that is not one of ours goes to the PoeTech app.
import { GOOGLE_GO, GOOGLE_HOST, GOOGLE_RETURNS } from '../src/lib/google-direct.js';

export function googleAgain(requestUrl) {
  let back = null;
  try {
    back = new URL(new URL(requestUrl).searchParams.get('redirect_to'));
  } catch {
    // none sent, or not an address
  }
  const ours = back && back.protocol === 'https:' && /^(www\.)?poetech\.us$/.test(back.hostname);
  const app = (ours && GOOGLE_RETURNS.find((p) => `${back.pathname}/`.startsWith(p))) || GOOGLE_RETURNS[0];
  const popup = ours && back.searchParams.get('oauth_popup') === '1';
  return `https://${GOOGLE_HOST}${app}?${GOOGLE_GO}=1${popup ? '&oauth_popup=1' : ''}`;
}

export async function onRequest(context) {
  return new Response(null, { status: 302, headers: { location: googleAgain(context.request.url), 'cache-control': 'no-store' } });
}
