// =============================================================================
// The census says which writers answer, every time (DR-1818)
// =============================================================================
// Measured 2026-12-08: the builder read `ready` on the strength of one vendor
// writer that was at its limit, while 119 teachings waited and nothing off the
// box could tell whether a tower or the NAS's own model had answered. The
// per-writer facts already rode the receipt; the reader printed them only when
// NO writer answered. These cases run the real reader.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { execFileSync } from 'node:child_process';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const PY = `
import importlib.util, json, sys
sp = importlib.util.spec_from_file_location('q', sys.argv[1])
m = importlib.util.module_from_spec(sp); sp.loader.exec_module(m)
print(m.writers_line(json.loads(sys.argv[2])))
`;
const line = (writers) =>
  execFileSync('python3', ['-c', PY, join(ROOT, 'scripts', 'served-lesson-queue.py'), JSON.stringify(writers)], { encoding: 'utf8' }).trim();

const w = (kind, ok, configured = true) => ({ kind, ok, configured });

describe('writers_line (scripts/served-lesson-queue.py)', () => {
  it('names the kinds that answered and the kinds that did not', () => {
    const out = line([w('cli-local', true), w('ollama', false), w('ollama', false), w('api', false, false)]);
    expect(out).toContain('answering: cli-local');
    expect(out).toContain('set up and NOT answering: ollama x2');
    expect(out).toContain('never set up: api');
  });

  it('says so plainly when only a vendor writer answered', () => {
    expect(line([w('cli-local', true), w('ollama', false)])).toContain('No house writer');
  });

  it('does not say it when a house writer answered', () => {
    expect(line([w('cli-local', true), w('ollama', true)])).not.toContain('No house writer');
  });

  it('carries kinds only: a writer name or a probe text never rides', () => {
    const out = line([{ kind: 'ollama', ok: false, configured: true, writer: 'a-private-name', why: 'a probe said this' }]);
    expect(out).not.toContain('a-private-name');
    expect(out).not.toContain('a probe said this');
  });

  it('says nothing when the receipt carried no writers', () => {
    expect(line(null)).toBe('');
    expect(line([])).toBe('');
  });

  it('the reader prints the line whenever the builder state rides, not only when no writer answers', () => {
    const src = execFileSync('cat', [join(ROOT, 'scripts', 'served-lesson-queue.py')], { encoding: 'utf8' });
    const at = src.indexOf('wl = writers_line(bl.get("writers"))');
    expect(at).toBeGreaterThan(-1);
    expect(at).toBeLessThan(src.indexOf('if state in ("waiting on a writer"'));
  });
});
