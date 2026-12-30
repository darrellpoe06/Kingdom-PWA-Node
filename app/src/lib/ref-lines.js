// One line for a chapter: "Matthew 7:24-26", not Matthew 7:24, Matthew 7:25, Matthew 7:26 (DR-2550).
// Darrell 2026-12-30, on the list at the right of the wall: "The list of scriptures are already too long. Why wouldn't we have just
// Matthew, this verse through this verse, so we can take up one line instead of taking up all that space."
const REF = /^(.+?)\s+(\d+):([\d\s,\u2013\u2014-]+)$/;

/** Each reference as { key, spans }, or null when it is not a verse (a whole chapter, "Jude"). */
function read(ref) {
  const m = REF.exec(String(ref).trim());
  if (!m) return null;
  const spans = [];
  for (const part of m[3].split(',')) {
    const [a, b] = part.split(/[\u2013\u2014-]/).map((x) => parseInt(x, 10));
    if (!a) return null;
    spans.push([a, Math.max(a, b || a)]);
  }
  return { key: `${m[1]} ${m[2]}`, spans };
}
function joined(spans) {
  const out = [];
  for (const [a, b] of [...spans].sort((x, y) => x[0] - y[0])) {
    const last = out[out.length - 1];
    if (last && a <= last[1] + 1) last[1] = Math.max(last[1], b);
    else out.push([a, b]);
  }
  return out.map(([a, b]) => (b > a ? `${a}-${b}` : `${a}`)).join(', ');
}

/** Every chapter once, where it was first said, with its verses together. [{ text, refs }], refs being what went into the line. */
export function refLines(refs = []) {
  const lines = new Map();
  for (const ref of refs) {
    const r = read(ref);
    const key = r ? r.key : String(ref).trim();
    if (!key) continue;
    const line = lines.get(key) || { key, spans: [], refs: [] };
    if (r) line.spans.push(...r.spans);
    line.refs.push(ref);
    lines.set(key, line);
  }
  return [...lines.values()].map((l) => ({ text: l.spans.length ? `${l.key}:${joined(l.spans)}` : l.key, refs: l.refs }));
}

/** The same lines as passages that can be put up: verses apart in one chapter are two. */
export const refPassages = (refs = []) =>
  refLines(refs)
    .map(({ text }) => read(text))
    .filter(Boolean)
    .flatMap(({ key, spans }) => {
      const [, book, chapter] = /^(.+)\s(\d+)$/.exec(key);
      return spans.map(([from, to]) => ({ book, chapter: Number(chapter), from, to }));
    });
