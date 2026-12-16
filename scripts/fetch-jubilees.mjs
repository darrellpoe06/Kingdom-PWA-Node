#!/usr/bin/env node
// fetch-jubilees -- the Book of Jubilees in the translation of R. H. Charles
// (Society for Promoting Christian Knowledge, 1917; public domain), on the shelf
// of writings never in an English Bible (DR-1937, DR-1939).
//
// The source is a scrape with faults. Each is mended by a rule the text itself
// proves, and the build is refused if anything is left over (DR-1942):
//   1. The editor's footnotes are left out; the footnote numbers they leave
//      behind in the text are removed. No digit may remain but the numerals the
//      text itself gives (10:21 and 48:14).
//   2. "[paragraph continues]", a mark of the scrape, is removed.
//   3. A verse printed inside the verse before it, with its number inline, is
//      set on its own line under the number its place requires.
//   4. A lone verse label that breaks the count between its neighbors (3:23
//      printed as 32) takes the number its place requires.
//   5. Verses at the end of a chapter that restart at the number where the next
//      chapter stops (17:15-18, filed under 16) go to that next chapter.
//   6. Chapter 6 opens with verses 1 and 2 printed as one. A second copy of the
//      translation (Charles, 1913) ends verse 1 at "on that mountain."; the
//      break is set there.
//   7. Three words the machine misread (Sherri for Shem at 9:2) are set right.
//      Each is a word found nowhere else in either copy or in the KJV, where
//      the second copy reads a word this copy uses elsewhere.
// A second, independent copy of the translation agrees with the result on the
// verse count of all 50 chapters. Beyond rule 7 no word is added, removed or
// changed.
//
// Usage: node scripts/fetch-jubilees.mjs [path-to-local-jubilees.xml]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { houseCase } from './fetch-kjv-apocrypha.mjs';
import { upsertIndex } from './fetch-jasher.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(HERE, '../app/public/bible/older-writings');
const INDEX = resolve(HERE, '../app/src/lib/older-writings-index.json');
export const JUBILEES_SOURCE_URL =
  'https://raw.githubusercontent.com/open-canon/open-canon-site/753bd416f04b67fec9b67738a587476db932fffe/open-canon-osis-documents/jubilees.xml';
export const JUBILEES_CHAPTERS = 50;
// The only verses whose own words carry numerals.
const NUMERALS = new Set(['10:21', '48:14']);
// Rule 7: [chapter, misread word, the word]. Each must be found exactly once.
export const MISREAD = [
  [9, 'Sherri', 'Shem'],
  [32, 'Ana', 'And'],
  [34, 'housel', 'house'],
];
const SIX_ONE_ENDS = 'on that mountain. ';

