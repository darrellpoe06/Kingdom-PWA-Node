// =============================================================================
// sov-lesson-file — write one Sovereign A.I. week as its own file (DR-1830)
// =============================================================================
// A sovNNN-fill.mjs script builds its week (every verse filled from
// app/public/bible/kjv, the four-band measures run) and then, where earlier
// fill scripts SPLICED the week into app/src/lib/sovereign-ai-class.js, calls
// writeSovLessonFile() instead:
//
//   import { writeSovLessonFile } from './lib/sov-lesson-file.mjs';
//   writeSovLessonFile({ module: filled, added: '2026-12-09', held: [118],
//     header: '// sov119 - ... (DR-NNNN). Where the Word came from ...',
//     rebuild: process.argv.includes('--rebuild') });
//
// The file is app/src/lib/sovereign-ai-lessons/<id>.js in the contract
// app/src/lib/sovereign-ai-per-file.js checks at import (ORDER, ADDED,
// optional HELD, the default export), Prettier-formatted as written so
// format-guard reads it clean. Nothing shared is edited: no catalog splice, no
// file-budget raise, no lesson-dates row, no course-band pin, no hold list.
// =============================================================================
import { existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { ROOT, SOVEREIGN_LESSONS_DIR_REL } from './living-lesson-files.mjs';
import { formatFiles } from './prettier-write.mjs';

const WEEK_ID = /^sov(\d+)-[a-z0-9-]+$/;
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;

/** Pure. The file's text for one week; throws on a broken contract, naming it. */
export function sovLessonFileSource({ module, added, held = [], header = '' }) {
  const id = String((module && module.id) || '');
  const num = WEEK_ID.exec(id);
  if (!num) throw new Error(`sov-lesson-file: id '${id}' is not sov<number>-<lowercase-slug>`);
  if (!ISO_DAY.test(String(added || ''))) throw new Error(`sov-lesson-file: added '${added}' is not a YYYY-MM-DD day`);
  const order = Number(num[1]);
  if (!Array.isArray(held) || !held.every((n) => Number.isInteger(n) && n >= 1 && n < order)) {
    throw new Error(`sov-lesson-file: held must list whole week numbers below ${order}`);
  }
  const head = String(header || '')
    .split('\n')
    .filter((l) => l.length)
    .map((l) => (l.startsWith('//') ? l : `// ${l}`))
    .join('\n');
  const body = { ...module };
  delete body.added; // the day lives in ADDED, once
  return [
    head,
    head ? '' : null,
    `export const ORDER = ${order};`,
    `export const ADDED = '${added}';`,
    held.length ? `export const HELD = [${held.join(', ')}];` : null,
    '',
    `export default ${JSON.stringify(body, null, 2)};`,
    '',
  ]
    .filter((l) => l !== null)
    .join('\n');
}

/**
 * Write the week's file. Refuses to overwrite unless `rebuild`. Returns
 * { path, rel, formatted }. `format` is injectable for tests.
 */
export function writeSovLessonFile({ module, added, held = [], header = '', rebuild = false, root = ROOT, format = formatFiles }) {
  const text = sovLessonFileSource({ module, added, held, header });
  const rel = `${SOVEREIGN_LESSONS_DIR_REL}/${module.id}.js`;
  const path = join(root, rel);
  if (existsSync(path) && !rebuild) throw new Error(`sov-lesson-file: ${rel} already exists; pass rebuild to replace it`);
  mkdirSync(join(root, SOVEREIGN_LESSONS_DIR_REL), { recursive: true });
  writeFileSync(path, text);
  const fmt = format ? format([path], { root, force: true }) : { ok: false, reason: 'not formatted (no formatter given)' };
  return { path, rel, formatted: Boolean(fmt && fmt.ok), reason: fmt && fmt.reason };
}
