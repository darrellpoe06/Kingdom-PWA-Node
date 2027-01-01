// @vitest-environment jsdom
// Anybody who speaks brings their lesson: written or uploaded, seen as the room will, changed, sent (DR-2549).
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import SpeakerPlans from '../components/SpeakerPlans.jsx';
import {
  addTo,
  cameToSpeak,
  lessonOf,
  partsOf,
  planPresentable,
  readDocxPlan,
  readPlanFile,
  readPptx,
  scripturesIn,
  speakerLink,
  playsLike,
  withoutFilm,
} from '../lib/speaker-plan.js';
import { plays, sendSpeakerFilm } from '../lib/speaker-films.js';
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
        docx: async (b) =>
          readDocxPlan(b, {
            docx: async () => [
              { kind: 'h', text: 'Stand' },
              { kind: 'p', text: 'John 3:16' },
            ],
          }),
      })
    ).toEqual({ ok: true, words: '# Stand\nJohn 3:16', title: 'My plan' });
    expect((await readPlanFile(file('a.pptx'), { pptx: async () => ({ words: '# One' }) })).words).toBe('# One');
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
    expect((await readPptx(new ArrayBuffer(8))).words).toBe('');
  });
});

/** A real zip, stored and not squeezed, the way Word and PowerPoint lay theirs out. */
function zip(files) {
  const enc = new TextEncoder();
  const out = [];
  const dir = [];
  let at = 0;
  const head = (sig, rest) => {
    const b = new Uint8Array(4 + rest.reduce((n, [w]) => n + w, 0));
    const v = new DataView(b.buffer);
    v.setUint32(0, sig, true);
    let o = 4;
    for (const [w, x] of rest) {
      if (w === 2) v.setUint16(o, x, true);
      else v.setUint32(o, x, true);
      o += w;
    }
    return b;
  };
  for (const [name, data] of Object.entries(files)) {
    const n = enc.encode(name);
    const d = typeof data === 'string' ? enc.encode(data) : data;
    const same = [
      [2, 0],
      [2, 0],
      [2, 0],
      [2, 0],
      [4, 0],
      [4, d.length],
      [4, d.length],
      [2, n.length],
      [2, 0],
    ];
    dir.push(head(0x02014b50, [[2, 20], [2, 20], ...same.slice(0), [2, 0], [2, 0], [2, 0], [4, 0], [4, at]]), n);
    const h = head(0x04034b50, [[2, 20], ...same.slice(0)]);
    out.push(h, n, d);
    at += h.length + n.length + d.length;
  }
  const size = dir.reduce((n, b) => n + b.length, 0);
  const all = [
    ...out,
    ...dir,
    head(0x06054b50, [
      [2, 0],
      [2, 0],
      [2, Object.keys(files).length],
      [2, Object.keys(files).length],
      [4, size],
      [4, at],
      [2, 0],
    ]),
  ];
  const whole = new Uint8Array(all.reduce((n, b) => n + b.length, 0));
  let o = 0;
  for (const b of all) {
    whole.set(b, o);
    o += b.length;
  }
  return whole.buffer;
}
const ready = async (blob) => `data:${blob.type};n=${blob.size}`;
const slide = (words, pics = []) =>
  `<p:sld xmlns:p="p" xmlns:a="a" xmlns:r="r">${words.map((w) => `<a:p><a:r><a:t>${w}</a:t></a:r></a:p>`).join('')}${pics.map((i) => `<a:blip r:embed="${i}"/>`).join('')}</p:sld>`;
const rels = (list, up = '../') =>
  `<Relationships>${list.map(([id, f]) => `<Relationship Id="${id}" Type="http://x/relationships/image" Target="${up}media/${f}"/>`).join('')}</Relationships>`;

