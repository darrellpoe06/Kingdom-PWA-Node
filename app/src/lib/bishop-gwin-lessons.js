// =============================================================================
// bishop-gwin-lessons — Bishop Lloyd E. Gwin's lessons teach what HE said (DR-1713)
// =============================================================================
// Darrell, 2026-11-30: "What about BG's lessons?!!!" / "BG is our main leader...
// for our institution so we need pictures of him too" / "Show me BG's lessons
// with his pictures when built!!!!"
//
// Every lesson built on one of Bishop Gwin's recorded messages is listed here
// with the recordings it quotes. Each such lesson module exports HIS_LINES:
// every line of his the lesson prints between ‘ ’, exactly as printed. The gate
// (bishop-gwin-lessons-quote-him.test.js) checks three things for each line:
// it is printed in the lesson, it is printed inside ‘ ’, and its words (letters
// and digits, case and punctuation aside) stand in the house's own transcript
// of one of the lesson's recordings, committed at
// docs/99-session-notes/sources/bishop-gwin/<video id>.txt. A line of ours
// dressed as his cannot ship.
//
// HIS VOICE IS NOT OURS. Inside his quoted lines he says "God", as he preached
// it; DR-0210 governs our authored voice, never a quotation, so his lines are
// excused from the our-voice check (voiceAllowFor) and nothing else is.
//
// THE PORTRAIT. The church's own photograph of him, attached by Darrell
// 2026-11-12 for the Love Corner (public/lovecorner/bishop-lloyd-e-gwin-*.jpg),
// copied byte for byte to public/lesson-figures/bishop-gwin/. Never retouched,
// regenerated or cut out. It is the figure of every lesson listed here.
// =============================================================================

import { TAUGHT_BY_BG_IDS } from './bible-study-session.js';
import { BISHOP_GWIN_MESSAGE_LESSONS } from './bishop-gwin-message-lessons.js';

export const BISHOP_GWIN = Object.freeze({
  name: 'Bishop Lloyd E. Gwin',
  role: 'Senior Bishop of The Church Of The Living God; pastor of the house',
});

export const BISHOP_GWIN_PORTRAIT = Object.freeze({
  id: 'bishop-gwin-portrait',
  kind: 'image',
  title: 'Bishop Lloyd E. Gwin',
  src: '/lesson-figures/bishop-gwin/bishop-lloyd-e-gwin-800.jpg',
  width: 800,
  height: 1000,
  alt: 'A color portrait photograph of Bishop Lloyd E. Gwin, smiling broadly, in a dark pinstripe suit, white shirt and red patterned tie, with a church pin on his lapel, against a gray background.',
  caption: 'Bishop Lloyd E. Gwin, Senior Bishop of The Church Of The Living God and our pastor. This lesson teaches from his own message.',
  source: 'The church’s own portrait of Bishop Gwin, shared with the house on 2026-11-12; shown unaltered.',
  depictsPeople: true,
  photographOf: 'Bishop Lloyd E. Gwin',
  license: 'The church’s own photograph, used by the house with its permission',
});

/** A recording the house holds of one of his messages. */
const rec = (video, date, service, title) => ({ video, date, service, title, url: `https://youtu.be/${video}` });

/**
 * Every Bishop Gwin lesson and the recordings it quotes. `file` is where the
 * module lives (its HIS_LINES export is read from there by the gate).
 */
