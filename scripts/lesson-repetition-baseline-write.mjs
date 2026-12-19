// Writes app/src/lib/lesson-repetition-baseline.json: every Living Lesson that is
// over the repetition ceiling today, with its measured numbers (DR-2084).
// Run from app/: npx vite-node ../scripts/lesson-repetition-baseline-write.mjs
// The baseline only shrinks: a rebuilt lesson leaves it; a new lesson never joins it.
import fs from 'node:fs';
import path from 'node:path';
import { LIVING_LESSONS_MODULES } from '../app/src/lib/living-lessons-class.js';
import { measureLessonRepetition, isOverCeiling } from './lesson-repetition.mjs';

const base = {};
for (const L of LIVING_LESSONS_MODULES) {
  const m = measureLessonRepetition(L);
  if (isOverCeiling(m)) base[L.id] = { verseMax: m.verseMax, sentenceRepeats: m.sentenceRepeats };
}
const out = path.resolve(path.dirname(new URL(import.meta.url).pathname), '../app/src/lib/lesson-repetition-baseline.json');
fs.writeFileSync(out, JSON.stringify(base, null, 2) + '\n');
console.log(`lessons ${LIVING_LESSONS_MODULES.length}, over the ceiling ${Object.keys(base).length}`);
