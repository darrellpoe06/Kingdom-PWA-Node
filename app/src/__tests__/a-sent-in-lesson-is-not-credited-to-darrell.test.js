// =============================================================================
// A sent-in lesson is not credited to Darrell, and says where it was corrected (DR-2035)
// =============================================================================
// Darrell 2026-12-17: a lesson from a content creator is not his; credit the
// people who spoke, and explain the correction so the A.I. is better understood.
// L453 and L457 were written from videos he sent in, and named him as the
// speaker 47 and 9 times. Each now cites its maker and link.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const DIR = join(process.cwd(), 'src/lib/living-lessons');

describe('the corrected lessons', () => {
  // 2026-12-19 (DR-2089, DR-2094): L453 and L457 were rebuilt in place under
  // DR-2084, every word new, and the rebuilds never named him as the speaker,
  // so there is no correction note left to carry. They are held to the
  // stricter line below: no mention of him at all, and the maker and link cited.
  // 2026-12-22 (DR-2180): L464 was rebuilt in place the same way and joins
  // them; the rebuild carries no correction note, names no one as the speaker
  // by his name, and cites its maker and link.
  for (const n of ['ll453', 'll457', 'll464']) {
    it(`${n}, rebuilt, never names him and cites its maker and link`, () => {
      const file = readdirSync(DIR).find((f) => f.startsWith(`${n}-`));
      const src = readFileSync(join(DIR, file), 'utf8');
      const body = src.slice(src.indexOf('\nexport '));
      expect(body.match(/Darrell/g)).toBeNull();
      expect(body).toMatch(/Source sent in for study: [^`]+, by [^`]+, https:\/\/youtu\.be\/[\w-]{11}\./);
    });
  }
});
