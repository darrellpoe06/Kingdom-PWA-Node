// =============================================================================
// sovereign-ai-per-file — one file per new Sovereign A.I. week (DR-1830)
// =============================================================================
// Darrell, 2026-12-08: "Alarm for me to do what you should build now?!" Every
// Sovereign A.I. week used to be spliced into ONE array in sovereign-ai-class.js
// and to edit five shared lines besides: the file budget, lesson-dates.json,
// the course-band baseline and its pin, and the contiguity hold list. Two weeks
// written at once always met in those lines, so every landing waited on a hand
// merge. A week written under app/src/lib/sovereign-ai-lessons/ is a NEW FILE,
// and two new files never conflict. The weeks already in the class file stay
// there (no lesson is moved); this is where every new week goes.
//
// THE FILE CONTRACT, checked here at import so a malformed week breaks every
// suite rather than shipping (DR-0076 §2):
//   app/src/lib/sovereign-ai-lessons/<id>.js
//     export const ORDER = 119;            // the week number, the sort key
//     export const ADDED = '2026-12-09';   // the day it joined the course
//     export const HELD = [118];           // OPTIONAL: lower weeks a sibling
//                                          // branch held in flight when this
//                                          // one was written (see below)
//     export default { id: 'sov119-…', title, bigIdea, lesson, levels, … };
//   - the file name is the id, so no two files can hold one week;
//   - ORDER equals the number in the id, so the key cannot drift from the name;
//   - ADDED is a calendar day; it rides on the module as `added`, which every
//     Learn order and lesson-dates.js read before the generated file.
//
// WHERE A WEEK SITS. Each week is placed by its number among the class file's
// own weeks, so the course stays in week order whichever file a week lives in.
// A week number held twice (once in each place, or in two files) is refused.
//
// HELD, SELF-DISCHARGING. A week written while a lower week is still open on a
// sibling branch names that week in HELD in ITS OWN FILE. The course's
// contiguity test excuses a held gap only while it is still a gap; once the
// lower week lands the hold is simply satisfied, and nobody edits anything.
// The ten strict 1..N gates still go red on the gapped branch, which is what
// keeps it from landing ahead of its sibling.
//
// HOW IT LOADS. Under Vite, vitest and vite-node, import.meta.glob reads the
// directory at build time. Plain `node` has no glob, so a plain-node caller
// preloads the same shape first (scripts/lib/living-lesson-files.mjs,
// preloadPerFileLessonsForNode, which register-json-imports.mjs runs). A plain
// node import WITHOUT that preload throws, by design.
// =============================================================================

export const SOVEREIGN_PER_FILE_DIR = 'app/src/lib/sovereign-ai-lessons';
export const SOVEREIGN_NODE_PRELOAD_KEY = '__SOVEREIGN_AI_PER_FILE__';
const ISO_DAY = /^\d{4}-\d{2}-\d{2}$/;
const WEEK_ID = /^sov(\d+)-[a-z0-9-]+$/;

/**
 * Pure. The glob's { './sovereign-ai-lessons/<id>.js': namespace } record,
 * validated and sorted by week. Throws on the first broken contract, naming
 * the file.
 */
export function collectSovereignPerFileLessons(found) {
  const out = [];
  for (const [path, ns] of Object.entries(found || {})) {
    const file = path.split('/').pop();
    const mod = ns && ns.default;
    const where = `sovereign-ai-lessons/${file}`;
    if (!mod || typeof mod !== 'object') throw new Error(`${where}: no default export holding the week object`);
    const num = WEEK_ID.exec(String(mod.id || ''));
    if (!num) throw new Error(`${where}: id '${mod.id}' is not sov<number>-<lowercase-slug>`);
    if (file !== `${mod.id}.js`) throw new Error(`${where}: the file must be named after its id (${mod.id}.js)`);
    if (ns.ORDER !== Number(num[1])) throw new Error(`${where}: ORDER ${ns.ORDER} must equal the number in its id (${num[1]})`);
    if (!ISO_DAY.test(String(ns.ADDED || ''))) throw new Error(`${where}: ADDED '${ns.ADDED}' is not a YYYY-MM-DD day`);
    if (mod.added !== undefined && mod.added !== ns.ADDED)
      throw new Error(`${where}: the module's added '${mod.added}' disagrees with ADDED '${ns.ADDED}'; keep one`);
    const held = ns.HELD === undefined ? [] : ns.HELD;
    if (!Array.isArray(held) || !held.every((n) => Number.isInteger(n) && n >= 1 && n < ns.ORDER)) {
      throw new Error(`${where}: HELD must list whole week numbers below ${ns.ORDER}`);
    }
    out.push({ file: where, order: ns.ORDER, added: ns.ADDED, held: [...held], module: { ...mod, added: ns.ADDED } });
  }
  return out.sort((a, b) => a.order - b.order || (a.module.id < b.module.id ? -1 : a.module.id > b.module.id ? 1 : 0));
}

const weekOf = (m) => Number(WEEK_ID.exec(String((m && m.id) || ''))?.[1]);

/**
 * Place each per-file week among the class file's weeks by its number, IN
 * PLACE (the class file's exported array keeps its identity for every
 * importer). Refuses a week number held twice.
 */
export function joinPerFileWeeks(modules, perFile) {
  const seen = new Map(modules.map((m) => [weekOf(m), m.id]));
  for (const m of perFile) {
    const n = weekOf(m);
    if (seen.has(n)) throw new Error(`sovereign-ai-lessons/${m.id}.js: week ${n} is already ${seen.get(n)}; a week number is held once`);
    seen.set(n, m.id);
    let at = modules.findIndex((x) => weekOf(x) > n);
    if (at < 0) at = modules.length;
    modules.splice(at, 0, m);
  }
  return modules;
}

const FOUND = import.meta.env ? import.meta.glob('./sovereign-ai-lessons/sov*.js', { eager: true }) : globalThis[SOVEREIGN_NODE_PRELOAD_KEY];
if (!FOUND) {
  throw new Error(
    'sovereign-ai-per-file: plain node cannot read app/src/lib/sovereign-ai-lessons/. Run under vite-node, ' +
      'or call preloadPerFileLessonsForNode() from scripts/lib/living-lesson-files.mjs first ' +
      '(node --import ./scripts/register-json-imports.mjs does).'
  );
}

export const SOVEREIGN_AI_PER_FILE_LESSONS = collectSovereignPerFileLessons(FOUND);
export const SOVEREIGN_AI_PER_FILE_CATALOG = SOVEREIGN_AI_PER_FILE_LESSONS.map((l) => l.module);
export const SOVEREIGN_AI_PER_FILE_ADDED = Object.fromEntries(SOVEREIGN_AI_PER_FILE_LESSONS.map((l) => [l.module.id, l.added]));
export const SOVEREIGN_AI_PER_FILE_HELD = [...new Set(SOVEREIGN_AI_PER_FILE_LESSONS.flatMap((l) => l.held))].sort((a, b) => a - b);
