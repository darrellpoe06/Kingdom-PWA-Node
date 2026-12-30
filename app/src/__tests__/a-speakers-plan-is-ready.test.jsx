// @vitest-environment jsdom
// Anybody who speaks brings their lesson: written or uploaded, seen as the room will, changed, sent (DR-2549).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SpeakerPlans from '../components/SpeakerPlans.jsx';
import { cameToSpeak, lessonOf, partsOf, planPresentable, readPlanFile, readPptx, scripturesIn, speakerLink } from '../lib/speaker-plan.js';
import { buildSlideForScene, sceneScriptureRefs } from '../lib/presentable.js';
import { lessonLineup } from '../lib/lesson-lineup.js';
import { nameOf } from '../lib/word-lineup.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
const TYPED =
  '# Stand\nWe stand because He stood. Then we go.\nEphesians 6:13-14\n- Put it on\n- Stay\n\n# Walk\nPsalm 23 is where we go. In Acts 2 people heard.\nI Samuel 17:45';
const PREACHED = 'YOU WERE BUILT TO WIN\n\n1. Know who sent you\nThe Bible says in Exodus 3:14.\n\n2. Go anyway\nJoshua 1:9';

describe('the words become slides', () => {
  it('parts by # titles, by numbers, and by lines in capitals', () => {
    expect(partsOf(TYPED).map((p) => p.title)).toEqual(['Stand', 'Walk']);
    expect(partsOf(PREACHED).map((p) => p.title)).toEqual(['YOU WERE BUILT TO WIN', 'Know who sent you', 'Go anyway']);
    expect(lessonOf(PREACHED)).toMatchObject({ theme: 'YOU WERE BUILT TO WIN', parts: [{ title: 'Know who sent you' }, { title: 'Go anyway' }] });
    expect(planPresentable({ words: PREACHED }).scenes.map((x) => x.audience.title)).toEqual([
      'YOU WERE BUILT TO WIN',
      'Know who sent you',
      'Go anyway',
      'The Word we stood on',
    ]);
    expect(partsOf('Just one thought about grace. It is enough for today.').length).toBe(1);
    expect(partsOf('')).toEqual([]);
  });
  it('every scripture, and only scripture', () => {
    expect(scripturesIn(TYPED)).toEqual(['Ephesians 6:13-14', '1 Samuel 17:45']);
    expect(scripturesIn('Turn to Psalm 23.\nRead Psalm 23')).toEqual(['Psalms 23:1-6']);
    expect(scripturesIn('In Room 12, at 7:30')).toEqual([]);
  });
  it('lined up for The Word, in order, and all of them at the end', () => {
    const p = planPresentable({ id: '1', title: 'Stand', speaker: 'Guest', words: TYPED });
    expect(p.scenes.map((s) => s.audience.title)).toEqual(['Stand', 'Stand', 'Walk', 'The Word we stood on']);
    expect(p.scenes[1].audience).toMatchObject({ lead: 'We stand because He stood.', points: ['Put it on', 'Stay'] });
    expect(lessonLineup(p.scenes.map(sceneScriptureRefs)).map(nameOf)).toEqual(['Ephesians 6:13–14', '1 Samuel 17:45']);
    expect(buildSlideForScene(p.scenes, 3).refList).toEqual(['Ephesians 6:13-14', '1 Samuel 17:45']);
    // What the speaker wrote in full is on the notes, and never on the slide.
    expect(p.scenes[1].notes[0].body).toContain('Then we go.');
    expect(JSON.stringify(buildSlideForScene(p.scenes, 1))).not.toContain('Then we go.');
  });
});

describe('a file somebody sent', () => {
  const file = (name, text = 'x') => ({ name, type: '', text: async () => text, arrayBuffer: async () => new ArrayBuffer(4) });
  it('Word, PowerPoint, PDF and text, with headings kept', async () => {
    expect(
      await readPlanFile(file('My_plan.docx'), {
        docx: async () => [
          { kind: 'h', text: 'Stand' },
          { kind: 'p', text: 'John 3:16' },
        ],
      })
    ).toEqual({ ok: true, words: '# Stand\nJohn 3:16', title: 'My plan' });
    expect((await readPlanFile(file('a.pptx'), { pptx: async () => '# One' })).words).toBe('# One');
    expect((await readPlanFile(file('a.pdf'), { pdf: async () => ({ text: 'One' }) })).words).toBe('One');
    expect((await readPlanFile(file('a.txt', 'Hello'))).words).toBe('Hello');
  });
  it('says so when it cannot be read', async () => {
    for (const [f, deps] of [
      [file('a.key'), {}],
      [file('a.pdf'), { pdf: async () => ({ text: ' ' }) }],
      [
        file('a.pdf'),
        {
          pdf: async () => {
            throw new Error('x');
          },
        },
      ],
      [file('a.txt', 'x'.repeat(80001)), {}],
    ]) {
      const r = await readPlanFile(f, deps);
      expect(r.ok).toBe(false);
      expect(r.reason).toMatch(/paste/i);
    }
    expect(await readPptx(new ArrayBuffer(8))).toBe('');
  });
});