describe('nothing they wrote is lost on the way to the screen (DR-2660)', () => {
  it('a PowerPoint brings its pictures, each on the slide it was on, and says which did not come', async () => {
    const file = zip({
      'ppt/slides/slide1.xml': slide(['Stand', 'Put it on'], ['rId2']),
      'ppt/slides/_rels/slide1.xml.rels': rels([['rId2', 'a.png']]),
      'ppt/slides/slide2.xml': slide([], ['rId1']),
      'ppt/slides/_rels/slide2.xml.rels': rels([['rId1', 'b.jpeg']]),
      'ppt/slides/slide3.xml': slide(['Walk'], ['rId1']),
      'ppt/slides/_rels/slide3.xml.rels': rels([['rId1', 'old.emf']]),
      'ppt/media/a.png': new Uint8Array(11),
      'ppt/media/b.jpeg': new Uint8Array(22),
      'ppt/media/old.emf': new Uint8Array(33),
    });
    const got = await readPptx(file, DOMParser, ready);
    expect(got.words).toBe('# Stand\n- Put it on\n[Picture 1]\n\n# Slide 2\n[Picture 2]\n\n# Walk');
    expect(got.pictures).toEqual(['data:image/png;n=11', 'data:image/jpeg;n=22']);
    expect(got.missed).toBe(1);
    const p = planPresentable({ title: 'T', ...got });
    expect(p.scenes.map((x) => x.audience.picture || '')).toEqual(['', 'data:image/png;n=11', 'data:image/jpeg;n=22', '']);
    expect(buildSlideForScene(p.scenes, 1)).toMatchObject({ title: 'Stand', points: ['Put it on'], picture: 'data:image/png;n=11' });
    const read = await readPlanFile({ name: 'a.pptx', arrayBuffer: async () => file }, { pptx: (b) => readPptx(b, DOMParser, ready) });
    expect(read).toMatchObject({ ok: true, note: 'One picture could not be brought in. Add it with “Add a picture”.' });
  });
  it('a Word file brings its pictures, under the words they stood under', async () => {
    const para = (t, id) => `<w:p>${t ? `<w:r><w:t>${t}</w:t></w:r>` : ''}${id ? `<a:blip r:embed="${id}"/>` : ''}</w:p>`;
    const file = zip({
      'word/document.xml': `<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main" xmlns:a="a" xmlns:r="r"><w:body>${para('First')}${para('', 'rId7')}${para('Second')}</w:body></w:document>`,
      'word/_rels/document.xml.rels': rels([['rId7', 'c.jpg']], ''),
      'word/media/c.jpg': new Uint8Array(9),
    });
    const got = await readDocxPlan(file, { Parser: DOMParser, ready });
    expect(got.words.replace(/\n+/g, '\n')).toBe('First\n[Picture 1]\nSecond');
    expect(got.pictures).toEqual(['data:image/jpeg;n=9']);
  });
  it('all nine points are shown, and a long one too', () => {
    const points = Array.from({ length: 9 }, (_, i) => (i === 7 ? `Long ${'word '.repeat(50)}`.trim() : `Point ${i + 1}`));
    const p = planPresentable({ title: 'T', words: `# Stand\n${points.map((x) => `- ${x}`).join('\n')}` });
    expect(p.scenes.flatMap((x) => x.audience.points || [])).toEqual(points);
    expect(p.scenes.map((x) => x.indexLabel)).toEqual(['Opening', 'Part 1 of 1, slide 1 of 2', 'Part 1 of 1, slide 2 of 2']);
    expect(p.kept).toBe(0);
  });
  it('a lesson typed as one long block is many slides; what stays with the speaker is counted; every word can be shown', () => {
    const long = Array.from({ length: 23 }, (_, i) => `This is sentence ${i + 1}${i === 17 ? ' from John 3:16' : ''}.`);
    const main = planPresentable({ title: 'T', words: long.join(' ') });
    expect(main.scenes.filter((x) => x.id.startsWith('part')).map((x) => x.audience.lead)).toEqual([0, 5, 10, 15, 20].map((i) => long[i]));
    expect(main.kept).toBe(18);
    expect(main.scenes.find((x) => x.id === 'part-1-4').audience.railRefs).toEqual(['John 3:16']);
    expect(main.scenes[1].notes[0].body).toBe(long.join(' '));
    const every = planPresentable({ title: 'T', words: long.join(' '), every: true });
    expect(every.scenes.filter((x) => x.id.startsWith('part')).flatMap((x) => [x.audience.lead, ...(x.audience.points || [])])).toEqual(long);
    expect(every.kept).toBe(0);
  });
  it('a photo of a page is read; one with no words is a picture; an older file says what to do', async () => {
    const pic = { name: 'p.jpg', type: 'image/jpeg', size: 5 };
    const io = { ready, token: () => '' };
    expect(await readPlanFile(pic, { ...io, photo: async () => ({ ok: true, text: '# Stand\nJohn 3:16' }) })).toMatchObject({
      ok: true,
      words: '# Stand\nJohn 3:16',
      note: expect.stringMatching(/Check them/),
    });
    expect(await readPlanFile(pic, { ...io, photo: async () => ({ ok: false, text: '' }) })).toMatchObject({
      ok: true,
      words: '[Picture 1]',
      pictures: ['data:image/jpeg;n=5'],
    });
    expect((await readPlanFile({ name: 'old.doc', type: '' })).reason).toMatch(/Save As, choose \.docx/);
    expect((await readPlanFile({ name: 'old.ppt', type: '' })).reason).toMatch(/choose \.pptx/);
    const pdf = await readPlanFile({ name: 'a.pdf', type: '' }, { pdf: async () => ({ text: 'One', truncated: true, pages: 120 }) });
    expect(pdf.note).toBe('Only the first 80 of its 120 pages were read.');
  });
  it('a second file’s pictures are numbered after the first’s', () => {
    const a = addTo({ title: '', words: '' }, { words: '# A\n[Picture 1]', pictures: ['x'] });
    expect(addTo(a, { words: '# B\n[Picture 1]', pictures: ['y'] })).toMatchObject({ words: '# A\n[Picture 1]\n\n# B\n[Picture 2]', pictures: ['x', 'y'] });
  });
});

