// The first screen, and the church home, ask for no lesson book (DR-2459). A single import of the catalog from a menu put
// 57 MB of lessons back in front of everyone, so the whole chain is walked here, file by file.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync, statSync } from 'node:fs';
import { dirname, join, relative, resolve } from 'node:path';
import SHELF from '../lib/learn-shelf.json';
import { LEARN_CATALOG } from '../lib/learn-catalog.js';

const SRC = join(__dirname, '..');
const BOOK = /[/](?!use-device-class|godhead-study)([a-z0-9-]+-(course|class|study)|living-lessons-per-file|learn-catalog|living-lessons[/]ll[^/]*)\.js$/;
const IMPORTS = /(?:^|[;\n}])\s*(?:import|export)\s*(?:[\w*{][^'"`;()]*?\bfrom\s*)?['"](\.[^'"]+)['"]/g;

/** Every file reached from one by static imports, stopping at a book. { file: who asked for it } */
function walk(entry) {
  const from = new Map([[join(SRC, entry), null]]);
  const queue = [...from.keys()];
  const books = [];
  while (queue.length) {
    const file = queue.shift();
    if (!/\.jsx?$/.test(file)) continue;
    const text = readFileSync(file, 'utf8').replace(/^\s*\/\/.*$/gm, '');
    for (const m of text.matchAll(IMPORTS)) {
      const at = resolve(dirname(file), m[1]);
      const real = [at, `${at}.js`, `${at}.jsx`].find((p) => existsSync(p) && statSync(p).isFile());
      if (!real || from.has(real)) continue;
      from.set(real, file);
      if (!BOOK.test(real)) queue.push(real);
      else {
        const chain = [];
        for (let f = real; f; f = from.get(f)) chain.push(relative(SRC, f));
        books.push(chain.join(' < '));
      }
    }
  }
  return { size: from.size, books };
}

describe('no lesson book is asked for by', () => {
  it.each(['main.jsx', 'poe-financial-mvp-v28.jsx', 'components/ChurchHome.jsx', 'components/BusMinistry.jsx'])('%s', (entry) => {
    const { size, books } = walk(entry);
    expect(size).toBeGreaterThan(20); // it really walked
    expect(books).toEqual([]);
  });
  it('and the walk does find one where there is one', () => {
    expect(walk('components/LearnBooksOpen.jsx').books.length).toBeGreaterThan(3);
  });
});

it('the shelf says what the catalog says', () => {
  expect(SHELF.courses.map((c) => [c.key, c.meta.title, c.meta.category, c.lessons, c.helperTag])).toEqual(
    LEARN_CATALOG.map((c) => [c.key, c.meta.title, c.meta.category || null, c.buildScheduleRows().length, c.helperTag || null])
  );
});
