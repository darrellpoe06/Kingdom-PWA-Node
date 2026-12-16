#!/usr/bin/env node
// =============================================================================
// fetch-kjv-apocrypha -- the fourteen books the 1611 printed between the
// Testaments, kept on their own shelf, apart from the 66 (DR-1925)
// =============================================================================
// Darrell 2026-12-15 asked for the books that Bibles carried in the 1600s and
// before, sourced in the house and kept separate so they can be compared.
//
// SOURCE: the public-domain KJV OSIS file this repo already reads for the
// voices layer (scripts/build-scripture-voices.mjs). It carries the Apocrypha
// as fifteen books between Malachi and Matthew. The 1611 counts fourteen: the
// Epistle of Jeremy is the sixth chapter of Baruch, and it is filed so here.
//
// SEPARATE ON PURPOSE: the text goes to app/public/bible/apocrypha-kjv/ with
// its own index in app/src/lib/older-books-index.json. Nothing is written to
// app/public/bible/kjv or to bible-kjv-index.json, so the default loader
// cannot resolve one of these books (DR-1234: shown and compared, never
// taught as the Word).
//
// VERBATIM (DR-0076): tags are removed and whitespace is normalised; no word
// is changed. The one case change is the house's standing one for the 66: the
// adversary's name and baal are printed low (CLAUDE.md, Typographic Theology).
//
// A chapter here is not always 1..N: the Rest of Esther begins at chapter 10
// verse 4. So each book records its first chapter number, and a chapter that
// does not begin at verse 1 records where it begins. The script hard-fails on
// any gap inside a chapter.
//
// Run:  node scripts/fetch-kjv-apocrypha.mjs            (fetches the source)
//       node scripts/fetch-kjv-apocrypha.mjs <file.xml> (reads a local copy)
// =============================================================================
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
export const SOURCE_URL = 'https://raw.githubusercontent.com/seven1m/open-bibles/master/eng-kjv.osis.xml';
const OUT_DIR = join(ROOT, 'app/public/bible/apocrypha-kjv');
const INDEX = join(ROOT, 'app/src/lib/older-books-index.json');

// The 1611's own order. `ids` are the source's OSIS books filed under the name.
export const BOOKS_1611 = [
  { file: '1Esdras', name: '1 Esdras', ids: ['1Esd'] },
  { file: '2Esdras', name: '2 Esdras', ids: ['2Esd'] },
  { file: 'Tobit', name: 'Tobit', ids: ['Tob'] },
  { file: 'Judith', name: 'Judith', ids: ['Jdt'] },
  { file: 'RestOfEsther', name: 'The Rest of Esther', ids: ['EsthGr'] },
  { file: 'WisdomOfSolomon', name: 'The Wisdom of Solomon', ids: ['Wis'] },
  { file: 'Ecclesiasticus', name: 'Ecclesiasticus', ids: ['Sir'] },
  { file: 'Baruch', name: 'Baruch, with the Epistle of Jeremy', ids: ['Bar', 'EpJer'] },
  { file: 'SongOfTheThreeChildren', name: 'The Song of the Three Holy Children', ids: ['PrAzar'] },
  { file: 'Susanna', name: 'The History of Susanna', ids: ['Sus'] },
  { file: 'BelAndTheDragon', name: 'Bel and the Dragon', ids: ['Bel'] },
  { file: 'PrayerOfManasses', name: 'The Prayer of Manasses', ids: ['PrMan'] },
  { file: '1Maccabees', name: '1 Maccabees', ids: ['1Macc'] },
  { file: '2Maccabees', name: '2 Maccabees', ids: ['2Macc'] },
];