describe('on the page', () => {
  let el;
  let root;
  let io;
  let kept;
  const button = (t) => [...el.querySelectorAll('button')].find((b) => b.textContent.trim() === t);
  const press = async (t) => {
    expect(button(t), t).toBeTruthy();
    await act(async () => button(t).click());
    await act(async () => {});
  };
  const type = async (box, v) =>
    act(async () => {
      Object.getOwnPropertyDescriptor(Object.getPrototypeOf(box), 'value').set.call(box, v);
      box.dispatchEvent(new Event('input', { bubbles: true }));
    });
  const show = async (props) => {
    await act(async () => root.render(<SpeakerPlans io={io} {...props} />));
    await act(async () => {});
  };
  beforeEach(() => {
    window.localStorage.clear();
    window.history.replaceState({}, '', '/lovecorner/app/?view=church&sub=pulpit');
    kept = [];
    io = {
      here: vi.fn(async () => ({ ok: true, data: { runs: false, mine: kept, sent: [] } })),
      keep: vi.fn(async (p, send) => {
        const row = { ...p, id: 'p1', sent: send ? '2026-12-30T10:00:00Z' : null };
        kept = [row];
        return { ok: true, data: row };
      }),
      remove: vi.fn(async () => ({ ok: true })),
    };
    el = document.body.appendChild(document.createElement('div'));
    root = createRoot(el);
  });
  afterEach(async () => {
    await act(async () => root.unmount());
    el.remove();
  });

  it('from the link it opens ready to write, before signing in, and nothing written is lost', async () => {
    window.history.replaceState({}, '', new URL(speakerLink()).search);
    await show({ signedIn: false });
    expect(el.textContent).toContain('Welcome. Put your lesson in here');
    await type(el.querySelector('textarea'), TYPED);
    expect(el.querySelector('[data-testid=speaker-counts]').textContent).toBe('2 parts, 2 scriptures lined up.');
    await press('Keep it');
    expect(io.keep).not.toHaveBeenCalled();
    await act(async () => root.unmount());
    root = createRoot(el);
    window.history.replaceState({}, '', '/lovecorner/app/?view=church&sub=pulpit');
    await show({ signedIn: true });
    expect(el.querySelector('textarea').value).toBe(TYPED);
    await press('Send it to the church');
    expect(io.keep.mock.calls[0][1]).toBe(true);
    expect(el.textContent).toContain('Sent. It will be waiting');
    expect(cameToSpeak()).toBe(false);
  });

  it('an upload is added under what is there, and never over it', async () => {
    await show({ signedIn: true, read: async () => ({ ok: true, words: '# Two', title: 'Plan' }) });
    await press('Write or upload a lesson');
    await type(el.querySelector('textarea'), '# One');
    const f = el.querySelector('input[type=file]');
    Object.defineProperty(f, 'files', { value: [{ name: 'Plan.docx' }] });
    await act(async () => f.dispatchEvent(new Event('change', { bubbles: true })));
    await act(async () => {});
    expect(el.querySelector('textarea').value).toBe('# One\n\n# Two');
  });

  it('a change after sending goes to the church too, and a failed save says so and keeps the words', async () => {
    kept = [{ id: 'p1', title: 'Stand', speaker: 'G', day: null, words: '# A', sent: '2026-12-30T10:00:00Z' }];
    await show({ signedIn: true });
    await press('Change it');
    await type(el.querySelector('textarea'), '# A\nMore');
    io.keep.mockResolvedValueOnce({ ok: false, reason: 'offline' });
    await press('Keep it');
    expect(el.textContent).toContain('It is still on this phone');
    expect(JSON.parse(window.localStorage.getItem('poetech.speaker-plan.held')).words).toBe('# A\nMore');
    await press('Keep it');
    expect(io.keep.mock.calls.at(-1)[1]).toBe(true);
    await press('Delete it');
    expect(io.remove).not.toHaveBeenCalled();
  });

  it('the wall’s people see what was sent and can send the link; others do not', async () => {
    io.here = async () => ({
      ok: true,
      data: { runs: true, mine: [], sent: [{ id: 's1', title: 'Built to win', speaker: 'Guest', day: '2027-01-03', words: PREACHED, sent: 'x' }] },
    });
    await show({ signedIn: true });
    expect(el.textContent).toContain('Sent by speakers: 1');
    expect(button('Send a speaker the link')).toBeTruthy();
    expect(button('Present it')).toBeTruthy();
    expect(button('Change it')).toBeFalsy();
  });
  it('a member is not offered the link to send', async () => {
    await show({ signedIn: true });
    expect(button('Send a speaker the link')).toBeFalsy();
  });
});
