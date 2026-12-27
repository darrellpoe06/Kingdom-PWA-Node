// spoken-points: the preacher's numbered points, heard in the recording (used only when he sent no outline).
//
// Darrell 2026-12-27: we have what the points are and how he says them, so line the two up. MEASURED on
// the services that have both his written outline and a transcript: he says the number, states the point
// word for word, and then says it again ("number two, my past is not my identity, amen, my past is...").
// So a point is the words AFTER the number, it ends where he answers "amen", stops, or starts it over,
// and starting it over is the proof that it was the point. The number itself is never part of the point.

const ONES = { one: 1, two: 2, three: 3, four: 4, five: 5, six: 6, seven: 7, eight: 8, nine: 9, ten: 10 };
const NTH = { first: 1, second: 2, third: 3, fourth: 4, fifth: 5, sixth: 6, seventh: 7, eighth: 8, ninth: 9, tenth: 10 };
const LAST = 'last';
const MAX_WORDS = 18;
/** How sure a line must be: he said it again, or it holds real words, after a plain "number two". */
const FLOOR = { number: 1.25, nth: 1.9 };
/** What a skipped number costs a run of points. */
const GAP = 0.7;
/** Words he or the church says between the number and the point, or right after it. */
const ANSWER = new Set('amen hallelujah okay ok yes yeah yep sir alright uh um oh hey wow laughter applause cheering snorts music glory praise'.split(' '));
const LEAD = new Set(
  'is was that thats this so and now well say says said the point here watch we had wanted i have want to give you today look at listen'.split(' ')
);
const SMALL = new Set('a an the of to in and is are be was you your our his her he she we i it that this for not do on with my me us'.split(' '));
const NOT_BEFORE = new Set('verse verses chapter chapters psalm psalms lesson page slide channel row phone'.split(' '));
const BOOK =
  /^(genesis|exodus|leviticus|deuteronomy|joshua|judges|ruth|samuel|kings|chronicles|ezra|nehemiah|esther|psalms?|proverbs|ecclesiastes|isaiah|jeremiah|ezekiel|daniel|hosea|joel|amos|jonah|micah|malachi|matthew|mark|luke|john|acts|romans|corinthians|galatians|ephesians|philippians|colossians|thessalonians|timothy|titus|hebrews|james|peter|jude|revelation)$/;

