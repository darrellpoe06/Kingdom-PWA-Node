// The NAS's 15-minute cycle runs its witnesses and its healer FIRST, and a
// hung tailscale cannot spend the cycle (DR-1862).
//
// MEASURED 2026-12-09: the heartbeat, read over the tunnel by loops-health run
// 48316089542, said the clock last finished a cycle at 2026-12-09T01:18:21Z
// and nothing for 758 minutes after. Thirteen installers ask `tailscale
// funnel` with no timeout; the funnel watchdog, the tunnel rider, the
// heartbeat and the census sat behind them in the manifest, so a hung backend
// kept the cycle from ever reaching the four things that say what is wrong.
import { describe, it, expect } from 'vitest';
import { readFileSync, writeFileSync, mkdtempSync, mkdirSync, chmodSync } from 'node:fs';
import { spawnSync } from 'node:child_process';
import { join } from 'node:path';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';

const repo = (rel) => fileURLToPath(new URL('../../../' + rel, import.meta.url));
const RUNNER = readFileSync(repo('infra/nas-loops/loops/services-sync.sh'), 'utf8');
const PY = RUNNER.slice(RUNNER.indexOf("<<'EOF'") + 7, RUNNER.lastIndexOf('\nEOF'));
const MANIFEST = JSON.parse(readFileSync(repo('infra/nas-loops/services.json'), 'utf8'));

const ASKS = '#!/bin/sh\nTS="$(command -v tailscale)"\necho "NAME: asks $TS"\n"$TS" funnel status || echo "NAME: refused at once"\nexit 0\n';
// The real watchdog bounds every call of its own; its stand-in only says which binary it was handed.
const WATCHDOG = '#!/bin/sh\necho "funnel: handed $(command -v tailscale)"\nexit 0\n';

function cycle(names, { hungTailscale = false } = {}) {
  const root = mkdtempSync(join(tmpdir(), 'svc-first-'));
  mkdirSync(join(root, 'inst'));
  mkdirSync(join(root, 'bin'));
  if (hungTailscale) {
    writeFileSync(join(root, 'bin', 'tailscale'), '#!/bin/sh\nsleep 60\n');
    chmodSync(join(root, 'bin', 'tailscale'), 0o755);
  }
  const services = names.map((name) => {
    const file = join('inst', `${name}.sh`);
    writeFileSync(join(root, file), name === 'funnel' ? WATCHDOG : ASKS.replaceAll('NAME', name));
    chmodSync(join(root, file), 0o755);
    return { name, install: file, enabled: true };
  });
  writeFileSync(join(root, 'services.json'), JSON.stringify({ services }));
  writeFileSync(join(root, 'runner.py'), PY);
  const t0 = Date.now();
  const r = spawnSync('python3', [join(root, 'runner.py'), join(root, 'services.json'), root], {
    encoding: 'utf8',
    timeout: 40000,
    env: { ...process.env, PATH: `${join(root, 'bin')}:${process.env.PATH}`, SERVICES_SYNC_TS_PROBE_SECONDS: '1' },
  });
  return { code: r.status, out: (r.stdout || '') + (r.stderr || ''), ms: Date.now() - t0, root };
}

const installed = (out) => [...out.matchAll(/services-sync: installing (\S+) \.\.\./g)].map((m) => m[1]);

describe('the cycle runs what says what is wrong before what can hang', () => {
  it('the watchdog, the tunnel rider, the heartbeat and the census go first, whatever the manifest order', () => {
    const r = cycle(['supabase', 'lesson-queue-census', 'cameras', 'nas-heartbeat', 'funnel', 'cf-tunnel']);
    expect(r.code, r.out).toBe(0);
    expect(installed(r.out)).toEqual(['funnel', 'cf-tunnel', 'nas-heartbeat', 'lesson-queue-census', 'supabase', 'cameras']);
  }, 60000);

  it('the four names are real services in the real manifest (a renamed service would silently lose its place)', () => {
    const names = MANIFEST.services.filter((s) => s.enabled).map((s) => s.name);
    const first = /FIRST = \(([^)]*)\)/
      .exec(PY)[1]
      .split(',')
      .map((x) => x.trim().replace(/"/g, ''))
      .filter(Boolean);
    expect(first).toEqual(['funnel', 'cf-tunnel', 'nas-heartbeat', 'lesson-queue-census']);
    for (const n of first) expect(names, `${n} is not an enabled service`).toContain(n);
  });

  it('PROVEN TO CATCH: a tailscale that never answers costs the cycle seconds, not its whole budget', () => {
    const r = cycle(['supabase', 'cameras', 'funnel'], { hungTailscale: true });
    expect(r.out).toMatch(/tailscale did not answer in 1 s/);
    // The installers were refused at once instead of waiting on the hung call.
    expect(r.out).toMatch(/supabase: refused at once/);
    expect(r.out).toMatch(/cameras: refused at once/);
    expect(r.out).toMatch(/held the call \(DR-1862\)/);
    // Without the hold, two installers would each wait the hung binary's 60 s.
    expect(r.ms).toBeLessThan(20000);
    // And the watchdog was handed the real binary, never the refusal.
    expect(r.out).toContain(`funnel: handed ${join(r.root, 'bin', 'tailscale')}`);
  }, 60000);

  it('the watchdog is never handed the refusal: it is the one that must reach the real binary', () => {
    expect(PY).toMatch(/env=None if svc\.get\("name"\) == "funnel" else HELD_ENV/);
  });

  it('a tailscale that answers, or is absent, changes nothing', () => {
    const r = cycle(['supabase']);
    expect(r.out).not.toMatch(/did not answer/);
    expect(r.out).not.toMatch(/held the call/);
  }, 60000);
});
