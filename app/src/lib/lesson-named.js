// A lesson that names another says that lesson's main point, and opens it from there (DR-2595).
// Darrell 2026-12-31: "we should just touch on it lightly with the main point so it could be clear in that lesson. And then... link to
// the other message so they can get the full dose of that."
// The main point is the named lesson's own first promise to its reader, with its verse, taken by scripts/derive-learn-discover-index.mjs
// into lesson-points.json. Nothing here is written about a lesson that the lesson does not say itself.

const LEAD = /^(?:NAMED,?\s+(?:AND\s+)?NOT\s+RE-?TAUGHT|OTHER LESSONS)[.:]\s*/;
const SKIPPED =
  /[;,.]?\s*(?:and\s+)?(?:they|it|these|those|both|each)?\s*(?:are|is)\s+(?:named and\s+)?not\s+(?:re-?taught|taught\s+again)(?:\s+here)?(?=[.;]|$)/gi;
export const DEEPER = 'GO DEEPER.';

/** "Honor to Whom Honor: the Husband Who..." is said as "Honor to Whom Honor". */
export const shortTitle = (t) =>
  String(t || '')
    .split(/:\s|\s[—–-]\s/)[0]
    .trim();

const LONG = 260;
// How a lesson came in is not what it teaches.
const HOW_IT_CAME = /\b(?:lesson door|forwarded|sent (?:in|through|to))\b/i;
const tidy = (s) =>
  String(s || '')
    .replace(/\\u([0-9a-f]{4})/gi, (_, h) => String.fromCharCode(parseInt(h, 16)))
    .replace(/\s*\((?:DR-\d+)[^()]*\)/g, '')
    .replace(/\s+/g, ' ')
    .trim();
/** Pure. One lesson's main point: the first thing it promises, in one breath; '' when it promises nothing. */
export function mainPointOf(lesson) {
  const said = (Array.isArray(lesson?.benefits) ? lesson.benefits : []).map(tidy).filter(Boolean);
  const teaches = said.filter((b) => !HOW_IT_CAME.test(b));
  const all = teaches.length ? teaches : said;
  if (!all.length) return '';
  const best = all.find((b) => /^You\b/.test(b) && b.length <= LONG) || all.find((b) => b.length <= LONG) || [...all].sort((a, b) => a.length - b.length)[0];
  return /[.!?]["”’)]*$/.test(best) ? best : `${best}.`;
}

/** The keys a lesson is named by: L443 in Living Lessons, W143 for a week of Learning A.I. The Way. */
export function keyOf(id) {
  const m = /^(ll|sov)(\d+)(?:-|$)/.exec(id || '');
  return m ? `${m[1] === 'll' ? 'L' : 'W'}${Number(m[2])}` : '';
}
/** Every lesson a piece of text names, in the order it names them, once each. A week counts only where the text is a week's own. */
export function namedIn(text, { weeks = false } = {}) {
  const out = [];
  for (const m of String(text || '').matchAll(weeks ? /\bL(\d{1,3})\b|\bweek (\d{1,3})\b/gi : /\bL(\d{1,3})\b/g)) {
    const key = m[1] ? `L${Number(m[1])}` : `W${Number(m[2])}`;
    if (!out.includes(key)) out.push(key);
  }
  return out;
}
export const isPassedOver = (p) => LEAD.test(p) || new RegExp(SKIPPED.source, 'i').test(p);
const wordFor = (key) => (key[0] === 'L' ? 'Lesson' : 'Week');
/** Which lesson a paragraph made here is about; '' for the lesson's own words. */
export function pointKeyOf(p) {
  const m = /^(Lesson|Week) (\d+), “/.exec(p || '');
  return m ? `${m[1] === 'Lesson' ? 'L' : 'W'}${m[2]}` : '';
}

/**
 * The reading, with each passed-over lesson touched on: the sentence that named it stays, "not taught again here" goes, and one short
 * paragraph for each gives its title and main point. A lesson that cannot be found is left named, as it was.
 */
export function withNamedPoints(text, lesson, points) {
  if (typeof text !== 'string' || !points) return text;
  const mine = keyOf(lesson?.id);
  const weeks = mine[0] === 'W';
  if (!/\bL\d{1,3}\b/.test(text) && !weeks) return text;
  const said = new Set([mine]);
  return text
    .split(/\n\n+/)
    .flatMap((p) => {
      if (!isPassedOver(p)) return [p];
      const found = namedIn(p, { weeks }).filter((k) => points[k] && !said.has(k));
      if (!found.length) return [p];
      found.forEach((k) => said.add(k));
      const own = p
        .replace(LEAD, `${DEEPER} `)
        .replace(SKIPPED, '')
        .replace(/\s+([.;,])/g, '$1')
        .trim();
      return [
        /[.!?]["”’)]*$/.test(own) ? own : `${own}.`,
        ...found.map((k) => `${wordFor(k)} ${k.slice(1)}, “${shortTitle(points[k].t)}.” ${points[k].p}`.trim()),
      ];
    })
    .join('\n\n');
}
