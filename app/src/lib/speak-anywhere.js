// =============================================================================
// speak-anywhere — which box may be spoken into, and putting the words there
// =============================================================================
// Darrell 2027-01-01: "everywhere should have the ability to type and just talk
// it in... we want all options."
//
// One rule for every box in every app, now and later, in the same way the date
// boxes open their calendar (date-picker-tap). Typing is never taken away.
//
// Never offered: passwords, PINs, codes, cards, bank numbers and government
// numbers, which nobody should say out loud; and a box whose screen already has
// its own Speak button beside it. In the TLC app it is offered only where the
// phone itself does the hearing, because what is said there goes nowhere.
// =============================================================================
import { currentDoor } from './app-doors.js';

const WORDS = new Set(['text', 'search', 'email', 'tel', 'url', 'number', '']);
const SECRET =
  /\b(pass(word|code|phrase)?|pin|otp|token|secret|api key|bridge|cvv|cvc|card number|routing|account number|social security|ssn|driver.?s? licen[sc]e|security code|sign-in code|code)\b/i;

/** Everything a box calls itself. */
export function boxName(el) {
  const by = (el.getAttribute?.('aria-labelledby') || '')
    .split(/\s+/)
    .map((id) => (id ? el.ownerDocument.getElementById(id)?.textContent : ''))
    .join(' ');
  return [el.getAttribute?.('aria-label'), by, ...[...(el.labels || [])].map((l) => l.textContent), el.name, el.id, el.placeholder].filter(Boolean).join(' ');
}
/** Pure on the element. May this box be spoken into? */
export function mayBeSpoken(el) {
  if (!el?.tagName) return false;
  const area = el.tagName === 'TEXTAREA';
  if (!area && el.tagName !== 'INPUT') return false;
  if (el.disabled || el.readOnly) return false;
  if (!area && !WORDS.has(String(el.type || '').toLowerCase())) return false;
  if (el.closest?.('[data-no-speak]')) return false;
  if (/password|one-time-code|cc-/.test(el.autocomplete || el.getAttribute('autocomplete') || '')) return false;
  if (
    SECRET.test(
      boxName(el)
        .replace(/[-_]/g, ' ')
        .replace(/\bzip code\b/gi, 'zip')
    )
  )
    return false;
  return !hasItsOwn(el);
}
/** A screen that already put a Speak button beside this box keeps its own. */
function hasItsOwn(el) {
  if (el.tagName !== 'TEXTAREA') return false;
  let up = el.parentElement;
  for (let i = 0; up && i < 3; i += 1, up = up.parentElement)
    if (up.querySelector('button[aria-label*="instead of typing" i], button[aria-label*="voice input" i]')) return true;
  return false;
}
/** Is this a screen where nothing said may leave the phone? */
export const staysHere = (loc = window.location) =>
  currentDoor(loc.pathname, loc.search).key === 'tlc' || /(^|[?&])view=(tlc|practice)/i.test(loc.search || '') || /^\/tlc(\/|$)/.test(loc.pathname || '');

const SMALL = 'zero one two three four five six seven eight nine ten eleven twelve'.split(' ');
/** Pure. What was said, the way this kind of box wants it. */
export function forBox(type, said) {
  const t = String(said || '').trim();
  if (type === 'email')
    return t
      .toLowerCase()
      .replace(/\s+at\s+/g, '@')
      .replace(/\s+dot\s+/g, '.')
      .replace(/\s+underscore\s+/g, '_')
      .replace(/\s+(?:dash|hyphen)\s+/g, '-')
      .replace(/\s+/g, '');
  if (type === 'url')
    return t
      .toLowerCase()
      .replace(/\s+dot\s+/g, '.')
      .replace(/\s+slash\s+/g, '/')
      .replace(/\s+/g, '');
  if (type === 'number')
    return t.replace(/\b[a-z]+\b/gi, (w) => (SMALL.includes(w.toLowerCase()) ? SMALL.indexOf(w.toLowerCase()) : '')).replace(/[^\d.-]/g, '');
  if (type === 'tel')
    return t
      .replace(/\b[a-z]+\b/gi, (w) => (SMALL.includes(w.toLowerCase()) ? SMALL.indexOf(w.toLowerCase()) : ''))
      .replace(/[^\d+() -]/g, '')
      .replace(/(\d)\s+(?=\d\b)/g, '$1')
      .trim();
  return t;
}
const kindOf = (el) =>
  el.tagName === 'TEXTAREA' ? 'text' : el.type === 'number' || el.inputMode === 'numeric' || el.inputMode === 'decimal' ? 'number' : el.type;
/** Put the words in the box where the cursor is, as if they were typed, so the screen hears about it. True when they went in. */
export function putWords(el, said) {
  const kind = kindOf(el);
  const words = forBox(kind, said);
  if (!words || !el.isConnected) return false;
  const had = el.value;
  let next;
  if (kind === 'text' || kind === 'search') {
    const at = typeof el.selectionStart === 'number' ? el.selectionStart : had.length;
    const to = typeof el.selectionEnd === 'number' ? el.selectionEnd : at;
    const before = had.slice(0, at);
    const after = had.slice(to);
    const put = `${before && !/\s$/.test(before) ? ' ' : ''}${words}${after && !/^\s/.test(after) ? ' ' : ''}`;
    next = before + put + after;
    el.__spokeTo = (before + put).length;
  } else next = had + words;
  const most = el.maxLength > 0 ? el.maxLength : Infinity;
  next = next.slice(0, most);
  if (next === had) return false;
  Object.getOwnPropertyDescriptor(el.tagName === 'TEXTAREA' ? window.HTMLTextAreaElement.prototype : window.HTMLInputElement.prototype, 'value').set.call(
    el,
    next
  );
  el.dispatchEvent(new Event('input', { bubbles: true }));
  try {
    if (el.__spokeTo) el.setSelectionRange(Math.min(el.__spokeTo, next.length), Math.min(el.__spokeTo, next.length));
  } catch {
    /* this kind of box has no cursor to move */
  }
  return true;
}