const bare = (w) =>
  w
    .toLowerCase()
    .replace(/[’']/g, '')
    .replace(/[^a-z0-9]/g, '');

function tokens(text) {
  return String(text || '')
    .replace(/>>/g, ' ')
    .replace(/\[[^\]]*\]|\([^)]*(?:music|applause|laughter|snorts|clears)[^)]*\)/gi, ' amen. ')
    .split(/\s+/)
    .map((w) => ({ w, k: bare(w), stop: /[.?!]["”’)]*$/.test(w) }))
    .filter((t) => t.k);
}

const numberAt = (k) => ONES[k] || (/^(10|[1-9])$/.test(k) ? Number(k) : null);

/** Every place a point is announced: { n, at }, `at` being the first word after the announcement. */
function announcements(T) {
  const out = [];
  for (let i = 0; i < T.length - 3; i += 1) {
    const k = T[i].k;
    const before = i ? T[i - 1].k : '';
    if ((k === 'number' || k === 'point') && !NOT_BEFORE.has(before)) {
      const n = numberAt(T[i + 1].k);
      if (n) out.push({ n, at: i + 2, how: 'number' });
    }
    if (NTH[k] || k === LAST || k === 'final' || k === 'next') {
      const noun = T[i + 1].k;
      if (/^(point|thing|one|reason|key|principle)$/.test(noun)) out.push({ n: NTH[k] || k, at: i + 2, how: noun === 'point' ? 'number' : 'nth' });
    }
  }
  return out;
}

/** The words of one announced point, and whether he said it again. */
function readClaim(T, start) {
  let i = start;
  // step over "is", "that", "yes sir", and the number said twice
  for (let guard = 0; guard < 8 && i < T.length; guard += 1) {
    const k = T[i].k;
    if (ANSWER.has(k)) i += 1;
    else if ((k === 'number' || k === 'point') && numberAt(T[i + 1]?.k)) i += 2;
    else if (LEAD.has(k) && !/^(the|we|i|you|watch|look|listen|to|and|give|have|want)$/.test(k)) i += 1;
    else break;
  }
  const words = [];
  let end = i;
  for (let j = i; j < T.length && words.length < MAX_WORDS; j += 1) {
    const { w, k, stop } = T[j];
    if (words.length >= 2 && BOOK.test(k) && /^\d+$/.test(T[j + 1]?.k || '')) break;
    if (words.length >= 2 && (k === 'number' || k === 'verse') && (numberAt(T[j + 1]?.k) || /^\d/.test(T[j + 1]?.k || ''))) break;
    // he starts it over: the same two opening words again
    if (words.length >= 3 && k === words[0].k && T[j + 1]?.k === words[1].k) break;
    // or he goes on to explain it
    if (words.length >= 4 && /^(because|cause|meaning)$/.test(k)) break;
    if (ANSWER.has(k)) {
      if (words.length) break;
      continue;
    }
    // a stutter ("reliance and and rest")
    if (words.length && words[words.length - 1].k === k) continue;
    words.push({ w, k });
    end = j + 1;
    if (stop) break;
  }
  const key = [...new Set(words.map((x) => x.k).filter((k) => !SMALL.has(k)))];
  const next = new Set(T.slice(end, end + 26).map((t) => t.k));
  const again = key.length ? key.filter((k) => next.has(k)).length / key.length : 0;
  return { words, key, again, at: start };
}

// "we have to understand that", "my last point is", "we're going to": his road into the point, not the point.
const ROAD =
  /^(?:(?:my|the|this|last|first|second|third|next|final|point|thing|one|is|was|that|so|and|now|well|we|had|have|to|got|gotta|i|want|you|wanted|give|need|needs|needed|understand|know|see|look|at|were|going|gonna|let|me|say|said|says|he|just|here|deal|with|a|its|it) )+/;
function trimLead(c0) {
  let c = c0;
  // "second thing we wanted, when you know better": the point begins after his comma
  const comma = c.words.findIndex((x, i) => i < 4 && /,$/.test(x.w));
  if (
    comma >= 0 &&
    comma < c.words.length - 2 &&
    c.words.slice(0, comma + 1).every((x) => LEAD.has(x.k) || /^(we|i|you|god|have|had|to|my|last|final|think|got)$/.test(x.k)) &&
    /^(we|i|my|it|now|so|well)$/.test(c.words[0].k)
  )
    c = { ...c, words: c.words.slice(comma + 1) };
  const keys = c.words.map((x) => x.k);
  const at = keys.findIndex(
    (k, i) =>
      i > 0 &&
      i < 9 &&
      (k === 'that' || k === 'is' || k === 'was') &&
      ROAD.test(`${keys.slice(0, i + 1).join(' ')} `) &&
      ROAD.exec(`${keys.slice(0, i + 1).join(' ')} `)[0].split(' ').length > i + 1
  );
  if (at > 0 && at < keys.length - 1 && /^(we|i|you|my|the|its|it|this|so)$/.test(keys[0])) return { ...c, words: c.words.slice(at + 1) };
  return c;
}

/** Things he says between points that are never one: the page, the clock, the next verse. */
const NOT_A_POINT =
  /^(?:all right|look at|listen|cuz|cause|because|i think|im |i |our last|my last|the last|last|this last|we going|were going to (?:wrap|look|go|close|read|shut|skip)|we got|weve got|let me|lets|turn to|go to|he says in|the bible says|somebody say|say |anybody|if i |theres some|something |certainly|did |do you|arent|they |he |she |it |its |verse|to be |to do )/;
const isPoint = (words, key) => {
  const t = words.map((x) => x.k).join(' ');
  return (
    !NOT_A_POINT.test(`${t} `) && !(BOOK.test(words[0].k) && /^\d/.test(words[1]?.k || '')) && !/\?["”]?$/.test(words[words.length - 1].w) && key.length > 0
  );
};

const same = (a, b) => {
  const A = new Set(a.key);
  const hit = b.key.filter((k) => A.has(k)).length;
  return hit / Math.max(1, Math.min(a.key.length, b.key.length));
};

const say = (words) => {
  const s = words
    .map((x) => x.w)
    .join(' ')
    .replace(/[\s.,;:!?"”“-]+$/, '')
    .replace(/^["“]+/, '');
  return s.charAt(0).toUpperCase() + s.slice(1);
};

/**
 * He numbers most points and simply states the rest: "The blessing is tested. 2 Kings 4:18". Where a
 * number is missing between two we have, a short sentence said there and followed at once by its verse,
 * or by itself again, is that point. Nothing is looked for outside a real gap.
 */
function fillGaps(T, run) {
  const out = [];
  for (let r = 0; r < run.length; r += 1) {
    const from = r ? run[r - 1].at + 12 : 0;
    const missing = run[r].n - (r ? run[r - 1].n : 0) - 1;
    if (missing > 0) {
      const picks = [];
      for (let i = Math.max(1, from); i < run[r].at - 4; i += 1) {
        if (!T[i - 1].stop) continue;
        let j = i;
        while (j < run[r].at && !T[j].stop && j - i < 11) j += 1;
        if (!T[j].stop || j - i < 1) continue;
        const words = T.slice(i, j + 1);
        const key = [...new Set(words.map((x) => x.k).filter((k) => !SMALL.has(k) && !ANSWER.has(k)))];
        if (!isPoint(words, key) || /^(and|but|what|why|how|yes|thats|so|now|then|for|who|when)$/.test(words[0].k)) continue;
        let v = j + 1;
        while (v < j + 5 && T[v] && ANSWER.has(T[v].k)) v += 1;
        const verse =
          [0, 1].some((o) => BOOK.test(T[v + o]?.k || '') && /^\d+$/.test(T[v + o + 1]?.k || '')) ||
          (T[v]?.k === 'the' && T[v + 1]?.k === 'bible' && /^says?$/.test(T[v + 2]?.k || ''));
        const next = T.slice(j + 1, j + 1 + words.length + 5).map((t) => t.k);
        const again = key.filter((k) => next.includes(k)).length / key.length;
        const score = (verse ? 1.3 : 0) + again + Math.min(3, key.length) * 0.1;
        if (score >= 1.5) picks.push({ text: say(words), at: i, key, score, sure: Math.round(again * 100) / 100 });
      }
      const known = [...run.map((x) => x.key)];
      const take = [];
      for (const p of picks.sort((a, b) => b.score - a.score)) {
        if (take.length >= missing) break;
        if (known.some((k) => same({ key: k }, p) >= 0.6)) continue;
        known.push(p.key);
        take.push(p);
      }
      // only when every missing number is found; otherwise which number it is would be a guess
      if (take.length === missing) take.sort((a, b) => a.at - b.at).forEach((p, i) => out.push({ ...p, n: (r ? run[r - 1].n : 0) + i + 1 }));
    }
    out.push(run[r]);
  }
  return out;
}

/**
 * His points in the order he preached them: [{ n, text, at, sure }]. `sure` is how much of the point he
 * said again right after (0 to 1). A number he never gave a point for is left out, never filled in.
 */
export function spokenPoints(transcript, { limit = 12 } = {}) {
  const T = tokens(transcript);
  const found = announcements(T)
    .map((a) => ({ ...a, ...readClaim(T, a.at) }))
    .map(trimLead)
    .map((c) => (/^(he|she|they)$/.test(c.words[0]?.k) && /^(says?|said)$/.test(c.words[1]?.k) ? { ...c, words: c.words.slice(2) } : c))
    .filter((c) => c.words.length && isPoint(c.words, c.key) && (c.words.length >= 2 || (c.how === 'number' && c.again === 1 && c.words[0].k.length > 2)))
    .map((c) => ({ ...c, score: c.again * 2 + (c.how === 'number' ? 1 : 0) + Math.min(3, c.key.length) * 0.15 - (c.words.length >= MAX_WORDS ? 0.8 : 0) }))
    .filter((c) => c.score >= (c.how === 'number' ? FLOOR.number : FLOOR.nth));
  // a point he comes back to later in the recap is the same point, and proof of it
  for (const c of found) if (typeof c.n === 'number') c.score += 0.5 * Math.min(2, found.filter((o) => o !== c && o.n === c.n && same(o, c) >= 0.6).length);
  // the best run of rising numbers, in the order spoken
  const best = found.map((c) => ({ total: 0, prev: -1, n: typeof c.n === 'number' ? c.n : null }));
  let top = -1;
  for (let i = 0; i < found.length; i += 1) {
    const c = found[i];
    if (typeof c.n === 'number') {
      best[i].total = c.score - (c.n - 1) * GAP;
      best[i].n = c.n;
    } else best[i].total = -Infinity;
    for (let j = 0; j < i; j += 1) {
      const p = best[j];
      if (p.total === -Infinity || same(found[j], c) >= 0.75) continue;
      const n = typeof c.n === 'number' ? c.n : p.n + 1;
      if (n <= p.n) continue;
      const total = p.total + c.score - (n - p.n - 1) * GAP;
      if (total > best[i].total) best[i] = { total, prev: j, n };
    }
    if (best[i].total > (top < 0 ? 0 : best[top].total)) top = i;
  }
  const run = [];
  for (let i = top; i >= 0; i = best[i].prev)
    run.unshift({ n: best[i].n, text: say(found[i].words), at: found[i].at, key: found[i].key, sure: Math.round(found[i].again * 100) / 100 });
  // One stray number is not an outline. Say nothing rather than show a line that may not be his point.
  if (run.length < 3 && run.filter((r) => r.sure >= 0.5).length < 2) return [];
  return fillGaps(T, run)
    .slice(0, limit)
    .map(({ n, text, at, sure }) => ({ n, text, at, sure }));
}
