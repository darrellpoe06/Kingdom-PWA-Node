// The Properties app never loads the lesson library to start (DR-1597, DR-2278).
// Found 2026-12-23: one event name imported from lib/arrivals.js pulled 47 MB of
// lessons into a 3 MB app. This walks the static imports, so the next one is named.
import { describe, it, expect } from 'vitest';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

const SRC = resolve(__dirname, '..');
const LIBRARY = /living-lessons-class\.js$|sovereign-ai-class\.js$/;

function pathTo(entry, stop) {
  const from = new Map([[entry, null]]);
  const queue = [entry];
  while (queue.length) {
    const file = queue.shift();
    if (stop.test(file)) {
      const way = [];
      for (let f = file; f; f = from.get(f)) way.unshift(f.replace(`${SRC}/`, ''));
      return { way, seen: from.size };
    }
    if (!/\.jsx?$/.test(file)) continue;
    const code = readFileSync(file, 'utf8');
    for (const m of code.matchAll(/^\s*(?:import|export)\s(?:[^'"();]*?\sfrom\s*)?['"](\.[^'"]+)['"]/gm)) {
      const next = resolve(dirname(file), m[1]);
      if (existsSync(next) && !from.has(next)) {
        from.set(next, file);
        queue.push(next);
      }
    }
  }
  return { way: null, seen: from.size };
}

describe('the Properties app starts without the lesson library', () => {
  it('no static import leads from it to the lessons', () => {
    const { way, seen } = pathTo(resolve(SRC, 'modules/properties/PropertiesApp.jsx'), LIBRARY);
    expect(seen, 'an empty walk cannot read as a pass').toBeGreaterThan(100);
    expect(way && way.join('\n  -> ')).toBeNull();
  });
  it('PROVEN-TO-CATCH: the walk does find the lessons from the file that does load them', () => {
    expect(pathTo(resolve(SRC, 'components/LearnBooksOpen.jsx'), LIBRARY).way.at(-1)).toMatch(LIBRARY);
  });
});
