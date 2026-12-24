// Our own names, spelled right when they are spoken (DR-2306).
//
// Darrell, 2026-12-24: "Why do you keep typing PO properties as PO instead of
// POE? Stop doing that. You should recognize that." No page of ours spells it
// that way; a phone's listener does, because it hears "Po" and has never met
// the family. Only a whole name is corrected, never a lone word, so "a po box"
// and a river stay as they were said.
const NAMES = [
  [/\bp(?:o|oe|oh)(?:'s)?[ -]+(property|properties)\b/gi, 'Poe Properties', /properties$/i],
  [/\bp(?:o|oe|oh)[ -]+tech\b/gi, 'PoeTech'],
  [/\bdar+[yei]l+[ ]+p(?:o|oe|oh)\b/gi, 'Darrell Poe'],
];

/** `text` with Poe Properties, PoeTech and Darrell Poe spelled as they are. */
export function spellOurNames(text) {
  return NAMES.reduce((said, [heard, name, whole]) => (
    said.replace(heard, (m) => (whole && !whole.test(m) ? 'Poe Property' : name))
  ), String(text || ''));
}
