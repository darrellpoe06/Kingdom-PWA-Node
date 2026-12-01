// The Google door asks GOOGLE before anything is written (DR-1704).
//
// 2026-11-30, Darrell: "Fix it.... why don't Google login work?,!!!!!!!!" The
// family server has never held a Google client ID or secret. The two ways the
// console paste goes wrong (a client ID Google does not know; a callback that
// was never added) used to surface after the switch was on. These tests run
// the real scripts against a stubbed curl, so the verdicts are measured.
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, writeFileSync, chmodSync, rmSync, readFileSync, copyFileSync, mkdirSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, resolve } from 'node:path';

const REPO = resolve(__dirname, '../../..');
const CHECK = join(REPO, 'infra/nas-supabase/google_redirect_check.sh');
const ENABLE = join(REPO, 'infra/nas-supabase/enable_google_oauth.sh');
const CID = '123456789012-abcdefghijklmnopqrstuvwxyz012345.apps.googleusercontent.com';
const CB = 'https://poetech.us/sb/auth/v1/callback';

// Google's authError for an unknown client, measured live 2026-11-30.
const INVALID = 'Cg5pbnZhbGlkX2NsaWVudBIfVGhlIE9BdXRoIGNsaWVudCB3YXMgbm90IGZvdW5kLiCRAw';
// The same envelope carrying redirect_uri_mismatch (by format).
const MISMATCH = 'ChVyZWRpcmVjdF91cmlfbWlzbWF0Y2gSEFNvbWUgZGVzY3JpcHRpb24';

let bin;
function stubCurl(headers) {
  // A curl that prints the given response headers and nothing else.
  const body = headers == null ? '#!/bin/sh\nexit 6\n' : `#!/bin/sh\ncat <<'EOF'\n${headers}\nEOF\n`;
  writeFileSync(join(bin, 'curl'), body);
  chmodSync(join(bin, 'curl'), 0o755);
}
function check(args = [CID, CB]) {
  const r = spawnSync('/bin/sh', [CHECK, ...args], {
    encoding: 'utf8',
    env: { PATH: `${bin}:/usr/bin:/bin` },
  });
  return { out: r.stdout.trim(), status: r.status };
}

beforeAll(() => {
  bin = mkdtempSync(join(tmpdir(), 'gdoor-'));
});
afterAll(() => {
  rmSync(bin, { recursive: true, force: true });
});

describe("google_redirect_check.sh reads Google's own answer", () => {
  it('ok when Google sends the browser on to sign-in', () => {
    stubCurl('HTTP/2 302\nlocation: https://accounts.google.com/v3/signin/identifier?continue=x');
    expect(check()).toEqual({ out: 'ok', status: 0 });
  });

  it('invalid_client on the answer Google gave live for an unknown client ID', () => {
    stubCurl(`HTTP/2 302\nlocation: https://accounts.google.com/signin/oauth/error?authError=${INVALID}&flowName=GeneralOAuthFlow`);
    expect(check().out).toBe('invalid_client');
  });

  it('PROVEN-TO-CATCH: a callback that was never added reads redirect_uri_mismatch, not ok', () => {
    stubCurl(`HTTP/1.1 302 Found\r\nLocation: https://accounts.google.com/signin/oauth/error?authError=${MISMATCH}&client_id=x`);
    expect(check().out).toBe('redirect_uri_mismatch');
  });

  it('unknown is never ok: Google unreachable, a 5xx, an unread error, or no arguments', () => {
    stubCurl(null);
    expect(check().out).toBe('unknown');
    stubCurl('HTTP/2 503');
    expect(check().out).toBe('unknown');
    stubCurl('HTTP/2 302\nlocation: https://accounts.google.com/signin/oauth/error?authError=AAAA');
    expect(check().out).toBe('unknown');
    expect(check([]).out).toBe('unknown');
  });
});

describe('enable_google_oauth.sh refuses before it writes', () => {
  // The script names its env file by absolute path; run a copy that points at
  // a scratch file so the refusal can be shown to leave it untouched.
  function runEnable(headers) {
    const dir = mkdtempSync(join(tmpdir(), 'gdoor-run-'));
    mkdirSync(join(dir, 'infra'), { recursive: true });
    const envFile = join(dir, 'supabase.env');
    const seeded = 'GOOGLE_ENABLED=false\nGOOGLE_CLIENT_ID=\nGOOGLE_SECRET=\n';
    writeFileSync(envFile, seeded);
    const src = readFileSync(ENABLE, 'utf8').replace('ENV_FILE="/volume1/docker/supabase/.env"', `ENV_FILE="${envFile}"`);
    writeFileSync(join(dir, 'infra/enable_google_oauth.sh'), src);
    copyFileSync(CHECK, join(dir, 'infra/google_redirect_check.sh'));
    stubCurl(headers);
    const r = spawnSync('/bin/sh', [join(dir, 'infra/enable_google_oauth.sh'), CID], {
      encoding: 'utf8',
      input: 'GOCSPX-not-a-real-secret\n',
      env: { PATH: `${bin}:/usr/bin:/bin` },
    });
    const after = readFileSync(envFile, 'utf8');
    rmSync(dir, { recursive: true, force: true });
    return { status: r.status, out: r.stdout + r.stderr, unchanged: after === seeded };
  }

  it('a missing callback stops it, names the exact line, and changes nothing', () => {
    const r = runEnable(`HTTP/2 302\nlocation: https://accounts.google.com/signin/oauth/error?authError=${MISMATCH}`);
    expect(r.status).toBe(1);
    expect(r.out).toContain(CB);
    expect(r.out).toContain('Nothing changed');
    expect(r.out).not.toContain('SECRET');
    expect(r.unchanged).toBe(true);
  });

  it('a client ID Google does not know stops it and changes nothing', () => {
    const r = runEnable(`HTTP/2 302\nlocation: https://accounts.google.com/signin/oauth/error?authError=${INVALID}`);
    expect(r.status).toBe(1);
    expect(r.out).toContain('does not know that client ID');
    expect(r.unchanged).toBe(true);
  });
});
