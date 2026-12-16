#!/usr/bin/env node
// fetch-jubilees-dates -- the years from creation that R. H. Charles set beside
// the text of Jubilees in his 1913 printing, kept as a note beside each verse
// of the shelf's 1917 text and never written into it (DR-1944).
//
// These years are this book's own count, worked out by its translator. They are
// not the Word's chronology and the shelf says so.
//
// The dates come from a second copy of the translation. A date is tied to a
// verse only because both copies hold the same number of verses in every one of
// the 50 chapters; if they ever differ, the build is refused. A date no year of
// the book can hold (greater than 2450, the year the book itself ends on) is a
// misreading in that copy: it is left out and named in `omitted`.
//
// Usage: node scripts/fetch-jubilees-dates.mjs [path-to-local-jubilees.json]
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const HERE = dirname(fileURLToPath(import.meta.url));
const TEXT = resolve(HERE, '../app/public/bible/older-writings/Jubilees.json');
const OUT = resolve(HERE, '../app/src/lib/jubilees-dates.json');
export const DATES_SOURCE_URL =
  'https://raw.githubusercontent.com/jaedenschafer/dead-sea-scrolls-english/4b9211a105b529fb51c63fa7b0db19aa685650f0/data/json/jubilees.json';
export const LAST_YEAR = 2450;

export function buildDates(second, ours) {
  if (!second || !Array.isArray(second.chapters) || second.chapters.length !== ours.chapters.length)
    throw new Error('Jubilees dates: the second copy does not hold the same chapters');
  const dates = {};
  const omitted = [];
  second.chapters.forEach((rows, i) => {
    if (rows.length !== ours.chapters[i].length)
      throw new Error(`Jubilees dates: chapter ${i + 1} holds ${rows.length} verses in the second copy and ${ours.chapters[i].length} here`);
    rows.forEach((text, k) => {
      for (const m of String(text).matchAll(/\[([^\]]*\d[^\]]*)\]/g)) {
        const raw = m[1].trim();
        const year = raw.replace(/\s*(A\.\s?[Mm]\.?|Anno Mundi)\s*$/, '').trim();
        const ref = `${i + 1}:${k + 1}`;
        if (!/^[\d\s,()?-]+$/.test(year)) continue; // a bracket of words, not a date
        if ((year.match(/\d+/g) || []).some((n) => Number(n) > LAST_YEAR)) {
          omitted.push({ ref, raw });
          continue;
        }
        (dates[ref] = dates[ref] || []).push(year);
      }
    });
  });
  if (!Object.keys(dates).length) throw new Error('Jubilees dates: the second copy carries no dates');
  return { source: 'R. H. Charles, 1913 printing (jaedenschafer/dead-sea-scrolls-english, jubilees.json)', lastYear: LAST_YEAR, dates, omitted };
}

async function main() {
  const local = process.argv[2];
  const second = JSON.parse(local ? readFileSync(local, 'utf8') : await (await fetch(DATES_SOURCE_URL, { signal: AbortSignal.timeout(60000) })).text());
  const out = buildDates(second, JSON.parse(readFileSync(TEXT, 'utf8')));
  writeFileSync(OUT, `${JSON.stringify(out)}\n`);
  const n = Object.values(out.dates).reduce((a, v) => a + v.length, 0);
  process.stdout.write(`fetch-jubilees-dates: ${n} dates on ${Object.keys(out.dates).length} verses, ${out.omitted.length} left out\n`);
}

if (process.argv[1] && resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((e) => {
    process.stderr.write(`fetch-jubilees-dates: FAILED: ${e.message}\n`);
    process.exit(1);
  });
}
