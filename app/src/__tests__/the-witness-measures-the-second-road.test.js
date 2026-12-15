// =============================================================================
// The site witness measures the SECOND road before it says nobody can sign in
// (DR-1857)
// =============================================================================
// 2026-12-08/09: the Funnel was dark for eleven hours. The served app carried a
// second road (the Cloudflare Tunnel, DR-1653, armed 2026-11-25) and turns to
// it on exactly these answers. The witness asked only the first road and wrote
// "nobody can sign in" on every run. A verdict about one road was read as a
// verdict about the family.
//
// PROVEN-TO-CATCH (DR-0076 §3): removing a code from the workflow's failover
// list fails 'fails over on the same answers the app does'; deleting the
// second-road probe fails 'asks the second road'; restoring the unconditional
// verdict fails 'does not say nobody can sign in while the second road carries'.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { FAILOVER_STATUSES } from '../lib/sb-failover.js';

const HERE = dirname(fileURLToPath(import.meta.url));
const WF = readFileSync(join(HERE, '../../../.github/workflows/site-health.yml'), 'utf8');
const PROBE = readFileSync(join(HERE, '../../../scripts/second-road-probe.sh'), 'utf8');

/** Shell code with `#` comment lines removed: prose is never measured as code. */
const code = (t) =>
  t
    .split('\n')
    .filter((l) => !/^\s*#/.test(l))
    .join('\n');
const CODE = code(WF) + '\n' + code(PROBE);

describe('the site witness and the second road (DR-1857)', () => {
  it('reads the second road from the served bundle, not from configuration', () => {
    expect(CODE).toMatch(/SB_ALT=\$\(printf '%s' "\$CHUNK" \| grep -oE/);
    expect(CODE).not.toMatch(/SB_ALT="https:/);
  });

  it('asks the second road with a GET and with the POST sign-in uses', () => {
    expect(CODE).toMatch(/"\$SB_ALT\/auth\/v1\/health"/);
    expect(CODE).toMatch(/"\$SB_ALT\/auth\/v1\/token\?grant_type=password"/);
  });

  it('fails over on the same answers the app does', () => {
    const m = code(PROBE).match(/case "\$\{SB_SOV:-000\}" in\s+([0-9|]+)\) if \[ "\$SB_ALT_OK" = "true" \]/);
    expect(m).not.toBeNull();
    const codes = m[1].split('|').map(Number);
    expect(codes).toContain(0); // no answer at all: the app's network-error arm
    expect(codes.filter((c) => c !== 0).sort()).toEqual([...FAILOVER_STATUSES].sort());
  });

  it('a second road that does not carry sign-in never reads as carrying it', () => {
    expect(CODE).toMatch(/SB_ALT_OK="unmeasured"/);
    expect(CODE).toMatch(/if \[ "\$SB_ALT_OK" = "true" \]; then SB_FAILS_OVER="true"; fi/);
  });

  it('does not say nobody can sign in while the second road carries', () => {
    expect(CODE).toMatch(/add_fail "THE FIRST ROAD IS DARK, SIGN-IN RIDES THE SECOND/);
    expect(CODE).toMatch(/\[ -z "\$SIGNIN_BODY" \] && \[ "\$SB_FAILS_OVER" != "true" \]/);
    expect(CODE).toMatch(/if \[ "\$LIVE_SB" != "false" \] && \[ "\$SB_FAILS_OVER" != "true" \]; then\s+case "\$\{SB_SOV:-000\}" in/);
  });

  it('the workflow sources the probe where the first road is read', () => {
    expect(code(WF)).toMatch(/\. scripts\/second-road-probe\.sh/);
  });

  it('a dark first road is still a fault, and says what the second does not carry', () => {
    expect(CODE).toMatch(/realtime, photos, cameras and the phone bell still ride the Funnel/);
  });
});
