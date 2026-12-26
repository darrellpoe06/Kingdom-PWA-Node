// The house clock that sends the owners' reminders was turned away with the wrong key (DR-2403)
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { execFileSync } from 'node:child_process';

const WF = readFileSync(resolve(__dirname, '../../../.github/workflows/site-health.yml'), 'utf8');
const line = WF.split('\n').find((l) => l.includes('rpc/run_property_reminders')) || '';

describe('the reminder clock', () => {
  it('asks with the key the served app carries, never the stored one that is refused', () => {
    expect(line).toContain('served-anon-key.py');
    expect(line).toContain('apikey: $SOV_ANON');
    expect(line, 'PROVEN TO CATCH: this is the key that was turned away').not.toMatch(/\$SB_ANON/);
    expect(WF.indexOf('uses: actions/checkout')).toBeLessThan(WF.indexOf('served-anon-key.py'));
  });
  it('says so when the answer is not a count, and rings only after it asked', () => {
    expect(line).toContain('::error::the reminder clock was turned away');
    expect(line.indexOf('run_property_reminders')).toBeLessThan(line.indexOf('api/rental-alert'));
  });
  it('the order check on the same road uses the same key', () => {
    const at = WF.indexOf('selfcheck() {');
    expect(WF.slice(at, at + 500)).toContain('apikey: ${SOV_ANON:-$SB_ANON}');
    // PROVEN TO CATCH: the database answers {"ok": true}, with a space, and a pass read as not measured.
    const fix = /sed '([^']+)'/.exec(WF.slice(at, at + 700))[1];
    expect(execFileSync('sed', [fix], { input: '{"ok": true, "stage": "capture"}' }).toString()).toBe('{"ok":true, "stage":"capture"}');
  });
});
