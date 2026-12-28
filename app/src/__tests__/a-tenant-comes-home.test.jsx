// A tenant who was written down gets in, and the Install steps can be read (DR-2498).
// @vitest-environment jsdom
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { keepOnScreen, EDGE } from '../lib/use-on-screen.js';
import { installSteps } from '../lib/install-help.js';

const sql = readFileSync(new URL('../../../infra/supabase/migrations-auto/0433-a-tenant-we-wrote-down-is-let-in.sql', import.meta.url), 'utf8');

describe('a box under a button stays on the screen', () => {
  const at = (o) => {
    const p = { buttonLeft: 16, buttonRight: 120, width: 288, screen: 393, ...o };
    const left = p.buttonLeft + keepOnScreen(p);
    return [left, left + p.width];
  };
  it('her phone: the button at the left', () => expect(at({})).toEqual([EDGE, 296]));
  it('a header button at the right keeps its right edge', () => expect(at({ buttonLeft: 280, buttonRight: 385 })).toEqual([97, 385]));
  it('on every width and place, both edges show', () => {
    for (const screen of [320, 360, 393, 768, 1280])
      for (let b = 0; b <= screen - 100; b += 20)
        for (const right of [true, false]) {
          const [l, r] = at({ screen, buttonLeft: b, buttonRight: b + 100, right });
          expect(l).toBeGreaterThanOrEqual(EDGE);
          expect(r).toBeLessThanOrEqual(screen - EDGE);
        }
  });
  it('no box hangs from a right edge unmeasured in these two', () => {
    for (const f of ['InstallAppButton', 'ReportActions']) {
      const src = readFileSync(new URL(`../components/${f}.jsx`, import.meta.url), 'utf8');
      expect(src).toContain('useOnScreen(');
      expect(src).not.toMatch(/absolute[^"]*right-0/);
    }
  });
});

describe('the iPhone steps', () => {
  const { steps } = installSteps('ios', false, 'Poe Properties');
  it('say where Share is now, name the app they are in, and that it is not needed', () => {
    expect(steps.join(' ')).toMatch(/three dots/);
    expect(steps.join(' ')).toContain('Poe Properties now opens');
    expect(steps.join(' ')).not.toContain('PoeTech');
    expect(steps.at(-1)).toMatch(/do not have to/);
  });
});

describe('what an owner wrote on the home is the invitation', () => {
  it('every sign-in asks for it, and only the database may', () => {
    expect(sql).toContain('n_tenancy := n_tenancy + public.come_home(uid, mine)');
    expect(sql).toMatch(/REVOKE ALL ON FUNCTION public\.come_home\(uuid, text\[\]\) FROM PUBLIC, anon, authenticated/);
  });
  it('the owners are told, and never with the address itself', () =>
    expect(sql).not.toMatch(/VALUES \(t\.instance_id, 'managers'[^;]*(tenant_email|tenant_phone)/));
});
