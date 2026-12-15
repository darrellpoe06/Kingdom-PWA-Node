// DR-1837, pinned by DR-1874: the per-file Living Lessons ride their own built file.
//
// MEASURED 2026-12-15: the class file plus every per-file lesson built into one
// file of 24.02 MiB, over the asset-size guard's 24 MiB, so every new Living
// Lesson PR failed its build (#3084) and 21 lesson PRs sat unmerged. Split, the
// class file is 20.07 MiB and the per-file lessons 3.91 MiB.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';

const CONFIG = readFileSync(join(process.cwd(), 'vite.config.js'), 'utf8');
const chunkFor = (pattern) => {
  const line = CONFIG.split('\n').find((l) => l.includes(pattern) && l.includes('return '));
  return line ? (line.match(/return '([^']+)'/) || [])[1] : null;
};

describe('new Living Lessons ride their own built file', () => {
  it("the per-file lessons are NOT in the class file's chunk", () => {
    const files = chunkFor('living-lessons[\\\\/]ll');
    const klass = chunkFor('living-lessons-class');
    expect(klass).toBe('living-lessons');
    expect(files).toBe('living-lessons-files');
    expect(files, 'one chunk for both is what reached the 24 MiB limit').not.toBe(klass);
  });
});
