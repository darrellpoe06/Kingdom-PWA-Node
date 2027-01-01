// When to look whether notifications are still on (DR-2627). Quiet: it never asks a person anything and never stops the app.
import { getInstanceId } from './table-sync.js';
import { fetchVapidPublicKey } from './push-key.js';
import { keepPushOn } from './push-stays.js';

export function watchPush(reg, supabase, { win = window, look = keepPushOn, key = fetchVapidPublicKey, instance = getInstanceId, wait = 4000 } = {}) {
  let busy = false;
  const go = async () => {
    if (busy || win.Notification?.permission !== 'granted') return;
    busy = true;
    try {
      const { data } = await supabase.auth.getSession();
      const userId = data?.session?.user?.id;
      if (userId) await look({ registration: reg, supabase, vapidPublicKey: await key(), instanceId: await instance(), userId, win });
    } catch {
      /* the next opening looks again */
    } finally {
      busy = false;
    }
  };
  setTimeout(go, wait);
  supabase.auth.onAuthStateChange?.((event) => event === 'SIGNED_IN' && setTimeout(go, wait));
  win.navigator.serviceWorker?.addEventListener?.('message', (e) => e.data?.type === 'PUSH_SUBSCRIPTION_CHANGED' && go());
  win.addEventListener?.('online', go);
}
