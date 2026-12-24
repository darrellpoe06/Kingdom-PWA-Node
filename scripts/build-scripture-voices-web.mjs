#!/usr/bin/env node
// =============================================================================
// build-scripture-voices-web — the same voices, on the World English Bible
// =============================================================================
// Darrell 2026-12-23, over Matthew 24 in the WEB, where the red-letter view said
// to switch to the KJV: "We need the parameters we have for KJV... the red
// letter etc..."
//
// Writes one lazy asset per book, app/public/bible/voicesweb/<File>.json, in the
// shape of the KJV's (build-scripture-voices.mjs). NOTHING is attributed anew:
//
//   jesus    the publisher's own red letters: <wj> in the public-domain WEB
//            (eBible.org, USFX), carried word by word onto OUR shipped WEB.
//   the rest the speaker already settled on the KJV verse (the hand-verified
//            quotes, and DR-1103's set). The KJV's words are matched to the WEB's
//            in the same verse, and the span is set to the WEB's own quotation
//            marks. A verse that cannot be matched stays plain, and is counted.
//
// The matching is measured where the answer is known: run on the words of Jesus,
// it is scored against <wj> (see --measure).
//
// Run:  node scripts/build-scripture-voices-web.mjs [path/to/eng-web.usfx.xml] [--measure]
// =============================================================================
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { join, dirname } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { tokens, align, jesusRuns } from './build-scripture-voices.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const BIBLE = join(ROOT, 'app/public/bible');
const INDEX = JSON.parse(readFileSync(join(ROOT, 'app/src/lib/bible-kjv-index.json'), 'utf8'));
// The hand-verified quotes, read from their own file: it is written for the app's
// bundler and does not load in Node.
const VOICE_QUOTES = [
  ...readFileSync(join(ROOT, 'app/src/lib/scripture-voices.js'), 'utf8').matchAll(/\{ ref: '([^']+)', voice: '([a-z]+)', quote: '([^']*)' \}/g),
].map(([, ref, voice, quote]) => ({ ref, voice, quote }));
export const SOURCE_URL = 'https://raw.githubusercontent.com/seven1m/open-bibles/master/eng-web.usfx.xml';
// The eBible.org World English Bible (public domain) as published by open-bibles, read 2026-12-23.
export const SOURCE_SHA256 = '5ffa2626f170a109a4a96afc90775c06f0821cb4ba81ed34e63663e085708d68';
const USFX_IDS =
  'GEN EXO LEV NUM DEU JOS JDG RUT 1SA 2SA 1KI 2KI 1CH 2CH EZR NEH EST JOB PSA PRO ECC SNG ISA JER LAM EZK DAN HOS JOL AMO OBA JON MIC NAM HAB ZEP HAG ZEC MAL MAT MRK LUK JHN ACT ROM 1CO 2CO GAL EPH PHP COL 1TH 2TH 1TI 2TI TIT PHM HEB JAS 1PE 2PE 1JN 2JN 3JN JUD REV'.split(
    ' '
  );

/** "MAT 24:4" -> [{ word, jesus }], from the <wj> marks. */
export function parseUsfxRedLetter(xml) {
  const out = new Map();
  const body = xml.replace(/<f\b[^>]*>[\s\S]*?<\/f>/g, '').replace(/<x\b[^>]*>[\s\S]*?<\/x>/g, '');
  let book = '';
  let chapter = '';
  let words = null;
  let red = false;
  for (const [t] of body.matchAll(/<[^>]+>|[^<]+/g)) {
    if (t[0] !== '<') {
      if (words) for (const w of t.split(/\s+/)) if (w) words.push({ word: w, jesus: red });
      continue;
    }
    const id = /\bid="([^"]+)"/.exec(t)?.[1];
    if (/^<book\b/.test(t)) book = id;
    else if (/^<c\b/.test(t)) chapter = id;
    else if (/^<v\b/.test(t)) out.set(`${book} ${chapter}:${id}`, (words = []));
    else if (/^<ve\b/.test(t)) words = null;
    else if (/^<wj\b/.test(t)) red = true;
    else if (/^<\/wj/.test(t)) red = false;
  }
  return out;
}

