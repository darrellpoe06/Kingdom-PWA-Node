// DR-2530: a service is planned ahead for the church's wall, watched before the day, and goes up on time. Made-up service.
import { describe, it, expect, beforeEach, vi } from 'vitest';

vi.mock('../lib/supabase.js', () => ({ default: {}, supabase: {} }));
import { dueNext, partsFrom, picturesOf, runTo, sameLines, sceneAt, stepFrom, timed } from '../lib/church-wall-plan.js';
import { keepPlan, keptPlan } from '../lib/church-wall-kept.js';

const START = Date.parse('2027-01-01T04:30:00Z');
const MIN = 60000;
const plan = {
  starts_at: new Date(START).toISOString(),
  parts: [
    { id: 'one', title: 'Welcome', minutes: 10, goes: 'press', scene: { kind: 'welcome' } },
    { id: 'two', title: 'Praise', minutes: 20, goes: 'after', scene: { kind: 'video', video: 'abc', from: 5 } },
    { id: 'three', title: 'Testimony', minutes: 15, goes: 'press', scene: null },
    { id: 'four', title: 'Countdown', minutes: 5, goes: 'time', scene: { kind: 'picture', piece: 'p1' } },
  ],
};
beforeEach(() => window.localStorage.clear());

describe('a service planned ahead', () => {
  it('each part has its moment', () => expect(timed(plan).map((p) => (p.at - START) / MIN)).toEqual([0, 10, 30, 45]));

  it('a part goes up by itself when the one before is done, or at its own time; a pressed one waits; a hold stops all of it', () => {
    expect(dueNext(plan, { part: 'one', since: START })).toMatchObject({ part: 'two', at: START + 10 * MIN });
    // Started five minutes late: "after" follows the real start, "at its time" does not.
    expect(dueNext(plan, { part: 'one', since: START + 5 * MIN }).at).toBe(START + 15 * MIN);
    expect(dueNext(plan, { part: 'two', since: START + 10 * MIN })).toMatchObject({ part: 'four', at: START + 45 * MIN });
    expect(dueNext(plan, { part: 'one', since: START, held: true })).toBe(null);
    expect(dueNext(plan, { part: 'four', since: START })).toBe(null);
  });

  it('with the internet away the wall goes on by itself, and stops where a person is needed', () => {
    expect(runTo(plan, { part: 'one', since: START }, START + 12 * MIN).part).toBe('two');
    expect(runTo(plan, { part: 'one', since: START }, START + 44 * MIN).part).toBe('two');
    expect(runTo(plan, { part: 'one', since: START }, START + 46 * MIN).part).toBe('four');
  });

  it('a part with nothing chosen leaves up what was there; a video starts when its part does', () => {
    expect(sceneAt(plan, { part: 'three', since: START })).toMatchObject({ kind: 'video', playing: true, from: 5, since: START });
    expect(sceneAt({ parts: [{ id: 'a', scene: null }] }, { part: 'a' })).toEqual({ kind: 'welcome' });
    expect([stepFrom(plan, 'one', 1), stepFrom(plan, 'one', -1), stepFrom(plan, 'four', 1)]).toEqual(['two', null, null]);
  });

  it('the Order of Service becomes the plan, and what was chosen for a line stays with it when the order changes', () => {
    const lines = [
      { id: 'a', sortOrder: 1, title: 'Prayer', plannedMinutes: 5 },
      { id: 'b', sortOrder: 2, title: 'Choir', plannedMinutes: 12 },
    ];
    const made = partsFrom(lines);
    expect(made.map((p) => [p.title, p.minutes, p.goes])).toEqual([
      ['Prayer', 5, 'press'],
      ['Choir', 12, 'press'],
    ]);
    const chosen = [{ ...made[0], scene: { kind: 'words', title: 'Pray' } }, { id: 'mine', title: 'My own', minutes: 1 }, made[1]];
    const next = partsFrom([{ ...lines[1], sortOrder: 0 }, lines[0], { id: 'c', sortOrder: 3, title: 'Offering', plannedMinutes: 8 }], chosen);
    expect(next.find((p) => p.line === 'a').scene.title).toBe('Pray');
    expect(next.map((p) => p.title)).toEqual(['Choir', 'Prayer', 'My own', 'Offering']);
    expect(sameLines(next, chosen)).toBe(false);
  });

  it('the wall computer keeps the plan and knows which pictures to fetch before the day', () => {
    expect(picturesOf(plan)).toEqual(['piece:p1']);
    keepPlan(plan);
    expect(keptPlan().parts).toHaveLength(4);
  });
});
