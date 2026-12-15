// DR-1904: a runner inside the house is on the tailnet through the NAS and needs no key.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';

const root = resolve(__dirname, '../../..');
const read = (p) => readFileSync(resolve(root, p), 'utf8');
const action = read('.github/actions/join-tailnet/action.yml');
const loops = read('.github/workflows/loops-health.yml');
const arm = read('.github/workflows/house-runner-arm.yml');

describe('a runner inside the house needs no tailnet key (DR-1904)', () => {
  it('the join door knocks on the NAS before it reaches for any key', () => {
    const inside = action.indexOf('- id: inside');
    const pick = action.indexOf('- id: pick');
    expect(inside).toBeGreaterThan(0);
    expect(inside).toBeLessThan(pick);
    expect(action.slice(inside, pick)).toMatch(/\/dev\/tcp\/\$NAS_IP\/22/);
  });

  it('a key is picked, joined and verified only when the runner is outside the house', () => {
    const after = action.slice(action.indexOf('- id: pick'));
    expect(after).toMatch(/- id: pick\n\s+if: steps\.inside\.outputs\.inside != 'true'/);
    expect(after).toMatch(/Verify the tailnet actually joined\n\s+if: steps\.inside\.outputs\.inside != 'true'/);
  });

  it('the stand-in for `tailscale status` knocks on the NAS and can fail', () => {
    const shim = action.slice(action.indexOf('command -v tailscale'), action.indexOf('- id: pick'));
    expect(shim).toMatch(/\/dev\/tcp\/\$NAS_IP\/22/);
    expect(shim).toMatch(/exit 1/);
  });

  it('the roads job carries no join and no tailnet key', () => {
    const roads = arm.slice(arm.indexOf('\n  roads:'), arm.indexOf('\n  arm:'));
    expect(roads).toMatch(/runs-on: house/);
    expect(roads).toMatch(/if: inputs\.roads/);
    expect(roads).not.toMatch(/TS_AUTHKEY|join-tailnet|TS_OAUTH/);
  });

  it('loops-health runs inside the house', () => {
    expect(loops).toMatch(/witness:\n\s+#[^\n]*DR-1904[^\n]*\n\s+runs-on: house/);
  });

  it('no line of the reader that runs on the NAS is two statements joined by a run of spaces', () => {
    const start = loops.indexOf("python3 - <<'PY'");
    const body = loops.slice(start, loops.indexOf('\n          PY', start)).split('\n');
    const joined = body.filter((l) => /\S {10,}\S/.test(l.trimStart()));
    expect(joined).toEqual([]);
  });
});
