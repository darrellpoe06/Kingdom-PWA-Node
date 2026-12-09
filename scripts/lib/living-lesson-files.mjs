// =============================================================================
// living-lesson-files — where the per-file Living Lessons live, for every
// scanner that reads lesson TEXT by path (DR-1468)
// =============================================================================
// A guard that names app/src/lib/living-lessons-class.js and nothing else is
// blind to a lesson written as its own file under app/src/lib/living-lessons/.
// Every text-scanning guard asks this module instead of keeping its own copy
// of the path, so a new lesson file is scanned the day it lands.
//
// preloadPerFileLessonsForNode() gives plain `node` what import.meta.glob gives
// Vite: { './living-lessons/<id>.js': namespace }, set on globalThis before the
// catalog is imported (app/src/lib/living-lessons-per-file.js reads it).
//
// SOVEREIGN A.I. TOO (DR-1830). New Sovereign A.I. weeks are their own files
// under app/src/lib/sovereign-ai-lessons/ (app/src/lib/sovereign-ai-per-file.js
// reads them). libLessonFiles() lists BOTH directories, because every guard
// that calls it reads every lesson file; livingLessonFiles() stays the Living
// Lessons alone, for the lists that are scoped to that course.
// =============================================================================
import { existsSync, readdirSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

export const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
export const LIVING_LESSONS_DIR_REL = 'app/src/lib/living-lessons';
// Must equal NODE_PRELOAD_KEY in app/src/lib/living-lessons-per-file.js (pinned by a test).
export const NODE_PRELOAD_KEY = '__LIVING_LESSONS_PER_FILE__';
const LESSON_FILE = /^ll[^/]*\.js$/;
export const SOVEREIGN_LESSONS_DIR_REL = 'app/src/lib/sovereign-ai-lessons';
// Must equal SOVEREIGN_NODE_PRELOAD_KEY in app/src/lib/sovereign-ai-per-file.js (pinned by a test).
export const SOVEREIGN_NODE_PRELOAD_KEY = '__SOVEREIGN_AI_PER_FILE__';
const SOV_FILE = /^sov[^/]*\.js$/;

function namesIn(root, rel, re) {
  const dir = join(root, rel);
  if (!existsSync(dir)) return [];
  return readdirSync(dir)
    .filter((f) => re.test(f))
    .sort();
}

/** The Sovereign A.I. week file names, sorted; [] when the directory does not exist yet. */
export function sovereignLessonFileNames(root = ROOT) {
  return namesIn(root, SOVEREIGN_LESSONS_DIR_REL, SOV_FILE);
}

/** Repo-relative paths of the Sovereign A.I. week files. */
export function sovereignLessonFiles(root = ROOT) {
  return sovereignLessonFileNames(root).map((f) => `${SOVEREIGN_LESSONS_DIR_REL}/${f}`);
}

/** The lesson file names in the directory, sorted; [] when it does not exist yet. */
export function lessonFileNames(root = ROOT) {
  return namesIn(root, LIVING_LESSONS_DIR_REL, LESSON_FILE);
}

/** Repo-relative paths, for guards that list files from the repository root. */
export function livingLessonFiles(root = ROOT) {
  return lessonFileNames(root).map((f) => `${LIVING_LESSONS_DIR_REL}/${f}`);
}

/**
 * app/src/lib-relative paths of EVERY per-file lesson (Living Lessons, then
 * Sovereign A.I. weeks), for guards that read `join(LIB, file)`.
 */
export function libLessonFiles(root = ROOT) {
  return [...lessonFileNames(root).map((f) => `living-lessons/${f}`), ...sovereignLessonFileNames(root).map((f) => `sovereign-ai-lessons/${f}`)];
}

/** Plain node only: the Sovereign A.I. weeks in the glob's shape. Idempotent. */
export async function preloadSovereignLessonsForNode(root = ROOT) {
  if (globalThis[SOVEREIGN_NODE_PRELOAD_KEY]) return globalThis[SOVEREIGN_NODE_PRELOAD_KEY];
  const found = {};
  for (const f of sovereignLessonFileNames(root)) {
    found[`./sovereign-ai-lessons/${f}`] = await import(pathToFileURL(join(root, SOVEREIGN_LESSONS_DIR_REL, f)).href);
  }
  globalThis[SOVEREIGN_NODE_PRELOAD_KEY] = found;
  return found;
}

/**
 * Plain node only: load every per-file lesson in the glob's shape. Idempotent.
 * Returns the Living Lessons record; the Sovereign A.I. weeks are preloaded on
 * their own key in the same call, so one preload serves every catalog.
 */
export async function preloadPerFileLessonsForNode(root = ROOT) {
  await preloadSovereignLessonsForNode(root);
  if (globalThis[NODE_PRELOAD_KEY]) return globalThis[NODE_PRELOAD_KEY];
  const found = {};
  for (const f of lessonFileNames(root)) {
    found[`./living-lessons/${f}`] = await import(pathToFileURL(join(root, LIVING_LESSONS_DIR_REL, f)).href);
  }
  globalThis[NODE_PRELOAD_KEY] = found;
  return found;
}
