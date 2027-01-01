// Today's trivia: one of our lessons a day, the same for everyone in the house (DR-2598). Pure.
const REST = 60; // days before a lesson may come round again

/** The day at the church, whatever clock the phone keeps. */
export const churchDay = (now = new Date()) =>
  new Intl.DateTimeFormat('en-CA', { timeZone: 'America/Chicago', year: 'numeric', month: '2-digit', day: '2-digit' }).format(now);

const dayNumber = (iso) => Math.floor(Date.parse(`${iso}T00:00:00Z`) / 86400000);
const draw = (text) => {
  let h = 2166136261;
  for (let i = 0; i < text.length; i += 1) h = Math.imul(h ^ text.charCodeAt(i), 16777619);
  h = Math.imul(h ^ (h >>> 15), 2246822507);
  return (h ^ (h >>> 13)) >>> 0;
};
// Each lesson draws a number for the day and the highest is asked, so a new lesson joining does not reshuffle the rest.
const FIRST_DAY = dayNumber('2026-12-31');
const freshOn = (pool, day, rested) =>
  pool
    .filter((l) => !rested.includes(l.id))
    .map((l) => [draw(`${day}|${l.id}`), l])
    .sort((a, b) => b[0] - a[0] || (a[1].id < b[1].id ? -1 : 1))
    .map(([, l]) => l);

/** The set for a day. `more` is how many further sets the person asked for that day. */
export function triviaFor(pool, iso, more = 0) {
  if (!Array.isArray(pool) || !pool.length) return null;
  const today = dayNumber(iso);
  const rest = Math.min(REST, Math.floor(pool.length / 4));
  // Told forward from the first day, so what was asked is what really was asked, and nothing comes back inside the rest.
  let asked = [];
  for (let d = Math.min(FIRST_DAY, today); d < today; d += 1) asked = [...asked, freshOn(pool, d, asked)[0].id].slice(rest ? -rest : asked.length + 1);
  const fresh = freshOn(pool, today, asked);
  const l = fresh[more % fresh.length];
  return {
    ...l,
    questions: l.questions.map((q, n) => {
      const options = q.options.map((text, i) => ({ text, right: i === q.answer }));
      return { ...q, key: `${l.id}-t${n + 1}`, options: options.sort((a, b) => draw(`${q.q}|${a.text}`) - draw(`${q.q}|${b.text}`)) };
    }),
  };
}