describe('the file he tried at 3:24 PM, and the videos he asked for (DR-2660)', () => {
  const HIS = [
    '# Smartphone Basics',
    'Welcome.',
    '# Smartphone Basics: Dictating a Text Message',
    'History of Voice-to-Text (5 Key Points)',
    '1952: Bell Labs developed Audrey, the first speech recognition system that could recognize spoken numbers.',
    '1990s: Software like Dragon NaturallySpeaking brought voice dictation to personal computers.',
    'Why Was It Created?',
    'Voice dictation was created to help people write without typing, and to make it faster.',
  ].join('\n');
  it('a heading is a heading, and never run into a sentence or set down as a point', () => {
    const p = planPresentable({ title: 'T', words: HIS });
    const slides = p.scenes.filter((x) => x.id.startsWith('part')).map((x) => [x.audience.title, x.audience.lead, x.audience.points]);
    expect(slides[1]).toEqual([
      'Smartphone Basics: Dictating a Text Message',
      'History of Voice-to-Text (5 Key Points)',
      [
        '1952: Bell Labs developed Audrey, the first speech recognition system that could recognize spoken numbers.',
        '1990s: Software like Dragon NaturallySpeaking brought voice dictation to personal computers.',
      ],
    ]);
    expect(slides[2][0]).toBe('Why Was It Created?');
    expect(p.kept).toBe(0);
  });
  it('a line that was only wrapped is still one sentence', () => {
    expect(planPresentable({ title: 'T', words: '# A\nWe stand because\nhe stood before us' }).scenes[1].audience.lead).toBe(
      'We stand because he stood before us'
    );
  });
  const films = [
    { id: 'a', name: 'Clip', src: 'blob:a' },
    { id: 'b', name: 'Loop', src: 'blob:b' },
    { id: 'c', name: 'Song', src: 'blob:c', sound: true },
  ];
  it('a video has its own slide, or plays behind the words; a sound plays with them', () => {
    const words = '# One\nStand up.\n[Video 1: over and over, no sound]\n\n# Two\n- Go\n[Video 2: behind the words]\n\n# Three\nSing.\n[Sound 3]';
    const p = planPresentable({ title: 'T', words, films });
    expect(p.scenes.slice(1, 5).map((x) => [x.audience.title, x.audience.lead, x.audience.film?.src, x.audience.film?.behind])).toEqual([
      ['One', 'Stand up.', undefined, undefined],
      ['One', '', 'blob:a', false],
      ['Two', '', 'blob:b', true],
      ['Three', 'Sing.', 'blob:c', false],
    ]);
    expect(buildSlideForScene(p.scenes, 2).film).toMatchObject({ loop: true, silent: true });
    expect(playsLike(words, 1, false, { behind: true })).toContain('[Video 1: behind the words]');
    expect(withoutFilm(words, 1)).toBe('# One\nStand up.\n\n# Two\n- Go\n[Video 1: behind the words]\n\n# Three\nSing.\n[Sound 2]');
  });
  it('sends a video in pieces and says what to do when it cannot', async () => {
    const sent = [];
    const send = async (fn, a) => (sent.push([fn, a]), { ok: true, data: fn === 'speaker_film_begins' ? 'f1' : true });
    const clip = new File([new Uint8Array(1024 * 1024 + 5)], 'Praise.mp4', { type: 'video/mp4' });
    vi.stubGlobal('URL', Object.assign(URL, { createObjectURL: () => 'blob:x' }));
    const got = await sendSpeakerFilm('p1', clip, () => {}, { look: async () => ({ seconds: 4, picture: '' }), send });
    vi.unstubAllGlobals();
    expect(got).toMatchObject({ ok: true, film: { id: 'f1', name: 'Praise', sound: false } });
    expect(sent.map((x) => x[0])).toEqual(['speaker_film_begins', 'speaker_film_part', 'speaker_film_part', 'speaker_film_ends']);
    expect((await sendSpeakerFilm('p1', clip, () => {}, { look: async () => null, send })).words).toMatch(/Save it as an MP4/);
    expect(['a.mp4', 'a.mov', 'a.mp3', 'a.pdf', 'a.png'].map((name) => plays({ name, type: '' }))).toEqual([true, true, true, false, false]);
  });
});

