// Both towers stay up from CI, and the line we do not cross holds in code.
// =============================================================================
// DR-1903. The runbook has carried these commands since 2026-08-14 AND its own
// DR-0108 challenge saying they must be a workflow, not a paste. This pins the
// lane that finally is one -- and, more importantly, pins the LIMIT on it.
//
// The dangerous failure here is not a missing setting. It is a lane that grows
// a Restart-Computer, or starts treating a powered-down wall box as an
// incident. DR-0012 section 3 gives a person at the wall absolute priority:
// "stays on" means the box never puts ITSELF to sleep, never that a human may
// not take it. Those cases are the reason this file exists.
//
// Deliberately offline: it reads the workflow on disk. No network, no ssh.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const LANE = join(ROOT, '.github', 'workflows', 'towers-stay-up.yml');
const src = () => readFileSync(LANE, 'utf8');

describe('the lane exists and reaches both towers', () => {
  it('the workflow is on disk', () => {
    expect(existsSync(LANE)).toBe(true);
  });

  it('carries the LEFT tower with its real host and user', () => {
    const s = src();
    expect(s).toContain('tlcmediadpt.tail5a2f35.ts.net');
    expect(s).toContain('creed');
  });

  it('carries the RIGHT tower with its real host and user', () => {
    // "On both towers!!!!!!" -- the RIGHT one is the one he asked for first.
    const s = src();
    expect(s).toContain('livestream-main-pc.tail5a2f35.ts.net');
    expect(s).toContain('itdepartment');
  });

  it('runs on a schedule, because keeping up is a re-assertion', () => {
    // A Windows Update or a new power plan silently undoes Layer 3. A setting
    // nobody re-checks is a setting that drifted.
    expect(src()).toMatch(/schedule:\s*\n\s*#[^\n]*\n(\s*#[^\n]*\n)*\s*-\s*cron:/);
  });
});

describe('the line we do not cross (DR-0012) holds in the lane itself', () => {
  const FORBIDDEN = [
    ['never reboots a tower', 'Restart-Computer'],
    ['never powers one down', 'Stop-Computer'],
    ['never shuts one down by shell', 'shutdown.exe'],
    ['never blocks a shutdown', 'ShutdownWithoutLogon'],
    ['never pins the GPU with a keep-alive', 'OLLAMA_KEEP_ALIVE=-1'],
    ['never holds a session open', 'tsdiscon'],
  ];

  for (const [lost, needle] of FORBIDDEN) {
    it(`${lost} (${needle})`, () => {
      expect(src()).not.toContain(needle);
    });
  }

  it('declares the RIGHT tower as not expected to be always on', () => {
    // pipeline-nodes.json says required:false / expected_always_on:false ON
    // PURPOSE. The lane must carry that, or it will cry wolf every service.
    const s = src();
    expect(s).toMatch(/slug:\s*livestream-main-pc[\s\S]{0,400}always_on:\s*'false'/);
  });

  it('declares the LEFT tower as expected to be always on', () => {
    expect(src()).toMatch(/slug:\s*tlcmediadpt[\s\S]{0,400}always_on:\s*'true'/);
  });

  it('says in its own words that an operator taking the wall box is correct', () => {
    expect(src()).toContain('correct behaviour');
  });

  it('a dark tower is reported, never failed', () => {
    // No `exit 1` anywhere on the unreachable path: the run reports and moves on.
    const reach = src().split('Is the tower awake?')[1].split('- name:')[0];
    expect(reach).toContain('up=false');
    expect(reach).not.toContain('exit 1');
  });
});

describe('the lane does not trust a conclusion it was handed', () => {
  it('judges the tailnet join by its state, not its conclusion (DR-1891)', () => {
    // The join carries continue-on-error, so its conclusion says nothing. The
    // whole point of DR-1891 is that this is invisible unless asked directly.
    const s = src();
    expect(s).toContain('continue-on-error: true');
    expect(s).toContain("steps.join.outcome");
  });

  it('names the expired key as the hand, and names whose', () => {
    const s = src();
    expect(s).toContain('TS_AUTHKEY');
    expect(s).toContain('expired or consumed');
  });

  it('does not propose the OAuth client as the fix (DR-1360 refused it)', () => {
    expect(src()).toContain('DR-1360');
  });
});

describe('every setting is read back, not claimed (DR-0076)', () => {
  const PAIRS = [
    ['sleep and hibernate timeouts', 'standby-timeout-ac 0', 'SUB_SLEEP'],
    ['Fast Startup', 'HiberbootEnabled', 'HiberbootEnabled'],
    ['Windows Update active hours', 'ActiveHoursStart', 'ActiveHoursStart'],
    ['the network adapters', 'Disable-NetAdapterPowerManagement', 'Format-Table Name,Status,LinkSpeed'],
    ['the Tailscale service', 'Set-Service -Name Tailscale', 'Get-Service -Name Tailscale'],
  ];

  for (const [what, written, readBack] of PAIRS) {
    it(`${what}: written and read back`, () => {
      const s = src();
      expect(s).toContain(written);
      expect(s).toContain(readBack);
    });
  }

  it('wakes on a magic packet so a reboot does not need a walk to the church', () => {
    expect(src()).toContain('WakeOnMagicPacket');
  });
});

describe('the record that built it', () => {
  const DR = join(ROOT, 'docs', 'decisions', 'DR-1903-both-towers-stay-up-from-ci-not-from-a-paste.md');

  it('DR-1903 is on disk', () => {
    expect(existsSync(DR)).toBe(true);
  });

  it('keeps the measurement that names the real blocker', () => {
    const s = readFileSync(DR, 'utf8');
    expect(s).toContain('64 workflows');
    expect(s).toContain('invalid or consumed');
  });

  it('keeps the finding about the runbook naming its own channel and not building it', () => {
    expect(readFileSync(DR, 'utf8')).toContain('a review miss, not a delivery');
  });
});