const strip = (s) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/\[paragraph continues\]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
const INLINE = /\s(\[?)\d{1,2}[.,:]?\s(?=[A-Z])/;

export function parseJubilees(xml) {
  const body = xml.replace(/<note\b[\s\S]*?<\/note>/g, '');
  const parts = body.split(/<div canonical="true" type="chapter" osisID="Jub\.(\d+)"[^>]*>/);
  const chapters = [];
  for (let i = 1; i < parts.length; i += 2) {
    const rows = [];
    const re = /<verse[^>]*osisID="Jub\.\d+\.(\d+)"[^>]*>([\s\S]*?)<\/verse>/g;
    let m;
    while ((m = re.exec(parts[i + 1]))) rows.push({ n: Number(m[1]), text: strip(m[2]) });
    chapters.push({ n: Number(parts[i]), rows });
  }
  return chapters;
}

// Rule 3: label a, then a + 2, and exactly one inline verse number in a.
function unfold(rows) {
  const out = [];
  rows.forEach((r, i) => {
    const next = rows[i + 1];
    const m = next && next.n === r.n + 2 ? r.text.match(INLINE) : null;
    if (!m) return out.push(r);
    out.push({ n: r.n, text: r.text.slice(0, m.index).trim() });
    out.push({ n: r.n + 1, text: (m[1] + r.text.slice(m.index + m[0].length)).trim() });
  });
  return out;
}

// Rule 4: a lone label between a - 1 and a + 1 is a.
function relabel(rows) {
  return rows.map((r, i) => {
    const p = rows[i - 1];
    const q = rows[i + 1];
    return p && q && q.n === p.n + 2 && r.n !== p.n + 1 ? { ...r, n: p.n + 1 } : r;
  });
}

// Rule 1: what is left of a footnote is a bare number of one digit.
function unmark(text, ref) {
  if (NUMERALS.has(ref)) return text;
  return text.replace(/\s+\d(?=[\s,.;:]|$)/g, '').trim();
}

// opts.lenient skips rule 7, for the tests that feed a made-up source.
export function buildJubilees(xml, opts = {}) {
  const chapters = parseJubilees(xml).map((c) => ({ n: c.n, rows: relabel(unfold(c.rows)) }));
  if (chapters.length !== JUBILEES_CHAPTERS) throw new Error(`Jubilees: ${chapters.length} chapters in the source, ${JUBILEES_CHAPTERS} expected`);
  // Rule 5.
  chapters.forEach((c, i) => {
    if (c.n !== i + 1) throw new Error(`Jubilees: chapter ${i + 1} is missing or out of order in the source`);
    const at = c.rows.findIndex((r, k) => k > 0 && r.n <= c.rows[k - 1].n);
    const next = chapters[i + 1];
    if (at < 0) return;
    const tail = c.rows.slice(at);
    const last = next && next.rows.length ? next.rows[next.rows.length - 1].n : null;
    if (last == null || tail[0].n !== last + 1) throw new Error(`Jubilees ${c.n}: verse ${c.rows[at].n} is out of order and no rule places it`);
    c.rows = c.rows.slice(0, at);
    next.rows = next.rows.concat(tail);
  });
  const out = chapters.map((c) => {
    if (!c.rows.length) throw new Error(`Jubilees ${c.n}: no verses in the source`);
    // Rule 6.
    if (c.n === 6 && c.rows[0].n === 2 && /^V1\.\s/.test(c.rows[0].text)) {
      const whole = c.rows[0].text.replace(/^V1\.\s/, '');
      const cut = whole.indexOf(SIX_ONE_ENDS);
      if (cut < 0) throw new Error('Jubilees 6: the end of verse 1 is not where the second copy sets it');
      c.rows = [
        { n: 1, text: whole.slice(0, cut + SIX_ONE_ENDS.length).trim() },
        { n: 2, text: whole.slice(cut + SIX_ONE_ENDS.length).trim() },
        ...c.rows.slice(1),
      ];
    }
    const rows = c.rows.map((r, k) => {
      if (r.n !== k + 1) throw new Error(`Jubilees ${c.n}: verse ${k + 1} is missing or out of order and no rule places it`);
      const text = houseCase(unmark(r.text, `${c.n}:${r.n}`));
      if (!text) throw new Error(`Jubilees ${c.n}:${r.n}: an empty verse in the source`);
      if (/\d/.test(text) && !NUMERALS.has(`${c.n}:${r.n}`)) throw new Error(`Jubilees ${c.n}:${r.n}: a stray number is left in the text`);
      if (/paragraph continues|[<>]/.test(text)) throw new Error(`Jubilees ${c.n}:${r.n}: a mark of the scrape is left in the text`);
      return text;
    });
    return rows;
  });
  if (!opts.lenient) {
    for (const [ch, bad, good] of MISREAD) {
      const re = new RegExp(`\\b${bad}\\b`, 'g');
      const hits = out[ch - 1].reduce((n, t) => n + (t.match(re) || []).length, 0);
      if (hits !== 1) throw new Error(`Jubilees ${ch}: the misread word ${bad} was expected once and found ${hits} times`);
      out[ch - 1] = out[ch - 1].map((t) => t.replace(re, good));
    }
  }
  return { name: 'Jubilees', firstChapter: 1, chapters: out };
}

async function main() {
  const local = process.argv[2];
  const xml = local ? readFileSync(local, 'utf8') : await (await fetch(JUBILEES_SOURCE_URL, { signal: AbortSignal.timeout(60000) })).text();
  const book = buildJubilees(xml);
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(resolve(OUT_DIR, 'Jubilees.json'), `${JSON.stringify(book)}\n`);
  upsertIndex(INDEX, { name: book.name, file: 'Jubilees', firstChapter: 1, chapters: book.chapters.map((c) => c.length) });
  process.stdout.write(`fetch-jubilees: ${book.chapters.length} chapters, ${book.chapters.reduce((n, c) => n + c.length, 0)} verses\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    process.stderr.write(`fetch-jubilees: FAILED: ${e.message}\n`);
    process.exit(1);
  });
}
