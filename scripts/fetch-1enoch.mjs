#!/usr/bin/env node
// fetch-1enoch -- First Enoch in the translation of R. H. Charles (Clarendon
// Press, 1913; public domain), kept on its own shelf, apart from the 66 and
// apart from the books the 1611 printed (DR-1937).
//
// It was never in an English Bible. It is here to be read beside the Word, not
// as the Word (the house position, DR-1234).
//
// The source is a critical edition. Its brackets and marks are the editor's and
// are kept. Where the edition prints two readings of a verse, the mark before
// each reading (E, the Ethiopic; G g, the Greek) becomes a plain label on it.
// Where the source folds two verses under one number, they stay as the source
// holds them. Nothing is restored, reworded or guessed.
//
// Usage: node scripts/fetch-1enoch.mjs [path-to-local-1-enoch.xml]
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { houseCase } from './fetch-kjv-apocrypha.mjs';
import { upsertIndex } from './fetch-jasher.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(HERE, '../app/public/bible/older-writings');
const INDEX = resolve(HERE, '../app/src/lib/older-writings-index.json');
export const ENOCH_SOURCE_URL =
  'https://raw.githubusercontent.com/open-canon/open-canon-site/753bd416f04b67fec9b67738a587476db932fffe/open-canon-osis-documents/1-enoch.xml';
export const ENOCH_CHAPTERS = 108;

const SIGLA = [
  [/<hi type="bold"[^>]*>\s*E\s*<\/hi>/g, ' \u0001E\u0001 '],
  [/G\s*<hi type="super"[^>]*>\s*g\s*<\/hi>/g, ' \u0001G\u0001 '],
];
const READING = { E: 'Ethiopic', G: 'Greek' };

// One verse body -> { text, lead, trail }: the text with poetry lines kept on
// their own lines, and any reading mark found at its start or its end.
function verseText(raw) {
  let s = raw;
  for (const [re, to] of SIGLA) s = s.replace(re, to);
  s = s
    .replace(/<\/l>/g, '\n')
    .replace(/<[^>]+>/g, ' ')
    .replace(/[ \t\r]+/g, ' ')
    .replace(/ *\n\s*/g, '\n')
    .trim();
  let lead = null;
  let trail = null;
  const a = s.match(/^\u0001([EG])\u0001\s*/);
  if (a) {
    lead = a[1];
    s = s.slice(a[0].length);
  }
  const b = s.match(/\s*\u0001([EG])\u0001$/);
  if (b) {
    trail = b[1];
    s = s.slice(0, s.length - b[0].length);
  }
  s = s.replace(/\s*\u0001[EG]\u0001\s*/g, ' ').trim();
  return { text: houseCase(s.replace(/\bSatans\b/g, 'satans')), lead, trail };
}

export function parseEnoch(xml) {
  const chapters = [];
  const parts = xml.split(/<div canonical="true" type="chapter" osisID="1En\.(\d+)"[^>]*>/);
  for (let i = 1; i < parts.length; i += 2) {
    const n = Number(parts[i]);
    const rows = [];
    let pending = null;
    const re = /<verse[^>]*osisID="1En\.\d+\.(\d+)"[^>]*>([\s\S]*?)<\/verse>/g;
    let m;
    while ((m = re.exec(parts[i + 1]))) {
      const { text, lead, trail } = verseText(m[2]);
      const mark = lead || pending;
      pending = trail;
      if (!text) {
        pending = trail || mark;
        continue;
      }
      rows.push([mark ? `${m[1]} (${READING[mark]})` : m[1], text]);
    }
    chapters.push({ n, rows });
  }
  return chapters;
}

// The edition prints chapter 92 before 91, and sets 91:12-17 after 93. That
// order is the editor's and is kept: the book is a run of sections in the order
// printed, each wearing its chapter number, and every chapter 1-108 is present.
export function buildEnoch(xml) {
  const sections = parseEnoch(xml);
  const seen = new Set(sections.map((c) => c.n));
  for (let n = 1; n <= ENOCH_CHAPTERS; n++) if (!seen.has(n)) throw new Error(`1 Enoch: chapter ${n} is missing from the source`);
  if (seen.size !== ENOCH_CHAPTERS) throw new Error(`1 Enoch: ${seen.size} chapters in the source, ${ENOCH_CHAPTERS} expected`);
  for (const c of sections) {
    if (!c.rows.length) throw new Error(`1 Enoch ${c.n}: no verses in the source`);
    for (const [label, text] of c.rows) if (!label || !text) throw new Error(`1 Enoch ${c.n}: an empty verse in the source`);
  }
  return { name: '1 Enoch', firstChapter: 1, chapterLabels: sections.map((c) => String(c.n)), chapters: sections.map((c) => c.rows) };
}

async function main() {
  const local = process.argv[2];
  const xml = local ? readFileSync(local, 'utf8') : await (await fetch(ENOCH_SOURCE_URL, { signal: AbortSignal.timeout(60000) })).text();
  const book = buildEnoch(xml);
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(resolve(OUT_DIR, '1Enoch.json'), JSON.stringify(book) + '\n');
  upsertIndex(INDEX, { name: book.name, file: '1Enoch', firstChapter: 1, chapterLabels: book.chapterLabels, chapters: book.chapters.map((c) => c.length) });
  console.log(`fetch-1enoch: ${book.chapters.length} sections, ${book.chapters.reduce((n, c) => n + c.length, 0)} verses`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    console.error(`fetch-1enoch: ${e.message}`);
    process.exit(1);
  });
}
