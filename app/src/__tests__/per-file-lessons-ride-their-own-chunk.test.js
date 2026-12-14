// @vitest-environment node
// The per-file Living Lessons ride a chunk of their own, not the catalog's.
//
// On 2026-12-14 the shared 'living-lessons' chunk (the ~11 MB catalog plus
// every per-file lesson) built to 24.02 MiB with L378, and the asset-size
// guard refused it: its limit is 24.00 MiB, one under Cloudflare Pages' 25 MiB
// cap (DR-0595). The per-file lessons and their loader now go to
// 'living-lessons-files', so new lessons grow that chunk instead. Measured on
// the same tree: living-lessons 20.07 MiB, living-lessons-files 3.95 MiB.
// The asset-size guard checks the built files on every CI run; this test
// catches a config change that puts the files back in the catalog's chunk
// before anything is built.
import { describe, it, expect } from 'vitest';
import config from '../../vite.config.js';

const resolved = typeof config === 'function' ? config({ command: 'build', mode: 'production' }) : config;
const manualChunks = resolved.build.rollupOptions.output.manualChunks;
const at = (rel) => `/repo/app/src/lib/${rel}`;

describe('per-file Living Lessons ride their own chunk (DR-0595 / DR-1462)', () => {
  it('the lesson files and their loader go to living-lessons-files', () => {
    expect(manualChunks(at('living-lessons/ll378-unto-edifying-not-into-the-air.js'))).toBe('living-lessons-files');
    expect(manualChunks(at('living-lessons-per-file.js'))).toBe('living-lessons-files');
  });

  it('the catalog keeps its own chunk, and the courses keep theirs', () => {
    expect(manualChunks(at('living-lessons-class.js'))).toBe('living-lessons');
    expect(manualChunks(at('sound-board-class.js'))).toBe('learn-courses');
  });

  it('PROVEN TO CATCH: a per-file lesson routed to the catalog chunk is told apart', () => {
    expect(manualChunks(at('living-lessons/ll1-anything.js'))).not.toBe(manualChunks(at('living-lessons-class.js')));
  });
});
