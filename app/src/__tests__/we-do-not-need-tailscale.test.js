// @vitest-environment node
// =============================================================================
// we do not need Tailscale: a tailnet key is never Darrell's to mint (DR-1828)
// =============================================================================
// Darrell, 2026-12-08: "Why do we keep thinking we need Tailscale?!!!!!!!!!!!!!!"
//
// Because our own text kept saying so after DR-1360 (2026-11-06) had already
// turned the roads around: the NAS initiates every road, so nothing outside the
// house has to reach in. The hand-asked-for-a-nas-value check let a key request
// through whenever a failing run was cited, and that is exactly what this agent
// did twice on 2026-12-08. The sentences below are the ones actually sent.
// Measured the same day: run 48172344874's join failed ("API key does not
// exist") and that run still counted all 120 waiting rows over the public road.
// =============================================================================
import { describe, it, expect } from 'vitest';
import { askedForTailnetKey, checkAriIntegrity } from '../lib/ari-integrity-guard.js';

describe('PROVEN TO CATCH: the sentences sent on 2026-12-08', () => {
  for (const line of [
    'The one thing only you can do is mint a fresh Tailscale key (Reusable + Ephemeral).',
    'Minting a key in your Tailscale account is a value only you hold, which is a narrow exception to doing the work myself.',
    'Either of these works: a Tailscale OAuth client (TS_OAUTH_CLIENT_ID plus secret), or a fresh Reusable + Ephemeral auth key saved as TS_AUTHKEY.',
  ])
    it(`blocks: ${line.slice(0, 54)}...`, () => {
      expect(askedForTailnetKey(line).ok).toBe(false);
      expect(checkAriIntegrity(line).problems.join(' ')).toMatch(/asked-for-a-tailnet-key/);
    });

  it('blocks it even with a failing run cited: the evidence rule no longer opens this door', () => {
    const t =
      'Dispatched lesson-builder-health; run 46558698709 came back conclusion: failure with exit 1 on the tailnet join, so the TS_AUTHKEY is expired and only Darrell can mint it.';
    expect(askedForTailnetKey(t).ok).toBe(false);
    expect(checkAriIntegrity(t).ok).toBe(false);
  });
});

describe('it leaves the plain report of a road alone', () => {
  for (const line of [
    'The deploy walks the tailnet with TS_AUTHKEY and NAS_SSH_KEY.',
    'Run 48172344874: the tailnet join failed, and the census counted 120 rows over the public road.',
    'Whether a drifted verse may be repaired from the corpus is a decision only Darrell can make.',
  ])
    it(`passes: ${line.slice(0, 54)}...`, () => {
      expect(askedForTailnetKey(line).ok).toBe(true);
    });
});

describe('the join step no longer tells its reader to mint a key', () => {
  it('its failure text points at the published road', async () => {
    const { readFileSync } = await import('node:fs');
    const { join } = await import('node:path');
    const action = readFileSync(join(process.cwd(), '..', '.github/actions/join-tailnet/action.yml'), 'utf8');
    expect(action).not.toMatch(/mint a fresh Reusable/i);
    expect(action).toMatch(/DR-1828/);
  });
});
