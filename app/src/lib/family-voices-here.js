// Which of the family's voices the house can speak right now (DR-2539): its own list, asked once and kept for a few minutes.
// A voice is offered only when the house says it has it, so no name on the list ever reads in somebody else's voice.
import { FAMILY_VOICES } from './our-voices.js';

const KEEP_MS = 5 * 60 * 1000;
const WAIT_MS = 8000;
let asked = null; // { at, list: Promise<string[]> }

async function ask(fetchImpl, base) {
  const ctrl = typeof AbortController !== 'undefined' ? new AbortController() : null;
  const timer = setTimeout(() => ctrl && ctrl.abort(), WAIT_MS);
  try {
    const r = await fetchImpl(`${base}/voice-lite/health`, { signal: ctrl ? ctrl.signal : undefined });
    const body = r && r.ok ? await r.json() : null;
    return Array.isArray(body && body.family) ? body.family.filter((k) => FAMILY_VOICES[k]) : [];
  } catch {
    return [];
  } finally {
    clearTimeout(timer);
  }
}

/** The names the house has, [] when it has none or does not answer. Never throws. */
export function familyVoicesHere({ fetchImpl = typeof fetch !== 'undefined' ? fetch : null, base = '', now = Date.now() } = {}) {
  if (!fetchImpl) return Promise.resolve([]);
  if (!asked || now - asked.at > KEEP_MS) {
    const mine = { at: now, list: ask(fetchImpl, base) };
    asked = mine;
    mine.list.then((l) => {
      if (!l.length && asked === mine) asked = null; // no answer is not remembered as "none"
    });
  }
  return asked.list;
}
export const forgetFamilyVoicesForTests = () => {
  asked = null;
};
