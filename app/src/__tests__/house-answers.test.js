// Somebody outside asks whether the house still picks up its work (DR-2333).
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { expect, it } from 'vitest';
import { houseVerdict, houseWorkflows } from '../../../scripts/house-answers.mjs';

const now = Date.parse('2026-12-24T23:00:00Z');
const ago = (m) => new Date(now - m * 60000).toISOString();
const run = (status, made, moved = made) => ({ status, created_at: ago(made), updated_at: ago(moved) });

it('silent when work waits and nothing has been picked up', () => {
  expect(houseVerdict([run('queued', 50), run('completed', 120, 90)], now)).toEqual({ silent: true, waiting: 1, lastAnswerMinutes: 90 });
  expect(houseVerdict([run('queued', 50)], now).silent).toBe(true);
});
it('a long line is not silence while the house is still working through it', () => {
  expect(houseVerdict([run('queued', 80), run('in_progress', 60, 3)], now).silent).toBe(false);
  expect(houseVerdict([run('queued', 10)], now).silent).toBe(false);
  expect(houseVerdict([], now)).toEqual({ silent: false, waiting: 0, lastAnswerMinutes: null });
});
it('knows the house lanes, and is itself outside', () => {
  const lanes = houseWorkflows();
  expect(lanes).toEqual(expect.arrayContaining(['nas-health.yml', 'loops-health.yml', 'ops-queue-health.yml']));
  expect(lanes).not.toContain('house-runner-arm.yml');
  const wf = readFileSync(join(process.cwd(), '..', '.github', 'workflows', 'deploy-freshness.yml'), 'utf8');
  expect(wf).toMatch(/ {2}house:\n {4}runs-on: ubuntu-latest[\s\S]*house-answers\.mjs/);
});
