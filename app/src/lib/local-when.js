// =============================================================================
// local-when: a stored moment, shown on the clock the reader is holding
// =============================================================================
// Darrell, 2026-12-14, over a screenshot of What you have sent: his phone read
// 7:48 PM and the row he had just sent read 2026-12-15 01:48. The app was
// printing the first sixteen characters of the stored UTC string, so every
// evening entry carried tomorrow's date and an hour six ahead of his own.
//
// The stored value stays UTC; only the showing changes. The device's own zone
// is used, so the stamp matches the phone wherever the phone is. (DR-1878)
//
// Never invents a value: text that is not a moment comes back as it was, and a
// bare date (no time in it) is left alone, because shifting a day with no hour
// would move it to the wrong day.
// =============================================================================

const pad = (n) => String(n).padStart(2, '0');
const HAS_TIME = /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/;

/**
 * "2026-12-15T01:48:10Z" -> "2026-12-14 7:48 PM" on a Central-time device.
 * @param {string|number|Date} value a stored moment
 * @param {{ zone?: string }} opts zone is for tests; the device's zone otherwise
 */
export function localWhen(value, opts = {}) {
  if (value === null || value === undefined || value === '') return '';
  const raw = value instanceof Date ? value.toISOString() : String(value);
  if (typeof value === 'string' && !HAS_TIME.test(raw)) return raw.slice(0, 16);
  // A stored moment with no zone on it is UTC: that is how the house writes them.
  const iso = typeof value === 'string' && !/(Z|[+-]\d{2}:?\d{2})$/.test(raw) ? `${raw.replace(' ', 'T')}Z` : value;
  const d = new Date(iso);
  if (Number.isNaN(d.getTime())) return raw.slice(0, 16).replace('T', ' ');
  let parts;
  try {
    parts = new Intl.DateTimeFormat('en-US', {
      timeZone: opts.zone,
      year: 'numeric',
      month: 'numeric',
      day: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    }).formatToParts(d);
  } catch (_) {
    return raw.slice(0, 16).replace('T', ' ');
  }
  const p = Object.fromEntries(parts.map((x) => [x.type, x.value]));
  return `${p.year}-${pad(p.month)}-${pad(p.day)} ${p.hour}:${p.minute} ${p.dayPeriod}`;
}
