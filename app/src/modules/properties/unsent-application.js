// The answers of an application not sent yet, on the applicant's own phone and nowhere else (DR-2410).
// DR-2392 left it open: someone who closed the page before Send started over. Nothing here goes to us:
// it is read back into the form on the same phone, dropped the moment it is sent, erased by one tap,
// and gone by itself after fourteen days. The yes that signs is never kept, nor any paper picked.
const KEY = 'poe-properties-unsent-application';
export const KEPT_DAYS = 14;
/** Filled in by the form itself, so it is not something a person wrote. */
const OURS = new Set(['unit.startDate']);
const store = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};
export const wrote = (values = {}) => Object.entries(values).some(([k, v]) => !OURS.has(k) && String(v ?? '').trim() !== '');

export function dropUnsent() {
  try {
    store()?.removeItem(KEY);
  } catch {
    /* nothing was kept */
  }
}

/** True when it is on the phone; false when the phone keeps nothing (a private window, a full phone). */
export function keepUnsent({ values, unit }, now = Date.now()) {
  if (!wrote(values)) {
    dropUnsent();
    return false;
  }
  try {
    store().setItem(KEY, JSON.stringify({ values, unit: unit || '', at: now }));
    return true;
  } catch {
    return false;
  }
}

export function readUnsent(now = Date.now()) {
  try {
    const kept = JSON.parse(store().getItem(KEY) || 'null');
    if (!kept || typeof kept.values !== 'object' || !wrote(kept.values)) return null;
    const age = now - Number(kept.at);
    if (!(age >= 0 && age < KEPT_DAYS * 86400000)) {
      dropUnsent();
      return null;
    }
    return kept;
  } catch {
    return null;
  }
}
