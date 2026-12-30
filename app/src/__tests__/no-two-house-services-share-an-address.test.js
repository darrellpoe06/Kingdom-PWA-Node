// @vitest-environment node
// DR-2349: the cameras and the house's own voice were both given 8773, so the camera door answered
// for the voice and the voice road called itself ready. One address, one service.
import { describe, it, expect } from 'vitest';
import { readdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';

const INFRA = join(__dirname, '..', '..', '..', 'infra');
/** { address: [the services whose installer or unit starts there] } */
export function addresses(read) {
  const by = {};
  for (const [name, text] of read) {
    const at = [...text.matchAll(/^PORT="?(?:\$\{\w+:-)?(\d{4})|--port (\d{4})\b/gm)].map((m) => m[1] || m[2]);
    for (const p of new Set(at)) (by[p] ||= []).push(name);
  }
  return by;
}
const shared = (by) => Object.entries(by).filter(([, names]) => new Set(names).size > 1);

describe('one address, one service', () => {
  it('no two services installed at the house start at the same address', () => {
    const read = readdirSync(INFRA)
      .filter((d) => existsSync(join(INFRA, d, 'install.sh')))
      .map((d) => [
        d,
        readdirSync(join(INFRA, d))
          .filter((f) => f === 'install.sh' || f.endsWith('.service'))
          .map((f) => readFileSync(join(INFRA, d, f), 'utf8'))
          .join('\n'),
      ]);
    const by = addresses(read);
    expect(Object.keys(by).length).toBeGreaterThan(8);
    expect(shared(by)).toEqual([]);
  });
  it('PROVEN TO CATCH: the two that shared one', () => {
    expect(
      shared(
        addresses([
          ['nas-cameras', 'PORT=8773\n'],
          ['nas-voice-clone', 'X=1\nPORT=8773\n'],
        ])
      )
    ).toEqual([['8773', ['nas-cameras', 'nas-voice-clone']]]);
  });
});
