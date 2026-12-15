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
// Everything below the `jobs:` key: what the lane DOES. The header above it
// EXPLAINS the lane, quoting hosts, ports and error strings -- so an assertion
// over the whole file can pass on its own commentary. That is the DR-1891
// shape, and it let two broken roads through this very suite before it was
// scoped. Assert about behaviour against this, never against src().
const body = () => src().slice(src().indexOf('\njobs:'));

describe('the lane exists and reaches both towers', () => {
  it('the workflow is on disk', () => {
    expect(existsSync(LANE)).toBe(true);
  });

  it('carries the LEFT tower with its real host and user', () => {
    expect(body()).toContain('100.69.19.13');
    expect(body()).toContain('creed');
  });

  it('carries the RIGHT tower with its real host and user', () => {
    // "On both towers!!!!!!" -- the RIGHT one is the one he asked for first.
    expect(body()).toContain('100.72.5.90');
    expect(body()).toContain('itdepartment');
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
  it('asks for no tailnet key at all, because a house job needs none', () => {
    // DR-1904, measured on run 49636137474: a job inside the house reached the
    // NAS and BOTH towers on their tailnet addresses with no join and no key.
    // A lane that joins with the dead key is a lane that is red for nothing.
    const b = body();
    expect(b).toContain('runs-on: house');
    expect(b).not.toContain('ubuntu-latest');
    expect(b).not.toContain('uses: ./.github/actions/join-tailnet');
    expect(b).not.toContain('secrets.TS_AUTHKEY');
  });

  it('reaches the towers by tailnet address, because the LAN read shut', () => {
    const b = body();
    expect(b).toContain('100.69.19.13');
    expect(b).toContain('100.72.5.90');
    expect(b).not.toContain('192.168.1.75');
    expect(b).not.toContain('192.168.1.73');
  });

  it('measures the writer port, the thing that actually stopped the builds', () => {
    // The RIGHT tower was UP and SSH-reachable while 11434 was shut, which is
    // the whole reason "no house writer answered" and 164 rows waited.
    // The PROBE, not the words around it: the echo lines name 11434 too, so a
    // looser assertion passed while the probe itself had been moved to :22.
    expect(body()).toContain('/dev/tcp/${{ matrix.host }}/11434');
  });

  it('records the measurement that proved the key was never the blocker', () => {
    expect(src()).toContain('49636137474');
  });
});

describe('the lane reports, because it measured that it cannot apply (DR-0076)', () => {
  // Darrell ran the apply-over-SSH version on 2026-12-15 and Windows refused
  // every write: "This command requires administrator privileges", "Requested
  // registry access is not allowed", "Access is denied". A Windows OpenSSH
  // session is never elevated. A lane that cannot do a thing must not pretend
  // to, so this one reads the state -- which needs no rights at all.
  it('does not try to write settings over a session that cannot', () => {
    // Scoped to the steps: the file's header QUOTES the refusals, and an
    // assertion over the whole file matched its own explanation. That was a
    // bug in this test, not in the lane.
    const steps = src().split('    steps:')[1];
    expect(steps).not.toContain('powercfg /change');
    expect(steps).not.toContain('Set-ItemProperty -Path');
  });

  it('runs the script in report mode instead', () => {
    expect(src()).toContain('-Report');
  });

  it('ships the script to the tower rather than inlining PowerShell', () => {
    // Inlined PowerShell inside nested SSH quoting is what produced the wall
    // of Select-String binding errors. A file has no escaping to get wrong.
    const s = src();
    expect(s).toContain('infra/device-availability/stay-up.ps1');
    expect(s).toContain('scp');
  });

  it('flags a tower where the self-keeping task was never installed', () => {
    expect(src()).toContain('stay_up_task: not registered');
  });

  it('records why the session cannot write, in its own words', () => {
    expect(src()).toContain('is NOT elevated');
  });
});

describe('the script the towers run keeps them up with no road at all', () => {
  const PS = join(ROOT, 'infra', 'device-availability', 'stay-up.ps1');
  const ps = () => readFileSync(PS, 'utf8');

  it('is on disk', () => {
    expect(existsSync(PS)).toBe(true);
  });

  it('registers itself as a SYSTEM task, so no SSH or tailnet is needed', () => {
    const s = ps();
    expect(s).toContain('Register-ScheduledTask');
    expect(s).toContain("UserId 'SYSTEM'");
  });

  it('re-applies at boot and on a repeating interval', () => {
    const s = ps();
    expect(s).toContain('New-ScheduledTaskTrigger -AtStartup');
    expect(s).toContain('RepetitionInterval');
  });

  it('has a report mode that needs no admin', () => {
    expect(ps()).toContain('[switch]$Report');
  });

  it('says what it could NOT set, never silently', () => {
    const s = ps();
    expect(s).toContain('Note-Refusal');
    expect(s).toContain('NOT set, and why (never silent)');
  });

  it('captures powercfg output before filtering it', () => {
    // The original piped powercfg straight into Select-String inside nested
    // quoting and every line failed to bind. Capture first, then filter.
    const s = ps();
    expect(s).toContain('$sleep = (& powercfg /query');
    expect(s).toContain('Where-Object');
  });

  const FORBIDDEN_PS = [
    ['never reboots the tower', 'Restart-Computer'],
    ['never powers it down', 'Stop-Computer'],
    ['never blocks a shutdown', 'ShutdownWithoutLogon'],
  ];
  for (const [lost, needle] of FORBIDDEN_PS) {
    it(`${lost} (${needle})`, () => {
      expect(ps()).not.toContain(needle);
    });
  }

  it('is ASCII only, because a .ps1 with a smart quote fails at the keyboard', () => {
    const nonAscii = [...ps()].filter((c) => c.codePointAt(0) > 127);
    expect(nonAscii).toEqual([]);
  });
});

describe('the writer can be started, and only when a person asks', () => {
  // The first version of this lane withheld this on a reading of DR-0012 as
  // role separation. Read properly, DR-0012 says the RTX 4070 "lives in
  // Darrell's creative workstation", is "shared with creative production", and
  // the conflict is solved by PREEMPTION: "the reasoner yields GPU the moment
  // creative apps are active ... frees VRAM (OLLAMA_KEEP_ALIVE=0) within ~1 s".
  // So a writer that yields is the design; one that cannot be preempted is the
  // violation. These cases pin both halves.
  it('offers a dispatch input to start it', () => {
    expect(body()).toContain('start_writer');
  });

  it('never starts it on the schedule, only when asked', () => {
    const step = body().split('Start the writer')[1].split('- name:')[0];
    expect(step).toContain("inputs.start_writer == 'true'");
  });

  it('PROVEN TO CATCH: it sets OLLAMA_KEEP_ALIVE=0, or it is the DR-0012 violation', () => {
    // Without this the model squats on 12 GB after its last call -- the exact
    // frustration the runbook says makes an operator kill the box.
    const step = body().split('Start the writer')[1].split('- name:')[0];
    expect(step).toContain('OLLAMA_KEEP_ALIVE');
    expect(step).toContain("'0'");
  });

  it('does nothing when the port already answers', () => {
    const step = body().split('Start the writer')[1].split('- name:')[0];
    expect(step).toContain('already answers on 11434');
  });

  it('says plainly when the start did not take', () => {
    const step = body().split('Start the writer')[1].split('- name:')[0];
    expect(step).toContain('still does not answer');
  });
});

describe('the record that built it', () => {
  const DR = join(ROOT, 'docs', 'decisions', 'DR-1903-both-towers-stay-up-from-ci-not-from-a-paste.md');

  it('DR-1903 is on disk', () => {
    expect(existsSync(DR)).toBe(true);
  });

  it('keeps the measurement that disproved the blocker it first named', () => {
    const s = readFileSync(DR, 'utf8');
    expect(s).toContain('49636137474');
    expect(s).toContain('31 seconds');
  });

  it('keeps the RIGHT tower measurement: up, but its writer silent', () => {
    const s = readFileSync(DR, 'utf8');
    expect(s).toContain('100.72.5.90:11434');
    expect(s).toContain('not off');
  });

  it('records the premise failure rather than quietly fixing it', () => {
    // DR-0076 section 8: honest uncertainty and provenance. A record that
    // silently drops a wrong claim teaches nobody why it was wrong.
    expect(readFileSync(DR, 'utf8')).toContain('unverified premise');
  });

  it('keeps the finding about the runbook naming its own channel and not building it', () => {
    expect(readFileSync(DR, 'utf8')).toContain('a review miss, not a delivery');
  });
});
