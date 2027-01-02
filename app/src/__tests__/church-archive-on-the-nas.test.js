// @vitest-environment node
// =============================================================================
// The NAS keeps and reads the church office's pictures itself (DR-1650).
// infra/nas-church-archive/install.sh is run for real by /bin/sh against a
// stand-in repo whose steps and docker are stubs, so its own logic is what is
// tested: the order of the steps, the 6-hour gate, the lock, the read's
// stop-path, the eyes made once, no paid key anywhere (DR-2630), and a red
// pass when a step fails. Each brake is shown to catch (DR-0076).
// =============================================================================
import { describe, it, expect, beforeEach } from 'vitest';
import { mkdtempSync, mkdirSync, writeFileSync, readFileSync, chmodSync, copyFileSync, rmSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..', '..', '..');
const INSTALL = join(ROOT, 'infra/nas-church-archive/install.sh');

let repo;
const write = (rel, text) => {
  const p = join(repo, rel);
  mkdirSync(dirname(p), { recursive: true });
  writeFileSync(p, text);
};
const ran = () => (existsSync(join(repo, 'ran.txt')) ? readFileSync(join(repo, 'ran.txt'), 'utf8').trim().split('\n') : []);
const pass = (env = {}) =>
  spawnSync('/bin/sh', [join(repo, 'infra/nas-church-archive/install.sh')], {
    env: { PATH: process.env.PATH, POETECH_REPO: repo, DOCKER_BIN: join(repo, 'docker-stub'), ...env },
    encoding: 'utf8',
  });

beforeEach(() => {
  repo = mkdtempSync(join(tmpdir(), 'church-archive-'));
  mkdirSync(join(repo, 'infra/nas-church-archive'), { recursive: true });
  copyFileSync(INSTALL, join(repo, 'infra/nas-church-archive/install.sh'));
  const log = `require('fs').appendFileSync(${JSON.stringify(join(repo, 'ran.txt'))}, process.argv[2] + '\\n');`;
  // collect: writes a manifest. read: records whether it was handed a key, writes reads.json.
  write(
    'scripts/church-site-archive-collect.mjs',
    `if (process.argv.includes('--look')) { const f=process.argv[process.argv.indexOf('--look')+1]; require('fs').writeFileSync(f+'.new','{}'); process.exit(Number(process.env.LOOK_EXIT||0)); }
${log.replace('process.argv[2]', "'collect'")}
const fs=require('fs');const i=process.argv.indexOf('--out');fs.mkdirSync(process.argv[i+1],{recursive:true});
fs.writeFileSync(process.argv[i+1]+'/manifest.json','{"items":[]}');console.log('pictures: 2');`.replace(/require/g, 'require')
  );
  write(
    'infra/nas-church-archive/church_archive_keep.py',
    `import sys;open(${JSON.stringify(join(repo, 'ran.txt'))},'a').write('keep\\n');print('ARCHIVE-RESULT kept=1');sys.exit(int(__import__('os').environ.get('KEEP_EXIT','0')))`
  );
  write(
    'infra/nas-church-archive/church_days_file.py',
    `import sys;open(${JSON.stringify(join(repo, 'ran.txt'))},'a').write('file '+open(sys.argv[1]).read().strip()+'\\n');print('filed: calendar_gather 3')`
  );
  // docker: has the eyes once they are built; a run prints what was read.
  write(
    'docker-stub',
    `#!/bin/sh
R=${JSON.stringify(join(repo, 'ran.txt'))}; E=${JSON.stringify(join(repo, 'eyes'))}
case "$1" in
  ps) exit 0 ;;
  image) [ -f "$E" ] ;;
  build) touch "$E"; echo build >> "$R" ;;
  run) case " $* " in *" --cpus"*) echo "NanoCPUs can not be set, as your kernel does not support CPU CFS scheduler" >&2; exit 125 ;; esac # as the NAS answers
    echo read >> "$R"; echo "{\\"things\\":3}"; exit "\${READ_EXIT:-0}" ;;
esac
`
  );
  chmodSync(join(repo, 'docker-stub'), 0o755);
  writeFileSync(join(repo, 'eyes'), '');
});

// The stubs are CommonJS scripts named .mjs only to sit where the real ones do; run them as CommonJS.
const asCjs = () => {
  for (const f of ['scripts/church-site-archive-collect.mjs']) {
    const p = join(repo, f);
    writeFileSync(p.replace(/\.mjs$/, '.cjs'), readFileSync(p, 'utf8'));
    writeFileSync(p, `import('./${f.split('/').pop().replace('.mjs', '.cjs')}');`);
  }
};

describe('the NAS pass (install.sh)', () => {
  it('runs collect, keep, read and file in order, and asks for no key', () => {
    asCjs();
    const r = pass();
    expect(r.stderr).toBe('');
    expect(r.status).toBe(0);
    expect(ran()).toEqual(['collect', 'keep', 'read', 'file {"things":3}']);
    expect(r.stdout).toContain('church-archive: OK');
    expect(readFileSync(INSTALL, 'utf8')).not.toMatch(/ANTHROPIC|api-key/i);
  });

  it('makes the eyes the first time, and reads with them on a pass minutes later', () => {
    asCjs();
    rmSync(join(repo, 'eyes'));
    expect(pass().status).toBe(0);
    expect(ran()).toEqual(['collect', 'keep', 'build']);
    const next = pass();
    expect(Number(/next in (\d+) min/.exec(next.stdout)[1])).toBeLessThanOrEqual(15);
  });

  it('PROVEN TO CATCH: a reading that fails files nothing, and says so', () => {
    asCjs();
    const r = pass({ READ_EXIT: '7' });
    expect(r.status).toBe(7);
    expect(ran()).toEqual(['collect', 'keep', 'read']);
    expect(r.stdout).toContain('the calendar stands as it was');
  });

  it('PROVEN TO CATCH: a second pass inside 6 hours does nothing', () => {
    asCjs();
    pass();
    const before = ran().length;
    const r = pass();
    expect(r.status).toBe(0);
    expect(r.stdout).toMatch(/ran \d+ min ago; next in \d+ min/);
    expect(ran().length).toBe(before);
  });

  // Darrell, 2027-01-01: "Are we also watching for exactly when something's published to the website so we can always grab it as quickly as possible?"
  it('something new on the website starts a full pass on the next look, and what was seen is kept', () => {
    asCjs();
    pass();
    const r = pass({ LOOK_EXIT: '10' });
    expect(ran().filter((x) => x === 'collect')).toHaveLength(2);
    expect(r.stdout).toContain('church-archive: OK');
    expect(existsSync(join(repo, 'infra/nas-church-archive/state/church-site.seen'))).toBe(true);
  });

  it('PROVEN TO CATCH: a pass that fails on the news is not run again every 15 minutes', () => {
    asCjs();
    pass({ KEEP_EXIT: '3' });
    const before = ran().length;
    expect(pass({ LOOK_EXIT: '10' }).stdout).toContain('or as soon as something new is up');
    expect(ran().length).toBe(before);
  });

  it('the look names what is new, keeps what it knew when a page is away, and says nothing when none answer', async () => {
    const { look } = await import('../../../scripts/church-site-archive-collect.mjs');
    const page = (html) => ({ ok: true, text: async () => html });
    const fetchImpl = async (url) => {
      if (url.endsWith('/current-events.html'))
        return page('<img src="/uploads/1/2/3/4/5/sunday-flyer.jpg?1767300000"><img src="/uploads/1/2/3/4/5/na-logo.png">');
      if (url.endsWith('/calendar.html')) throw new Error('away');
      return page('');
    };
    const now = await look({ fetchImpl, was: { calendar: ['/uploads/1/2/3/4/5/december.jpg'] } });
    expect(now['current-events']).toEqual(['/uploads/1/2/3/4/5/sunday-flyer.jpg?1767300000']);
    expect(now.calendar).toEqual(['/uploads/1/2/3/4/5/december.jpg']);
    expect(
      await look({
        fetchImpl: async () => {
          throw new Error('away');
        },
      })
    ).toBe(null);
  });

  it('PROVEN TO CATCH: a pass that finds the lock held skips', () => {
    asCjs();
    mkdirSync(join(repo, 'infra/nas-church-archive/state/church-archive.lock.d'), { recursive: true });
    const r = pass();
    expect(r.stdout).toContain('another pass holds the lock; skipped');
    expect(ran()).toEqual([]);
  });

  it('CHURCH_CALENDAR_READ=off stops the read only; pictures are still kept', () => {
    asCjs();
    write('infra/nas-church-archive/church-archive.env', 'CHURCH_CALENDAR_READ=off\n');
    const r = pass();
    expect(ran()).toEqual(['collect', 'keep']);
    expect(r.stdout).toContain('reading is OFF');
  });

  it('a step that fails makes the pass red, and the steps after it still run', () => {
    asCjs();
    const r = pass({ KEEP_EXIT: '3' });
    expect(r.status).toBe(3);
    expect(ran()).toEqual(['collect', 'keep', 'read', 'file {"things":3}']);
    expect(r.stderr).toContain('church-archive: FAILED (exit 3)');
  });

  it('leaves no lock behind after a pass', () => {
    asCjs();
    pass();
    expect(existsSync(join(repo, 'infra/nas-church-archive/state/church-archive.lock.d'))).toBe(false);
    rmSync(repo, { recursive: true, force: true });
  });
});
