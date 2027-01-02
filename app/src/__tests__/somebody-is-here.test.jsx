// An update never lands on somebody in a lesson or a test, and a restart that did is counted (DR-2697).
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
vi.mock('../lib/supabase.js', () => ({ default: { rpc: vi.fn(async () => ({ data: null })) }, supabase: {} }));
import StudyQuiz from '../components/learn-studio/StudyQuiz.jsx';
import { QuizBlock } from '../components/ChurchLearn.jsx';
import { holdIntake, intakeHeld, intakeKinds, resetIntakeForTests } from '../lib/intake-guard.js';
import { watchLiveBuild } from '../lib/sw-update.js';
import { LESSON_LEFT_MS, beHere, kpiSummary, readKpi, restarting, wasItTakenAway } from '../lib/somebody-here.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const questions = [0, 1, 2].map((i) => ({ q: `Question ${i}`, options: ['a', 'b'], answer: 0, explain: 'why' }));
const lesson = { id: 'made-up', quiz: { passPct: 60, questions } };
const mount = async (el) => {
  const box = document.body.appendChild(document.createElement('div'));
  const root = createRoot(box);
  await act(async () => root.render(el));
  return { box, done: () => act(async () => root.unmount()) };
};
const tap = (box, id) => act(async () => box.querySelector(`[data-testid="${id}"]`).click());
/** The ten-minute look at the server, finding a newer version, and the eight seconds after it. */
const serverIsAhead = async () => {
  const w = { location: { reload: vi.fn() }, sessionStorage: window.sessionStorage, dispatchEvent: () => {}, document: { visibilityState: 'visible' } };
  const timers = [];
  watchLiveBuild(null, w, {
    buildSha: 'old0001',
    fetchImpl: async () => ({ ok: true, json: async () => ({ sha: 'new0001' }) }),
    setTimeout: (fn) => timers.push(fn),
    setInterval: () => 0,
  });
  await new Promise((r) => {
    setTimeout(r, 5);
  });
  timers.splice(0).forEach((fn) => fn());
  return { reloads: w.location.reload, run: () => timers.splice(0).forEach((fn) => fn()) };
};

beforeEach(() => {
  resetIntakeForTests();
  sessionStorage.clear();
  localStorage.clear();
});
afterEach(() => vi.useRealTimers());

describe('an update waits for somebody', () => {
  it('PROVEN TO CATCH: two of three answered, and the newer version waits until the test is finished', async () => {
    const { box, done } = await mount(<StudyQuiz lesson={lesson} />);
    expect(intakeHeld()).toBe(false);
    await tap(box, 'le-quiz-0-0');
    await tap(box, 'le-quiz-1-1');
    expect(intakeKinds()).toEqual(['test']);
    const { reloads, run } = await serverIsAhead();
    run();
    expect(reloads).not.toHaveBeenCalled();
    await tap(box, 'le-quiz-2-0');
    expect(intakeHeld()).toBe(false);
    run();
    expect(reloads).toHaveBeenCalledTimes(1);
    await done();
  });
  it('PROVEN TO CATCH: the look at the server asks about every sign, not only a reading', async () => {
    for (const kind of ['use', 'typing', 'recording', 'dictation', 'lesson', 'test', 'reading']) {
      resetIntakeForTests();
      holdIntake(kind);
      const { reloads } = await serverIsAhead();
      expect(reloads, kind).not.toHaveBeenCalled();
    }
    resetIntakeForTests();
    expect((await serverIsAhead()).reloads).toHaveBeenCalledTimes(1);
  });
  it('a test waits with no end; a lesson lets go half an hour after the last touch, never while it is read aloud', () => {
    vi.useFakeTimers();
    const leave = beHere('test', { id: 't', answered: 9, of: 10 });
    vi.advanceTimersByTime(12 * 3600 * 1000);
    expect(intakeKinds()).toEqual(['test']);
    leave();
    let aloud = true;
    const close = beHere('lesson', { id: 'l' }, { leftMs: LESSON_LEFT_MS, speaking: () => aloud });
    vi.advanceTimersByTime(LESSON_LEFT_MS - 1000);
    window.dispatchEvent(new Event('scroll'));
    vi.advanceTimersByTime(LESSON_LEFT_MS - 1000);
    expect(intakeHeld()).toBe(true);
    vi.advanceTimersByTime(3 * LESSON_LEFT_MS);
    expect(intakeHeld()).toBe(true);
    aloud = false;
    vi.advanceTimersByTime(LESSON_LEFT_MS + 1000);
    expect(intakeHeld()).toBe(false);
    window.dispatchEvent(new Event('pointerdown'));
    expect(intakeHeld()).toBe(true);
    close();
    expect(intakeHeld()).toBe(false);
  });
});

describe('if it is taken away all the same', () => {
  it('the answers are still there, in both tests, and a finished one starts clean', async () => {
    let s = await mount(<StudyQuiz lesson={lesson} />);
    await tap(s.box, 'le-quiz-0-0');
    await tap(s.box, 'le-quiz-1-1');
    const kept = { ...sessionStorage };
    await s.done();
    Object.entries(kept).forEach(([k, v]) => sessionStorage.setItem(k, v));
    s = await mount(<StudyQuiz lesson={lesson} />);
    expect(s.box.querySelector('[data-testid="le-quiz-1-1"]').getAttribute('aria-pressed')).toBe('true');
    await tap(s.box, 'le-quiz-2-0');
    await s.done();
    s = await mount(<StudyQuiz lesson={lesson} />);
    expect(s.box.querySelector('[aria-pressed="true"]')).toBeNull();
    await s.done();

    s = await mount(<QuizBlock module={lesson} />);
    await act(async () => s.box.querySelector('input').click());
    expect(intakeKinds()).toContain('test');
    await s.done();
    s = await mount(<QuizBlock module={lesson} />);
    expect(s.box.querySelector('input').checked).toBe(true);
    await s.done();
  });
  it('it is counted once, said with where and why, and told to whoever runs the app', () => {
    beHere('lesson', { id: 'l' });
    beHere('test', { id: 't', answered: 9, of: 10 });
    restarting('the app restarted for a new version');
    const tell = vi.fn();
    expect(wasItTakenAway({ tell, own: true })).toMatchObject({ in: 'test', answered: 9, of: 10, why: 'the app restarted for a new version' });
    expect(tell).toHaveBeenCalledWith('Restarted during a test');
    expect(wasItTakenAway({ tell })).toBeNull();
    expect(kpiSummary(readKpi())).toMatchObject({ cut: 1, day: 1, status: 'problem' });
  });
  it('a refresh the person asked for, a lesson closed, and a note from long ago are not counted', () => {
    beHere('lesson', { id: 'l' });
    expect(wasItTakenAway({ own: true })).toBeNull();
    beHere('lesson', { id: 'l' })();
    sessionStorage.setItem('poetech:somebody-here', JSON.stringify({ in: 'lesson', id: 'l', at: Date.now() - 3600e3 }));
    expect(wasItTakenAway()).toBeNull();
    expect(kpiSummary(readKpi())).toMatchObject({ cut: 0, status: 'good' });
  });
});
