// @vitest-environment node
// =============================================================================
// n8n-is-gone — no live n8n call in the lanes, the transport or the NAS loops
// (DR-0617; Darrell 2026-09-24: "No n8n!!!")
// =============================================================================
// Scans every file under .github/workflows, app/functions and infra/nas-loops
// for a LIVE n8n call: an n8n webhook path (/webhook/<name>), the n8n port
// (:5678), or the n8n image. Comments are stripped first, so history written in
// prose is never a finding (a noisy guard is a guard that gets deleted).
//
// HELD — the principal's rule for this removal (2026-09-24, "make sure it works
// end to end before dismantling anything"): a piece that still touches the LIVE
// NAS n8n stays until its replacement is proven end to end. Each held piece is
// named below with its reason, and each entry must STILL be present; the day a
// held piece is removed, its entry must go too, so this list can only shrink.
//
// The export library (docs/00-foundations/n8n-workflows) is gone except the
// one export a held rotation script downloads.
//
// Proven-to-catch (DR-0076 §3): the fixture block feeds the scanner the exact
// shapes it exists to catch and requires a finding for each.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = fileURLToPath(new URL('../../../', import.meta.url));
// SCAN WIDENED 2026-10-11 TO INCLUDE scripts/ (DR-0970).
//
// DR-0970 moved the ops-announce bell out of two workflows and into
// scripts/ops-announce.mjs, so its decision could be unit-tested. That move
// would have carried a TRACKED LIVE n8n CALL OUT OF THIS GUARD'S SIGHT: the
// two HELD entries went stale, and dropping them (which the shrink-only rule
// demands of a stale entry) would have left the call untracked with the
// ledger looking cleaner. A workaround that reaches a surface the guard does
// not watch is the finding, not the fix (P49).
//
// So scripts/ is scanned now. It surfaces pre-existing reality, not new
// calls: nas-update-wf18-bearer-guard.sh has printed those lines all along
// and is ALREADY held as a path below. Nothing newly calls n8n.
const SCAN_DIRS = ['.github/workflows', 'app/functions', 'infra/nas-loops', 'scripts'];

const LIVE_N8N = [
  { id: 'webhook-path', re: /\/webhook\/[A-Za-z0-9_-]+/ },
  { id: 'n8n-port', re: /:5678\b/ },
  { id: 'n8n-image', re: /n8nio\/n8n|docker\.n8n\.io|n8n\.io\b/ },
];

