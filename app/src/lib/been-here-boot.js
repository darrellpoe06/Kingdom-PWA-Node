// One person, one account (DR-2669). Darrell, 2027-01-01: "look for the same exact name... and then ask them if that is who they are...
// Do we need to update your information?" The database decides who is asked, and each account is asked once. Nothing loads for anybody
// else. It waits until nobody is typing, talking or recording.
import { onAuthChange, supabase } from './supabase.js';
import { whenIntakeFree } from './intake-guard.js';

export const LATER = 'poe-been-here-later';
const later = (id, store) => {
  try {
    return store.getItem(LATER) === id;
  } catch {
    return false;
  }
};

export function watchBeenHere({ win = window, client = supabase, onChange = onAuthChange, free = whenIntakeFree, load = null } = {}) {
  let asked = '';
  const open =
    load ||
    (() =>
      Promise.all([import('react'), import('react-dom/client'), import('../components/BeenHere.jsx')]).then(
        ([React, { createRoot }, { default: BeenHere }]) => {
          const host = win.document.body.appendChild(win.document.createElement('div'));
          const root = createRoot(host);
          const close = () => {
            root.unmount();
            host.remove();
          };
          root.render(React.createElement(BeenHere, { onClose: close }));
        }
      ));
  return onChange(async (session) => {
    const id = session && session.user && session.user.id;
    if (!id || id === asked || !client || later(id, win.sessionStorage)) return;
    asked = id;
    try {
      const { data, error } = await client.rpc('ask_been_here');
      if (error || data !== true) return;
      free(() => {
        Promise.resolve(open()).catch(() => {
          asked = ''; // no signal: the next sign-in or visit asks
        });
      });
    } catch {
      asked = '';
    }
  });
}
