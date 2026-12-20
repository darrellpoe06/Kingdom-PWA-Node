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
const NOTE =
  /A CORRECTION WE MADE\.\\n\\nWhen the house’s A\.I\. first wrote this lesson, it named the wrong person as the one speaking(\. That was an error\.|, and it called repaying a wrong a simplified narrative\. Both were errors\.)/;

describe('the corrected lessons', () => {
  // 2026-12-19 (DR-2089, DR-2094): L453 and L457 were rebuilt in place under
  // DR-2084, every word new, and the rebuilds never named him as the speaker,
  // so there is no correction note left to carry. They are held to the
  // stricter line below: no mention of him at all, and the maker and link cited.
  for (const n of ['ll453', 'll457']) {
    it(`${n}, rebuilt, never names him and cites its maker and link`, () => {
      const file = readdirSync(DIR).find((f) => f.startsWith(`${n}-`));
      const src = readFileSync(join(DIR, file), 'utf8');
      const body = src.slice(src.indexOf('\nexport '));
      expect(body.match(/Darrell/g)).toBeNull();
      expect(body).toMatch(/Source sent in for study: [^`]+, by [^`]+, https:\/\/youtu\.be\/[\w-]{11}\./);
    });
  }
  for (const n of ['ll464']) {
    it(`${n} never names him, and its correction note names no one (Darrell 2026-12-19, DR-2096)`, () => {
      const file = readdirSync(DIR).find((f) => f.startsWith(`${n}-`));
      const src = readFileSync(join(DIR, file), 'utf8');
      const body = src.slice(src.indexOf('\nexport '));
      expect(body).toMatch(NOTE);
      expect(body.match(/Darrell/g)).toBeNull();
      expect(body).toMatch(/[Tt]he speaker|[Tt]he documentary/);
      expect(body).toMatch(/Source sent in for study: [^`]+, by [^`]+, https:\/\/youtu\.be\/[\w-]{11}\./);
    });
  }
});