const strip = (s) =>
  s
    .replace(/<[^>]+>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
// The house's standing case rule for the corpus; letters are untouched.
export const houseCase = (s) => s.replace(/\bSatan\b/g, 'satan').replace(/\bBaal\b/g, 'baal');

export function shelfSlice(xml) {
  const a = xml.indexOf('<title>Apocrypha/Deuterocanon</title>');
  const b = xml.indexOf('<div type="book" osisID="Matt"');
  if (a < 0 || b < a) throw new Error('the source no longer carries the Apocrypha between Malachi and Matthew');
  return xml.slice(a, b);
}

export function parseOsisBook(slice, id) {
  const open = `<div type="book" osisID="${id}"`;
  const start = slice.indexOf(open);
  if (start < 0) throw new Error(`source book ${id} not found`);
  const next = slice.indexOf('<div type="book" osisID="', start + open.length);
  const body = slice.slice(start, next < 0 ? slice.length : next);
  const title = strip((body.match(/<title type="main"[^>]*>([\s\S]*?)<\/title>/) || [])[1] || '');
  const firstVerse = body.indexOf('<verse osisID=');
  const head = body.slice(body.indexOf('</title>') + 8, firstVerse);
  const preface = houseCase(strip(head));
  const chapters = new Map();
  const re = /<verse osisID="([^"]+)" sID="[^"]+" n="(\d+)" \/>([\s\S]*?)<verse eID=/g;
  let m;
  while ((m = re.exec(body))) {
    const ch = Number(m[1].split('.')[1]);
    if (!chapters.has(ch)) chapters.set(ch, []);
    chapters.get(ch).push({ v: Number(m[2]), text: houseCase(strip(m[3])) });
  }
  return { id, title, preface, chapters };
}

export function buildBook(slice, book) {
  const parts = book.ids.map((id) => parseOsisBook(slice, id));
  const all = new Map();
  for (const p of parts)
    for (const [ch, rows] of p.chapters) {
      if (all.has(ch)) throw new Error(`${book.name}: chapter ${ch} appears twice`);
      all.set(ch, rows);
    }
  const numbers = [...all.keys()].sort((x, y) => x - y);
  numbers.forEach((n, i) => {
    if (n !== numbers[0] + i) throw new Error(`${book.name}: chapter ${n} out of sequence`);
  });
  const starts = {};
  const chapters = numbers.map((n) => {
    const rows = all.get(n);
    rows.forEach((r, i) => {
      if (!r.text) throw new Error(`${book.name} ${n}:${r.v} is empty`);
      if (r.v !== rows[0].v + i) throw new Error(`${book.name} ${n}: verse ${r.v} out of sequence`);
    });
    if (rows[0].v !== 1) starts[n] = rows[0].v;
    return rows.map((r) => r.text);
  });
  const out = { name: book.name, sourceTitles: parts.map((p) => p.title), firstChapter: numbers[0], chapters };
  if (Object.keys(starts).length) out.verseStarts = starts;
  const preface = parts.map((p) => p.preface).filter(Boolean);
  if (preface.length) out.preface = preface;
  return out;
}

async function main() {
  const local = process.argv[2];
  let xml;
  if (local) xml = readFileSync(local, 'utf8');
  else {
    const ctl = new AbortController();
    const timer = setTimeout(() => ctl.abort(), 120000);
    try {
      const res = await fetch(SOURCE_URL, { signal: ctl.signal });
      if (!res.ok) throw new Error(`HTTP ${res.status} for ${SOURCE_URL}`);
      xml = await res.text();
    } finally {
      clearTimeout(timer);
    }
  }
  const slice = shelfSlice(xml);
  mkdirSync(OUT_DIR, { recursive: true });
  const index = [];
  let verses = 0;
  for (const book of BOOKS_1611) {
    const data = buildBook(slice, book);
    writeFileSync(join(OUT_DIR, `${book.file}.json`), JSON.stringify(data));
    const counts = data.chapters.map((c) => c.length);
    verses += counts.reduce((a, b) => a + b, 0);
    const row = { name: book.name, file: book.file, firstChapter: data.firstChapter, chapters: counts };
    if (data.verseStarts) row.verseStarts = data.verseStarts;
    index.push(row);
    process.stdout.write(`  ${book.name} (${counts.length} ch)\n`);
  }
  writeFileSync(INDEX, `${JSON.stringify(index)}\n`);
  process.stdout.write(`fetch-kjv-apocrypha: ${index.length} books, ${verses} verses\n`);
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  main().catch((e) => {
    process.stderr.write(`fetch-kjv-apocrypha: FAILED: ${e.message}\n`);
    process.exit(1);
  });
}
