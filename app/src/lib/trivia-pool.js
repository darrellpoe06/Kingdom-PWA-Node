// The questions trivia can ask, taken whole from the lessons the house already has (DR-2598). Pure; run when the app is built.
const VERSE = /"[^"]{12,}"\s*\(((?:[1-3] )?[A-Z][A-Za-z]*(?: [A-Za-z]+)* \d+:\d+(?:-\d+)?)\)/;
// Trivia is played by the whole house, children beside grown-ups. A question about these stays in its own lesson.
const NOT_AT_THE_TABLE =
  /\b(?:sex\w*|fornicat\w*|adulter\w*|harlot\w*|whore\w*|rap(?:e|ed|ist)|lesbian\w*|homosexual\w*|sodom\w*|circumcis\w*|naked\w*|concubine\w*|abort\w*|suicid\w*|incest\w*|lasciv\w*|lust\w*|porn\w*|drugs?|abus\w*)\b/i;

const NAMES_A_VERSE = /\d+:\d+/;

/** Short enough to play, answered by a verse it shows, and not given away by the longest choice. */
export function playable(q) {
  if (!q || typeof q.q !== 'string' || !Array.isArray(q.options) || q.options.length < 3 || q.options[q.answer] == null) return false;
  const all = [q.q, ...q.options, q.explain || ''].join(' ');
  if (NOT_AT_THE_TABLE.test(all) || /\b(?:this|the) lesson\b|\bL\d{1,3}\b/i.test(q.q)) return false;
  if (q.q.length > 150 || q.options.some((o) => String(o).length > 90) || !VERSE.test(q.explain || '') || q.explain.length > 520) return false;
  const others = q.options.filter((_, i) => i !== q.answer).map((o) => String(o).length);
  return String(q.options[q.answer]).length <= 2 * Math.max(...others) + 6;
}

/** lessons -> [{ id, title, questions }], only those with a whole set to play. */
export function triviaPool(lessons, size = 3) {
  return lessons
    .map((l) => ({
      id: l.id,
      title: l.title,
      questions: ((l.quiz && l.quiz.questions) || [])
        .filter(playable)
        .sort((a, b) => NAMES_A_VERSE.test(b.q) - NAMES_A_VERSE.test(a.q)) // the ones that say where to look come first
        .slice(0, size)
        .map((q) => ({ q: q.q, options: q.options.map(String), answer: q.answer, explain: q.explain, ref: q.explain.match(VERSE)[1] })),
    }))
    .filter((l) => l.questions.length === size);
}
