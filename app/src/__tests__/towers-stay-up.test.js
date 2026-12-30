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
    // No `exit 1` anywhere on the unreachable path: the run reports and moves
    // on. Scoped to the lane body and anchored on the step id rather than its
    // title, so renaming the step cannot silently un-test this (it did: the
    // step was "Is the tower awake?" until DR-1931 renamed it).
    const b = body();
    const start = b.indexOf('id: reach');
    const after = b.indexOf('- name:', b.indexOf('run: |', start));
    const reach = b.slice(start, after === -1 ? undefined : after);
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

// =============================================================================
// A REFUSED KEY IS NOT A DARK MACHINE -- DR-1931
// =============================================================================
// MEASURED on run 49726236317, the lane's FIRST ever run: it called both towers
// dark. The ssh probe returned in 0.4s against ConnectTimeout=20, so it never
// waited for a network -- and tower-left had published ll409 44 minutes earlier,
// which a dark box cannot do. `2>/dev/null` had discarded the only evidence of
// why, and because every later step hung off that one exit code, the 11434
// probe -- the thing the lane exists to watch -- never ran on either tower.
//
// These pin the three guarantees, not the strings that happen to implement them.
describe('what answers is measured before any key is offered', () => {
  // The step that probes the ports must come BEFORE the step that offers the
  // key. Order is the guarantee: a probe that needs no key must never be able
  // to be skipped by a key that fails.
  const portsAt = () => body().indexOf('id: ports');
  const reachAt = () => body().indexOf('id: reach');

  it('probes the ports in their own step, ahead of the sign-in', () => {
    expect(portsAt()).toBeGreaterThan(-1);
    expect(reachAt()).toBeGreaterThan(-1);
    expect(portsAt()).toBeLessThan(reachAt());
  });

  it('the port probe is not gated on the sign-in succeeding', () => {
    // Slice out just the ports step and assert nothing in it waits on `reach`.
    const step = body().slice(portsAt(), reachAt());
    expect(step).not.toContain('steps.reach');
  });

  it('measures the writer port, which is the whole point of the lane', () => {
    const step = body().slice(portsAt(), reachAt());
    expect(step).toContain('11434');
  });

  it('measures port 22 too, so "dark" can be told from "refused us"', () => {
    const step = body().slice(portsAt(), reachAt());
    expect(step).toContain('22');
  });
});

describe('the sign-in keeps the reason it failed', () => {
  const reachStep = () => {
    const b = body();
    const start = b.indexOf('id: reach');
    const after = b.indexOf('- name:', b.indexOf('run: |', start));
    return b.slice(start, after === -1 ? undefined : after);
  };

  it('does not throw ssh stderr away', () => {
    // The defect, exactly: `2>/dev/null` on the probe whose failure is the
    // only thing the lane reports. Capturing it is the fix.
    expect(reachStep()).not.toMatch(/ssh[\s\S]*?2>\/dev\/null/);
    expect(reachStep()).toContain('2>/tmp/ssh.err');
  });

  it('classifies a refused key apart from a box that is not there', () => {
    const s = reachStep();
    expect(s).toContain('Permission denied');
    expect(s).toContain('Connection refused');
    expect(s).toContain('No route to host');
  });

  it('never calls a box dark while one of its ports answers', () => {
    const s = reachStep();
    // The dark branch must be reachable only when BOTH probes came back shut.
    const dark = s.slice(s.indexOf('is dark'));
    expect(s).toMatch(/ssh_port.*!=.*open|!=.*open.*ssh_port|ssh_port.*"open".*\|\|/s);
    expect(dark.length).toBeGreaterThan(0);
    // and the up-but-locked-out case must exist at all
    expect(s).toContain('could not sign in');
  });
});

describe('the summary says only what was measured', () => {
  const summary = () => body().slice(body().indexOf('Say what this tower answered'));

  it('does not blame the tailnet for a failure it never measured', () => {
    // The old text asserted "the tailnet is shut" from a job that is itself
    // proof the tailnet is open. A cause the lane did not measure is a claim
    // it may not make (DR-0076 section 4).
    expect(summary()).not.toContain('the tailnet is shut');
  });

  it('does not claim it applied settings it only read', () => {
    // "Reached and set." on a lane whose own comments say it cannot apply.
    expect(summary()).not.toContain('Reached and set');
    expect(summary()).toContain('READ, not applied');
  });

  it('reports both ports and the key verdict as facts, whatever happened', () => {
    const s = summary();
    expect(s).toContain('ssh_port');
    expect(s).toContain('writer_port');
    expect(s).toContain('reach.outputs.why');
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

describe('one click at the tower', () => {
  const kit = (f) => readFileSync(join(process.cwd(), '..', 'infra', 'device-availability', f), 'utf8');
  it('the RIGHT tower wakes the LEFT, never the other way, with a limit and a way to stop it', () => {
    expect(kit('stay-up.ps1')).toMatch(/\$env:COMPUTERNAME -eq \$script:Waker/);
    expect(kit('stay-up.ps1')).toMatch(/\$today -ge 3/);
    expect(kit('stay-up.ps1')).toContain('leave-off.txt');
  });
  it('the house key is good only from the house, and no recurring task puts it back', () => {
    expect(kit('tower-access.ps1')).toMatch(/from="100\.70\.190\.47",no-agent-forwarding/);
    expect(kit('tower-access.ps1')).not.toMatch(/PRIVATE KEY/);
    expect(kit('stay-up.ps1')).not.toMatch(/tower-access|authorized_keys/);
  });
});