describe('on the page', () => {
  it('any file may be picked: nothing is grayed out', async () => {
    await show({ signedIn: true });
    await press('Write or upload a lesson');
    expect(el.querySelector('input[type=file]').hasAttribute('accept')).toBe(false);
  });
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

  it('it says how it works, what it made, and how much the room sees; pictures are kept with it and opened again', async () => {
    io.look = vi.fn(async () => ({ ok: true, data: {} }));
    io.pictures = vi.fn(async () => ({ ok: true, data: ['data:image/png;base64,AA'] }));
    await show({ signedIn: true, read: async () => ({ ok: true, words: '# Two\n[Picture 1]', title: 'Plan', pictures: ['data:image/png;base64,AA'] }) });
    expect(el.querySelector('[data-testid=speaker-how]').textContent).toContain('Each part becomes a slide');
    await press('Write or upload a lesson');
    const f = el.querySelector('input[type=file]');
    Object.defineProperty(f, 'files', { value: [{ name: 'Plan.pptx' }] });
    await act(async () => f.dispatchEvent(new Event('change', { bubbles: true })));
    await act(async () => {});
    expect(el.querySelector('[data-testid=speaker-made]').textContent).toBe('It makes 2 slides, with 1 picture. Nothing you wrote is left out.');
    await act(async () => el.querySelectorAll('input[name=speaker-every]')[1].click());
    await press('Keep it');
    expect(io.look).toHaveBeenCalledWith('p1', true, ['data:image/png;base64,AA']);
    kept = [{ ...kept[0], has: 1, pictures: undefined }];
    await press('Close');
    await press('Change it');
    expect(io.pictures).toHaveBeenCalledWith('p1');
    expect(el.querySelectorAll('[data-testid=speaker-pictures] img')).toHaveLength(1);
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