// ---------------------------------------------------------------------------
// The WEB's own quotation marks, followed through a chapter.
// ---------------------------------------------------------------------------
/** For each verse, the stretches inside outer double quotes: [[start, end, closed]]. */
export function quotedStretches(verses) {
  let open = false;
  return verses.map((text) => {
    const out = [];
    let from = open ? 0 : -1;
    for (let i = 0; i < text.length; i += 1) {
      if (text[i] === '“') {
        // A second opening mark is a new paragraph of the same speech.
        if (from < 0) from = i;
        open = true;
      } else if (text[i] === '”') {
        if (from >= 0) out.push([from, i + 1]);
        from = -1;
        open = false;
      }
    }
    if (from >= 0) out.push([from, text.length]);
    return out;
  });
}

const OLD_WORDS = {
  thee: 'you', thou: 'you', ye: 'you', thy: 'your', thine: 'your', unto: 'to', shalt: 'shall', wilt: 'will', hath: 'has', hast: 'have', doth: 'does', dost: 'do', art: 'are', saith: 'says', spake: 'spoke', brethren: 'brothers', lord: 'yahweh', begat: 'became', verily: 'certainly', behold: 'behold', heareth: 'hears', cometh: 'comes', goeth: 'goes', upon: 'on', mine: 'my', nay: 'no', yea: 'yes', wherefore: 'therefore', lest: 'lest', dwell: 'live', children: 'children', hearken: 'listen', saviour: 'savior', shew: 'show',
}; // prettier-ignore
const plain = (w) => {
  const x = w.toLowerCase().replace(/[^a-z]/g, '');
  const y = OLD_WORDS[x] || x;
  return y.length > 5 ? y.slice(0, 5) : y;
};
const FRAME =
  /[,;.]?\s*[“”"]?\s*\b(?:says|declares) (?:the Lord )?(?:Yahweh|the Lord|the Holy Spirit|the Spirit|God|your God|the King)(?: of Armies|, your (?:God|Redeemer)[^,.;”]*|, the God of [A-Z][a-z]+)?[,.;:]?/g;

// "The Lord Yahweh says to these bones: “Behold, ..." inside a speech already open:
// the prophet's introduction, which the KJV's own mark leaves plain too.
const INTRODUCED = /^[^“]{0,200}\b(?:says?|said|saying|speaks)\b[^“]{0,60}[:,]\s*[“‘]/;

/** Trim a stretch of quotes' marks, spaces and commas; null when nothing is left. */
function trimmed(text, s, e) {
  while (s < e && /[\s,;:“”]/.test(text[s])) s += 1;
  while (e > s && /[\s,;:“”]/.test(text[e - 1])) e -= 1;
  return e - s < 2 ? null : [s, e];
}

/** The stretch without "says Yahweh": the prophet's frame is not His speech. */
function withoutFrame(text, s, e) {
  const out = [];
  let from = s;
  for (const m of text.matchAll(FRAME)) {
    if (m.index < s || m.index >= e) continue;
    const t = trimmed(text, from, m.index);
    // The sentence's own mark stays with the sentence.
    if (t) out.push([t[0], /[.?!]/.test(text[t[1]] || '') ? t[1] + 1 : t[1]]);
    from = Math.min(e, m.index + m[0].length);
  }
  const t = trimmed(text, from, e);
  if (t) out.push(t);
  return out;
}

/**
 * The KJV's spans on one verse, carried onto the WEB's.
 * @returns {Array<[string, number, number]>|null} [voice, start, end], or null when it cannot be told
 */
export function carry(kjv, spans, web, stretches) {
  if (!web) return null;
  const k = tokens(kjv);
  const w = tokens(web);
  const voiceAt = (t) => spans.find(([, s, e]) => t.start >= s && t.start < e)?.[0] || '';
  const mask = k.map(voiceAt);
  const voices = [...new Set(spans.map((s) => s[0]))];
  const pairs = align(
    k.map((t) => plain(t.word)),
    w.map((t) => plain(t.word))
  );
  const known = new Map(pairs.map(([i, j]) => [j, mask[i]]));
  const covered = mask.filter(Boolean).length / Math.max(1, mask.length);
  // The words of the WEB that fall in [s, e), by the voice of the KJV word each one matched.
  const vote = (s, e) => {
    const n = {};
    let all = 0;
    w.forEach((t, j) => {
      if (t.start < s || t.start >= e || !known.has(j)) return;
      all += 1;
      n[known.get(j)] = (n[known.get(j)] || 0) + 1;
    });
    const [best, count] = Object.entries(n).sort((a, b) => b[1] - a[1])[0] || ['', 0];
    return { best, share: all ? count / all : 0, all };
  };
  const out = [];
  if (stretches.length) {
    for (const [s, e] of stretches) {
      const v = vote(s, e);
      // A verse that is one voice from end to end needs no vote to say whose it is.
      const voice = v.all && v.share >= 0.6 ? v.best : covered > 0.85 && voices.length === 1 ? voices[0] : '';
      const said = s === 0 && mask[0] === '' ? INTRODUCED.exec(web.slice(0, e)) : null;
      if (voice) for (const [a, b] of withoutFrame(web, said ? said[0].length : s, e)) out.push([voice, a, b]);
    }
    if (out.length) return out;
  }
  // No quotation marks on the speech here (poetry, a long oracle).
  if (covered > 0.85 && voices.length === 1) return withoutFrame(web, 0, web.length).map(([a, b]) => [voices[0], a, b]);
  if (stretches.length) return null;
  // Part of the verse: from the first matched word of His, opened back to the
  // clause it stands in, to the last.
  for (const voice of voices) {
    const js = [...known]
      .filter(([, v]) => v === voice)
      .map(([j]) => j)
      .sort((a, b) => a - b);
    if (js.length < 3) return null;
    let a = js[0];
    while (a > 0 && !known.has(a - 1) && !/[,;:.?!]$/.test(w[a - 1].word)) a -= 1;
    let b = js[js.length - 1];
    while (b < w.length - 1 && !known.has(b + 1) && !/[;:.?!]$/.test(w[b].word)) b += 1;
    if (vote(w[a].start, w[b].end).best !== voice) return null;
    for (const [s, e] of withoutFrame(web, w[a].start, w[b].end)) out.push([voice, s, e]);
  }
  return out.length ? out : null;
}

/** The KJV verse's settled voices as [voice, start, end]: by hand first, then DR-1103's. */
function kjvSpans(ref, text, book, c, v) {
  const byHand = VOICE_QUOTES.filter((q) => q.ref === ref).map((q) => [q.voice, q.quote]);
  const list = byHand.length ? byHand : book.chapters?.[c]?.[v] || [];
  let from = 0;
  const out = [];
  for (const [voice, quote] of list) {
    let at = text.indexOf(quote, from);
    if (at < 0) at = text.indexOf(quote);
    if (at < 0) continue;
    out.push([voice, at, at + quote.length]);
    from = at + quote.length;
  }
  return out;
}

/** Keep only quotes the reader's own search will find again at the same place. */
function asQuotes(text, spans) {
  const out = [];
  let from = 0;
  for (const [voice, s, e] of spans.sort((a, b) => a[1] - b[1])) {
    const quote = text.slice(s, e);
    if (s < from || text.indexOf(quote, from) !== s) continue;
    out.push([voice, quote]);
    from = e;
  }
  return out;
}

const read = (dir, file) => JSON.parse(readFileSync(join(BIBLE, dir, `${file}.json`), 'utf8'));

/** Every book's asset, and what was counted on the way. */
export function buildAll(xml) {
  const red = parseUsfxRedLetter(xml);
  const books = [];
  const n = { kjvVerses: 0, carried: 0, plain: [], jesus: 0, right: 0, colored: 0, truth: 0 };
  INDEX.forEach(({ name, file }, b) => {
    const kjv = read('kjv', file).chapters;
    const web = read('web', file).chapters;
    const voices = read('voices', file);
    const chapters = {};
    web.forEach((verses, ci) => {
      const quoted = quotedStretches(verses);
      verses.forEach((text, vi) => {
        const [c, v] = [ci + 1, vi + 1];
        const ref = `${name} ${c}:${v}`;
        const old = kjv[ci]?.[vi] || '';
        const settled = kjvSpans(ref, old, voices, c, v);
        // Where the KJV set already settled a verse on the Father ("he that sat upon
        // the throne", Revelation 21:5), the WEB says the same, both of them red.
        const father = settled.length > 0 && settled.every(([k]) => k === 'father' || k === 'spirit');
        // The publisher's release and ours can order a verse's last words differently
        // ("so will be the coming of the Son of Man" / "...of the Son of Man be"). A verse
        // the publisher marks His from end to end is His from end to end here too.
        const marked = red.get(`${USFX_IDS[b]} ${c}:${v}`) || [];
        const allHis = marked.length > 0 && marked.every((x) => x.jesus);
        const wj = (allHis ? [[0, text.replace(/[\s”’]+$/, '').length]] : jesusRuns(text, marked))
          // His whole verse keeps its closing comma; a part of a verse is trimmed to the words.
          .map(([s, e]) => (allHis ? [/^[\s“‘]*/.exec(text)[0].length, e] : trimmed(text, s, e)))
          .filter(Boolean)
          .map(([s, e]) => [father ? settled[0][0] : 'jesus', s, e]);
        const others = settled.filter(([k]) => k !== 'jesus');
        let spans = [];
        if (settled.length) {
          n.kjvVerses += 1;
          const got = carry(old, settled, text, quoted[vi]);
          if (wj.length && !father) {
            // Scored where the publisher has already answered.
            const said = new Set(
              (got || [])
                .filter(([k]) => k === 'jesus')
                .flatMap(([, s, e]) =>
                  tokens(text)
                    .filter((t) => t.start >= s && t.start < e)
                    .map((t) => t.start)
                )
            );
            const true_ = new Set(
              wj.flatMap(([, s, e]) =>
                tokens(text)
                  .filter((t) => t.start >= s && t.start < e)
                  .map((t) => t.start)
              )
            );
            n.colored += said.size;
            n.truth += true_.size;
            n.right += [...said].filter((x) => true_.has(x)).length;
          }
          // In the New Testament the publisher has marked every word of Jesus, so a verse
          // it leaves plain is not His.
          if (got) spans = wj.length || b >= 39 ? got.filter(([k]) => k !== 'jesus') : got;
        }
        if (wj.length) {
          n.jesus += 1;
          spans = [...spans.filter(([, s, e]) => !wj.some(([, a, z]) => s < z && e > a)), ...wj];
        }
        const quotes = asQuotes(text, spans);
        if (settled.length && quotes.length) n.carried += 1;
        else if (settled.length) n.plain.push(ref);
        if (quotes.length) (chapters[c] ||= {})[v] = quotes;
      });
    });
    books.push({ file, data: { name, chapters } });
  });
  return { books, counts: n };
}

async function main() {
  const args = process.argv.slice(2);
  const path = args.find((a) => !a.startsWith('--'));
  const xml = path ? readFileSync(path, 'utf8') : await (await fetch(SOURCE_URL)).text();
  const sha = createHash('sha256').update(xml).digest('hex');
  if (sha !== SOURCE_SHA256) throw new Error(`the source is not the one that was read (sha256 ${sha}); nothing written`);
  const { books, counts: n } = buildAll(xml);
  const pct = (a, b) => `${((100 * a) / b).toFixed(1)}%`;
  console.log(
    `voices-web: ${n.carried} of ${n.kjvVerses} KJV verses with a voice carried (${pct(n.carried, n.kjvVerses)}); ${n.jesus} verses red by the publisher's own marks`
  );
  console.log(
    `voices-web: the matching, scored on the words of Jesus: ${pct(n.right, n.colored)} of what it colored was right, ${pct(n.right, n.truth)} of His words found`
  );
  if (args.includes('--measure')) {
    console.log(n.plain.join('\n'));
    return;
  }
  mkdirSync(join(BIBLE, 'voicesweb'), { recursive: true });
  for (const { file, data } of books) writeFileSync(join(BIBLE, 'voicesweb', `${file}.json`), JSON.stringify(data));
}
if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) await main();