export const BISHOP_GWIN_LESSONS = [
  {
    id: 'll14-ten-healed-one-whole',
    file: 'living-lessons-rebuilt/ll14-ten-healed-one-whole.js',
    recordings: [
      rec('hj4MAGrjFQc', '2024-11-24', 'Sunday', 'Give God A Loud Praise!'),
      rec('AgBDQ99zfHE', '2024-11-27', 'Wednesday', 'Give God A Loud Praise!'),
    ],
  },
  {
    id: 'll124-equipped-to-win-the-hour-you-are-losing-the-word-again-and-the-man-who-did-not-want-the-job',
    file: 'living-lessons-rebuilt/ll124-equipped-to-win-the-hour-you-are-losing-the-word-again-and-the-man-who-did-not-want-the-job.js',
    recordings: [rec('WQIcLeynG0w', '2026-09-02', 'Wednesday', 'Equipped To Win')],
  },
  {
    id: 'll202-prepared-before-the-position-homecoming-legacy-good-success-and-represent',
    file: 'living-lessons-rebuilt/ll202-prepared-before-the-position-homecoming-legacy-good-success-and-represent.js',
    recordings: [rec('B6aZq8dPRT0', '2026-09-27', 'Sunday', 'Once A Christian - Always A Christian!')],
  },
  {
    id: 'll325-god-is-able',
    file: 'living-lessons/ll325-god-is-able.js',
    recordings: [rec('jiqAXOEcK0Q', '2026-11-18', 'Wednesday', 'God Is Able!'), rec('Y-QJ1_bEgsU', '2026-11-15', 'Sunday', 'God Is Able! (Battlecry Sunday)')],
  },
  ...[
    // Folded into L350 on 2026-12-01: his Wednesday study on the Sunday outline L350 was first built from.
    [
      'll350-greater-within-than-around-the-treasure-in-earthen-vessels',
      [rec('QAKWNh6OBpE', '2026-11-25', 'Wednesday', 'What God Has Placed Inside Of You Is Greater')],
    ],
    [
      'll352-weve-got-to-help-somebody',
      [rec('ce4j-7BHKoo', '2026-01-18', 'Sunday', "We've Got to Help Somebody!"), rec('fGgEm6Mhk8g', '2026-01-21', 'Wednesday', "We've Got To Help Somebody")],
    ],
    [
      'll353-i-can-do-all-things-through-christ',
      [
        rec('iVmQ0ioX6Bc', '2026-11-08', 'Sunday', 'I Can Do All Things Through Christ Who Strengthens Me!'),
        rec('hnfyIgrJUWo', '2026-11-11', 'Wednesday', 'I Can Do All Things Through Jesus Christ Who Strengthens Me!'),
      ],
    ],
    ['ll354-i-am-somebody', [rec('7aCAdw5W-Nc', '2026-11-04', 'Wednesday', 'I Am Somebody!')]],
    ['ll355-if-yahweh-said-i-can-do-it-i-can-do-it', [rec('RRrpX8kBDA8', '2026-10-28', 'Wednesday', 'If God Said I Can Do It - I Can Do It!')]],
    [
      'll356-he-shall-and-i-will',
      [
        rec('dSC9TiitUxo', '2026-10-07', 'Wednesday', 'He Shall, I Will, I Will, He Shall!'),
        rec('kDj0Nq8VKwQ', '2026-10-21', 'Wednesday', 'He Shall And I Will, I Will And He Shall!'),
      ],
    ],
    ['ll357-help-him-help-you', [rec('iOq_o6FrqCU', '2026-09-23', 'Wednesday', 'Help Him / Help You!')]],
    ['ll358-breathe-on-me', [rec('1ItbeV5Ey08', '2026-09-13', 'Sunday', 'Breathe On Me'), rec('5JuI-6uS3VU', '2026-09-16', 'Wednesday', 'Breathe On Me!')]],
    ['ll359-ill-go', [rec('JuUW9vkaxic', '2026-09-06', 'Sunday', "I'll Go"), rec('5PILyI4pFIE', '2026-09-09', 'Wednesday', "I'll Go!")]],
    [
      'll360-theres-always-another-way',
      [rec('8h0hpl6D67E', '2026-08-23', 'Sunday', "There's Always Another Way"), rec('0lZ_vkDAWw0', '2026-08-26', 'Wednesday', "There's Always Another Way")],
    ],
    [
      'll361-i-want-to-love-like-him',
      [rec('v0Dg79IiuUc', '2026-02-08', 'Sunday', 'I Want To Love Like Him'), rec('gu6Oa67VpmI', '2026-02-11', 'Wednesday', 'I Want To Love Like Him!')],
    ],
  ].map(([id, recordings]) => ({ id, file: `living-lessons/${id}.js`, recordings })),
];

/** Every lesson id above, for the figure registry and the gates. */
export const BISHOP_GWIN_LESSON_IDS = BISHOP_GWIN_LESSONS.map((l) => l.id);

