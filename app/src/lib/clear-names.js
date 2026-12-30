// =============================================================================
// clear-names -- the name a reader knows, beside the old spelling (DR-2183)
// =============================================================================
// Darrell 2026-12-22, from a lesson that quoted "the days of Noe": the reader
// should meet Noah. The KJV New Testament spells many names the Greek way (Noe,
// Elias, Esaias). They are the same people the Old Testament calls Noah, Elijah
// and Isaiah.
//
// THE QUOTATION IS NEVER REWORDED (DR-0076). The stored text keeps every letter
// of the KJV, and so do its gates. On the screen the known name stands beside
// the old one in brackets, "Noe [Noah]", and the voice says only "Noah".
//
// EVERY PAIR IS PROVEN, NOT REMEMBERED: clear-names.test.js reads each KJV New
// Testament verse that holds an old spelling and requires the World English
// Bible to print the known name in that same verse.
//
// ONLY A NEW TESTAMENT QUOTATION IS TOUCHED: words in double quotes with their
// own reference after them. A man called Elias in a story keeps his name.
// =============================================================================

export const CLEAR_NAMES = Object.freeze({
  Noe: 'Noah',
  Elias: 'Elijah',
  Esaias: 'Isaiah',
  Jeremias: 'Jeremiah',
  Jeremy: 'Jeremiah',
  Osee: 'Hosea',
  Jonas: 'Jonah',
  Eliseus: 'Elisha',
  Sion: 'Zion',
  Messias: 'Messiah',
  Booz: 'Boaz',
  Rachab: 'Rahab',
  Gedeon: 'Gideon',
  Agar: 'Hagar',
  Core: 'Korah',
  Charran: 'Haran',
  Sem: 'Shem',
  Ezekias: 'Hezekiah',
  Urias: 'Uriah',
  Josias: 'Josiah',
  Chanaan: 'Canaan',
  Sina: 'Sinai',
  Timotheus: 'Timothy',
  Marcus: 'Mark',
  Lucas: 'Luke',
  Joatham: 'Jotham',
  Achaz: 'Ahaz',
  Ozias: 'Uzziah',
  Madian: 'Midian',
  Sychem: 'Shechem',
  Balac: 'Balak',
  Cis: 'Kish',
  Aser: 'Asher',
  Nephthalim: 'Naphtali',
  Zabulon: 'Zebulun',
  Juda: 'Judah',
  Phares: 'Perez',
  Thamar: 'Tamar',
  Roboam: 'Rehoboam',
  Josaphat: 'Jehoshaphat',
});

// Old spellings that are nothing else in English, so the voice may say the known
// name even where no reference stands beside them (a Bible chapter read aloud).
const ALWAYS_THE_NAME = ['Noe', 'Esaias', 'Jeremias', 'Osee', 'Eliseus', 'Messias', 'Booz', 'Gedeon', 'Ezekias', 'Nephthalim', 'Zabulon'];

const alternatives = (names) => names.join('|');
const OLD = alternatives(Object.keys(CLEAR_NAMES));
const OLD_RE = new RegExp(`\\b(${OLD})\\b(?! \\[)`, 'g');
const PAIR_RE = new RegExp(`\\b(${OLD}) \\[([A-Z][a-z]+)\\]`, 'g');
const ALWAYS_RE = new RegExp(`\\b(${alternatives(ALWAYS_THE_NAME)})\\b`, 'g');
const QUOTED_WITH_REF = /(["“])([^"“”]+)(["”]\s*\()([^)]+\))/g;
const NEW_TESTAMENT =
  /^\s*(?:Matt|Mark|Luke|John|Acts|Rom|[12] ?Cor|Gal|Eph|Phil|Col|[12] ?Thess|[12] ?Tim|Titus|Philem|Heb|James|[12] ?Pet|[123] ?John|Jude|Rev)/i;

/** For the screen: "Noe" in a New Testament quotation reads "Noe [Noah]". Pure, and safe to run twice. */
export function withClearNames(text) {
  if (typeof text !== 'string' || !text) return text;
  return text.replace(QUOTED_WITH_REF, (whole, open, words, close, ref) =>
    NEW_TESTAMENT.test(ref) ? open + words.replace(OLD_RE, (m, old) => `${old} [${CLEAR_NAMES[old]}]`) + close + ref : whole
  );
}

/** The text exactly as stored: every "Noe [Noah]" back to "Noe". Pure. */
export function withoutClearNames(text) {
  return typeof text === 'string' ? text.replace(PAIR_RE, '$1') : text;
}

/** For the voice: only the known name is said. Pure. */
export function sayClearNames(text) {
  if (typeof text !== 'string' || !text) return text;
  return withClearNames(text)
    .replace(PAIR_RE, (m, old, known) => known)
    .replace(ALWAYS_RE, (m, old) => CLEAR_NAMES[old]);
}
