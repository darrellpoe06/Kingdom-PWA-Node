// What the ROOM sees of a lesson: one heading, one sentence, one scripture (DR-2541).
//
// Darrell 2026-12-30, at slide 2 of a Living Lesson, which read "Fifty minutes. 5 min: say plainly what was and was not examined":
// "What are we actually showing the people?" It was the leader's time plan. Every word here is the lesson's own; what is not short
// enough for a wall stays in the speaker's notes, whole.
const QUOTE = /["\u201c][^"\u201d]+["\u201d]\s*\(([^()]*\d+:\d+[^()]*)\)/g;
const SHORT = 130;
/** A sentence that leans on the one before it says nothing on a wall by itself. */
const LEANS =
  /^(he|she|it|they|this|that|these|those|his|her|their|its|him|them|and|but|or|so|then|here|there|yet|for|nor|now|still|also|again|both|neither|one|paul|david|moses|the same|read|watch|look|say|ask|let|notice|note|turn|remember|consider|first|second|third|next|finally|as|in|by|when|what|which|because|if)\b/i;

const ORDINAL =
  /^(?:first|second|third|fourth|fifth|sixth|seventh|eighth|ninth|tenth|eleventh|twelfth|one|two|three|four|five|six|seven|eight|nine|ten|\d+)\s*[.,:)\u2014-]\s*/i;
// Small words stay small, and the enemy's names are never raised (the house rule). Every other word is, so a "He" that is the Lord
// keeps His capital.
const SMALL = /^(a|an|and|as|at|but|by|for|from|in|into|nor|of|on|or|the|to|with)$/;
const ENEMY = /^(satan|lucifer|devil|dragon|adversary|accuser|deceiver|baal)$/;
const WHOLE = /^(kjv|web|ai|bc|ad|dna|usa|us)$/;

/** "SECOND, FEAR CAME IN." is "Fear Came In" on the wall. A heading its author wrote in small letters is left as it is. */
export function roomHeading(heading) {
  let s = String(heading || '')
    .replace(/\*\*.*$/s, '')
    .trim()
    .replace(/^[-\u2014\s]+/, '')
    .replace(ORDINAL, '');
  if (s.length > 64) {
    const short = s.split(/\s+\u2014\s+|:\s+|\s*\(/)[0];
    if (short.length >= 8) s = short;
    if (s.length > 64) s = s.split(/,\s+(?=(?:and|because|so|but|which|who|with)\b)/i)[0];
  }
  s = s.replace(/[.:,;\s\u2014-]+$/, '');
  if (!s) return '';
  if (s === s.toUpperCase())
    s = s.toLowerCase().replace(/[a-z][a-z'\u2019]*/g, (w, at, all) => {
      const last = at + w.length === all.length;
      return WHOLE.test(w) ? w.toUpperCase() : ENEMY.test(w) || (SMALL.test(w) && !last) ? w : w[0].toUpperCase() + w.slice(1);
    });
  return /^(satan|lucifer|baal)\b/.test(s) ? s : s[0].toUpperCase() + s.slice(1);
}

/** The scriptures a passage of teaching quotes, in order, each once. */
export function quotedRefs(body) {
  const out = [];
  for (const m of String(body || '').matchAll(QUOTE)) {
    const ref = m[1]
      .split(';')[0]
      .replace(/\s*,?\s*(KJV|WEB|ESV|NIV)\s*$/, '')
      .trim();
    if (!out.includes(ref)) out.push(ref);
  }
  return out;
}

/** Talk about the lesson, or whoever made the clip behind it, is for the notes. */
const ABOUT = /\b(speaker|summary|lesson|video|clip|transcript|recording|screenshot|darrell)\b/i;

/** The first of its sentences that stands by itself and can be read from the back of a hall, or ''. */
export function roomSentence(body) {
  // What leads into a quotation goes with it: "And the first words of a fallen man are these."
  const plain = String(body || '').replace(QUOTE, '\u00a7');
  const found = plain.match(/[^.!?\u00a7]+[.!?]+["\u201d]?|\u00a7/g) || [];
  for (let i = 0; i < found.length; i += 1) {
    const s = found[i].trim();
    if (s === '\u00a7' || found[i + 1] === '\u00a7') continue;
    const words = s.split(/\s+/).length;
    if (
      words < 5 ||
      s.length > SHORT ||
      LEANS.test(s) ||
      /["\u201c\u201d()]|\d+:\d+/.test(s) ||
      !/^[A-Z]/.test(s) ||
      ABOUT.test(s) ||
      /\b([a-z]|Dr|Mr|Mrs|St|vs|etc)\.$/.test(s) ||
      s === s.toUpperCase()
    )
      continue;
    return s;
  }
  return '';
}

/** Minutes written into an untimed plan: "5 min: ... 8 min: ..." is 13. 0 when none are written. */
export const planMinutes = (plan) => [...String(plan || '').matchAll(/(\d+)\s*min(?:ute)?s?\b/g)].reduce((t, m) => t + Number(m[1]), 0);

/** One slide for each of the lesson's own headings. `sections` come from lessonSections. */
export function sectionSlides(sections = []) {
  return sections
    .filter((s) => s.heading)
    .map((s) => ({ title: roomHeading(s.heading), lead: roomSentence(s.body), ref: quotedRefs(s.body)[0] || '', refs: quotedRefs(s.body), notes: s.body }))
    .filter((s) => s.title);
}