// HIS LESSONS, ALL OF THEM (DR-2032). The fifteen above quote him and are held to
// his transcripts. The towers also write lessons from his messages; those are
// known by their source, listed at birth by the builder: his Wednesday studies in
// bible-study-session.js (DR-1433), every message of his in
// bishop-gwin-message-lessons.js. All of them carry his portrait, his cover and
// his name; only the fifteen are held to the quote gate.
export const BISHOP_GWIN_ALL_LESSON_IDS = Object.freeze([
  ...new Set([...BISHOP_GWIN_LESSON_IDS, ...TAUGHT_BY_BG_IDS, ...BISHOP_GWIN_MESSAGE_LESSONS.map((l) => l.id)]),
]);
const HIS = new Set(BISHOP_GWIN_ALL_LESSON_IDS);
export function isBishopGwinLesson(id) {
  return HIS.has(String(id || ''));
}

/** His cover: the church's own portrait on its own backdrop, the picture DR-1713 made, byte for byte. */
export const BISHOP_GWIN_COVER = Object.freeze({
  src: 'learn-thumbs/bishop-gwin/w1280.webp',
  srcSet: Object.freeze({ webp: 'learn-thumbs/bishop-gwin/w1280.webp 1280w, learn-thumbs/bishop-gwin/w640.webp 640w' }),
});
export const BISHOP_GWIN_COVER_ALT = 'Bishop Lloyd E. Gwin, smiling, arms crossed, in a dark pinstripe suit and red tie, against a gray backdrop.';

/** A lesson of his says so in its title; one that already names him is left as it is. */
export function bishopGwinTitle(title) {
  const t = String(title || '').trim();
  return /\bBishop\b[^.]{0,20}\bGwin\b/.test(t) ? t : `Bishop Gwin: ${t}`;
}

/** Letters and digits only, lowercased: how a printed line is matched against the house's transcript. */
export function wordsOf(s) {
  return String(s || '')
    .toLowerCase()
    .replace(/[’‘']/g, '')
    .replace(/[^a-z0-9]+/g, ' ')
    .trim();
}

/** True when the printed line's words stand, in order and unbroken, in the transcript. */
export function heSaidIt(line, transcript) {
  const w = wordsOf(line);
  return w.length > 0 && ` ${wordsOf(transcript)} `.includes(` ${w} `);
}

/** Escape a line for use as a RegExp. */
const esc = (s) => String(s).replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** The voiceAllow list for the shared gate: his quoted lines are his voice, not ours. */
export function voiceAllowFor(lines = []) {
  // The church's own name is a proper name, not our voice naming the Godhead.
  return [/The Church Of The Living God/g, ...lines.map((l) => new RegExp(`‘${esc(l)}’`, 'g'))];
}

/** Every string a reader reads in a lesson (the fields a quoted line may live in). */
export function readerText(L) {
  const out = [];
  const walk = (n) => {
    if (typeof n === 'string') out.push(n);
    else if (Array.isArray(n)) n.forEach(walk);
    else if (n && typeof n === 'object') Object.entries(n).forEach(([k, v]) => k !== 'sources' && walk(v));
  };
  walk(L);
  return out.join('\n');
}

/** What is wrong with one lesson's quoting of him, as sentences; [] when sound. */
export function quoteProblems(L, lines, transcripts, { minLines = 8, minInAdult = 6 } = {}) {
  const out = [];
  const text = readerText(L);
  if (!Array.isArray(lines) || lines.length < minLines) out.push(`quotes ${lines ? lines.length : 0} of his lines; at least ${minLines}`);
  let inAdult = 0;
  for (const line of lines || []) {
    if (!text.includes(`‘${line}’`)) out.push(`not printed inside ‘ ’: ${line.slice(0, 60)}`);
    if (String(L.lesson || '').includes(`‘${line}’`)) inAdult += 1;
    if (!transcripts.some((t) => heSaidIt(line, t))) out.push(`not in his recorded words: ${line.slice(0, 60)}`);
  }
  if (inAdult < minInAdult) out.push(`the adult lesson quotes ${inAdult} of his lines; at least ${minInAdult}`);
  return out;
}
