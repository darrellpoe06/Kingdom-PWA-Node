#!/usr/bin/env node
// fetch-jasher -- the Book of Jasher as J. H. Parry & Company printed it in 1887
// (public domain), on the shelf of writings never in an English Bible (DR-1937).
//
// The 66 name a book of Jasher twice (Joshua 10:13; 2 Samuel 1:18). This text is
// not shown to be that book: it is a translation of a Hebrew book first printed
// in 1613. It is here to be read beside the Word, not as the Word (DR-1234).
//
// Usage: node scripts/fetch-jasher.mjs [path-to-local-jasher.xml]
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { houseCase } from './fetch-kjv-apocrypha.mjs';

const HERE = dirname(fileURLToPath(import.meta.url));
const OUT_DIR = resolve(HERE, '../app/public/bible/older-writings');
const INDEX = resolve(HERE, '../app/src/lib/older-writings-index.json');
export const JASHER_SOURCE_URL =
  'https://raw.githubusercontent.com/open-canon/open-canon-site/753bd416f04b67fec9b67738a587476db932fffe/open-canon-osis-documents/jasher.xml';
export const JASHER_CHAPTERS = 91;

const clean = (s) =>
  houseCase(
    s
      .replace(/<[^>]+>/g, ' ')
      .replace(/\s+/g, ' ')
      .trim()
      .replace(/\bBaalim\b/g, 'baalim'),
  );

// Every chapter 1 to 91 in order, every verse numbered 1..n with no gap, no
// empty verse. A source that fails any of these is refused whole.
export function buildJasher(xml) {
  const parts = xml.split(/<div canonical="true" type="chapter" osisID="Jasher\.(\d+)"[^>]*>/);
  const chapters = [];
  for (let i = 1; i < parts.length; i += 2) {
    const n = Number(parts[i]);
    if (n !== chapters.length + 1) throw new Error(`Jasher: chapter ${chapters.length + 1} is missing or out of order in the source`);
    const rows = [];
    const re = /<verse[^>]*osisID="Jasher\.\d+\.(\d+)"[^>]*>([\s\S]*?)<\/verse>/g;
    let m;
    while ((m = re.exec(parts[i + 1]))) {
      if (Number(m[1]) !== rows.length + 1) throw new Error(`Jasher ${n}: verse ${rows.length + 1} is missing or out of order in the source`);
      const text = clean(m[2]);
      if (!text) throw new Error(`Jasher ${n}:${m[1]}: an empty verse in the source`);
      rows.push(text);
    }
    if (!rows.length) throw new Error(`Jasher ${n}: no verses in the source`);
    chapters.push(rows);
  }
  if (chapters.length !== JASHER_CHAPTERS) throw new Error(`Jasher: ${chapters.length} chapters in the source, ${JASHER_CHAPTERS} expected`);
  return { name: 'Jasher', firstChapter: 1, chapters };
}

// One book's row in the shelf index, added or replaced; the others are kept.
export function upsertIndex(path, row) {
  const rows = existsSync(path) ? JSON.parse(readFileSync(path, 'utf8')) : [];
  const at = rows.findIndex((r) => r.file === row.file);
  if (at < 0) rows.push(row);
  else rows[at] = row;
  writeFileSync(path, `${JSON.stringify(rows)}\n`);
}

async function main() {
  const local = process.argv[2];
  const xml = local ? readFileSync(local, 'utf8') : await (await fetch(JASHER_SOURCE_URL, { signal: AbortSignal.timeout(60000) })).text();
  const book = buildJasher(xml);
  mkdirSync(OUT_DIR, { recursive: true });
  writeFileSync(resolve(OUT_DIR, 'Jasher.json'), `${JSON.stringify(book)}\n`);
  upsertIndex(INDEX, { name: book.name, file: 'Jasher', firstChapter: 1, chapters: book.chapters.map((c) => c.length) });
  process.stdout.write(`fetch-jasher: ${book.chapters.length} chapters, ${book.chapters.reduce((n, c) => n + c.length, 0)} verses\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    process.stderr.write(`fetch-jasher: FAILED: ${e.message}\n`);
    process.exit(1);
  });
}
