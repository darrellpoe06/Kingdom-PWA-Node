// A DOOR OPENED BY ITS PLAIN ADDRESS (DR-2411). poetech.us/moore/app/ and poetech.us/tlc/app/ exist to be those apps, but
// each needed its own word in the address (?moore=1, ?tlc=1) on top of the path, so the plain address showed PoeTech's
// front page. DR-0958 found the same on Poe Properties and settled it: the path is the door. An address that names a page
// (?view=, ?tab=) is how a notification lands on its message, so that one is left to the shell, as it was.
export function onBareDoor(name, loc = typeof window === 'undefined' ? null : window.location) {
  try {
    if (!new RegExp(`^/${name}/app(/|$)`).test(String((loc && loc.pathname) || ''))) return false;
    const sp = new URLSearchParams(loc.search || '');
    return !sp.get('view') && !sp.get('tab');
  } catch {
    return false;
  }
}