// Whole-line comments only (#, //, *), plus trailing ` # ...` / ` // ...`
// that are clearly comments. Conservative: it can only under-strip.
function stripComments(text) {
  return String(text || '')
    .split('\n')
    .map((line) => {
      if (/^\s*(#|\/\/|\*|\/\*)/.test(line)) return '';
      return line.replace(/\s\/\/\s.*$/, '').replace(/\s#\s.*$/, '');
    })
    .join('\n');
}

function scanText(text) {
  const out = [];
  const lines = stripComments(text).split('\n');
  lines.forEach((line, i) => {
    for (const p of LIVE_N8N) if (p.re.test(line)) out.push({ line: i + 1, id: p.id, text: line.trim() });
  });
  return out;
}

function walk(dir, acc = []) {
  let names;
  try { names = readdirSync(dir); } catch { return acc; }
  for (const n of names) {
    if (n === 'node_modules' || n.startsWith('.git')) continue;
    const full = join(dir, n);
    let st; try { st = statSync(full); } catch { continue; }
    if (st.isDirectory()) walk(full, acc);
    else if (/\.(ya?ml|js|mjs|cjs|sh|py|json|toml|conf)$/.test(n)) acc.push(full);
  }
  return acc;
}

// Each held piece: the file, the pattern it still carries, and WHY it is held.
// EMPTY since 2026-12-29 (DR-2522): the NAS container was found stopped for two months, which is the condition each entry waited on.
const HELD = [];

// Held as whole files/dirs (no live string to scan, but still wired to live n8n).
const HELD_PATHS = [
  { path: 'app/functions/n8n/[[path]].js', why: 'nothing in the app calls it and nothing answers behind it, but four published lessons teach from this file by name. It leaves with their rewording; re-review: 2027-01-05 (DR-2522).' },
  { path: 'infra/n8n', why: 'its docker-compose.yml still runs the live ntfy and Ollama containers, and it holds the property-history script and the backup. The n8n service line leaves it on his word (a Docker composition).' },
];

const heldKey = (h) => `${h.path}#${h.id}`;

describe('n8n-is-gone: the scanner catches every live shape (proven-to-catch)', () => {
  it('flags a webhook POST, the n8n port and the n8n image', () => {
    expect(scanText('curl -sS -X POST "https://poetech.tail5a2f35.ts.net/webhook/ops-announce"').map((f) => f.id)).toEqual(['webhook-path']);
    expect(scanText('TARGETS="n8n=http://127.0.0.1:5678/healthz"').map((f) => f.id)).toEqual(['n8n-port']);
    expect(scanText('    image: docker.n8n.io/n8nio/n8n:latest').map((f) => f.id)).toEqual(['n8n-image']);
    // Built from parts so this fixture is not itself a contained reference
    // (business-systems-guard counts the literal in app/src).
    const legacy = '/n8n' + '/webhook/link-title';
    expect(scanText(`const u = '${legacy}';`).map((f) => f.id)).toEqual(['webhook-path']);
  });
  it('does not flag history written in comments', () => {
    expect(scanText('# the old relay was Funnel -> n8n -> /webhook/ops-announce')).toEqual([]);
    expect(scanText('// ' + '/n8n' + '/webhook/foo -> FUNNEL/webhook/foo (legacy)')).toEqual([]);
    expect(scanText('  # probes 127.0.0.1:5678 no more')).toEqual([]);
  });
});

describe('n8n-is-gone: the live tree', () => {
  const findings = [];
  for (const d of SCAN_DIRS) {
    for (const f of walk(join(ROOT, d))) {
      const rel = relative(ROOT, f).split('\\').join('/');
      for (const hit of scanText(readFileSync(f, 'utf8'))) findings.push({ ...hit, path: rel });
    }
  }

  it('scans real files (the guard reads the repo, not a fixture)', () => {
    expect(walk(join(ROOT, '.github/workflows')).length).toBeGreaterThan(10);
    expect(walk(join(ROOT, 'app/functions')).length).toBeGreaterThan(5);
  });

  it('carries no live n8n call outside the HELD ledger', () => {
    const allowed = new Set(HELD.map(heldKey));
    const stray = findings.filter((f) => !allowed.has(`${f.path}#${f.id}`));
    expect(stray, stray.map((s) => `${s.path}:${s.line} ${s.id} — ${s.text}`).join('\n')).toEqual([]);
  });

  it('every HELD entry is still real and states why (the ledger can only shrink)', () => {
    for (const h of HELD) {
      expect(findings.some((f) => `${f.path}#${f.id}` === heldKey(h)), `${heldKey(h)} no longer present — drop it from HELD`).toBe(true);
      expect(h.why.length).toBeGreaterThan(40);
    }
    for (const h of HELD_PATHS) {
      expect(existsSync(join(ROOT, h.path)), `${h.path} is gone — drop it from HELD_PATHS`).toBe(true);
      expect(h.why.length).toBeGreaterThan(40);
    }
  });

  it('the export library is gone except the one held export', () => {
    const dir = join(ROOT, 'docs/00-foundations/n8n-workflows');
    const left = existsSync(dir) ? readdirSync(dir) : [];
    const heldHere = HELD_PATHS.map((h) => h.path).filter((p) => p.startsWith('docs/00-foundations/n8n-workflows/')).map((p) => p.split('/').pop());
    expect(left.filter((n) => !heldHere.includes(n))).toEqual([]);
    expect(existsSync(join(ROOT, 'docs/00-foundations/_quarantine'))).toBe(false);
  });

  it('the hourly health check does not ask for n8n, so a retired thing never reads as broken (DR-2522)', () => {
    const live = readFileSync(join(ROOT, 'infra/nas-loops/loops/health-check.sh'), 'utf8').split('\n').find((l) => l.startsWith('TARGETS_RAW='));
    expect(live).toMatch(/ollama=.*photo-local=.*funnel=/);
    expect(live).not.toMatch(/n8n/);
  });

  it('the app source carries no n8n base resolver', () => {
    expect(existsSync(join(ROOT, 'app/src/lib/n8n-base.js'))).toBe(false);
  });
});
