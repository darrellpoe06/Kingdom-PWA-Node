// Each service is read once, from its own words, in our own house (DR-2650). The words here are made up; the shapes are a real service's.
import { execFileSync } from 'node:child_process';
import path from 'node:path';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
vi.mock('../lib/supabase.js', () => ({ default: {}, supabase: {}, onAuthChange: () => () => {} }));
import { ledgerSays, wholenessWords } from '../components/HarvestLedger.jsx';
import { FindSaid, WhatItGave } from '../components/ServiceFinds.jsx';
import SermonPoints from '../components/SermonPoints.jsx';
import { harvestService, ledgerOf, musicIn } from '../lib/service-harvest.js';
import { hearAt, mmss } from '../lib/service-finds.js';
import { pointsFromHarvest } from '../lib/sermon-points.js';
import { playerFor } from '../lib/video-links.js';
import { videoCoverage } from '../lib/video-harvest.js';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;
let box, root;
beforeEach(() => {
  box = document.body.appendChild(document.createElement('div'));
  root = createRoot(box);
});
afterEach(() => {
  act(() => root.unmount());
  box.remove();
});
const says = (from, every, ...lines) => lines.map((w, i) => [from + i * every, w]);
const SERVICE = [
  ...Array.from({ length: 30 }, (_, i) => [2 + i * 4, '[music]']),
  ...says(200, 3, '>> Good morning, church.', 'It is time to give and we receive the offering', 'with a glad heart this morning.'),
  ...says(300, 3, 'Turn with me to', 'Nehemiah chapter 6 beginning at verse one', "and we'll read through verse three.", 'It says this here.'),
  ...says(400, 4, 'Number one,', "acknowledge what's broken. Amen.", "Acknowledge what's broken.", 'You have to say it out loud before it can be mended.'),
  ...says(700, 4, 'Number two,', 'you cannot build something new with an old attitude. Amen.', 'You cannot build something new with an old attitude.'),
  ...says(
    900,
    4,
    'I remember when I was a young man we had no car and we walked to church.',
    'How many of us will keep building when nobody is watching us?',
    'You know what I mean?',
    'Is the mic on now?'
  ),
  ...says(1000, 5, 'Listen to Paul in 1', 'Corinthians 4:es 2-5.', 'We hold meetings about the budget.'),
];

describe('reading a service', () => {
  const found = harvestService({ segments: SERVICE });
  const of = (k) => found.moments.filter((m) => m.k === k);
  it('the scriptures, on the line each begins, across two lines and as a caption spells them', () => {
    expect(of('scripture').map((m) => [m.at, m.ref])).toEqual([
      [303, 'Nehemiah 6:1-3'],
      [1000, '1 Corinthians 4:2-5'],
    ]);
  });
  it('the points, the story, the question worth asking, the call to give and the singing', () => {
    expect(found.points.map((p) => p.text)).toEqual(["Acknowledge what's broken", 'You cannot build something new with an old attitude']);
    expect(found.points[0].at).toBeGreaterThanOrEqual(400);
    expect(of('story')).toHaveLength(1);
    expect(of('question').map((m) => m.w)).toEqual(['How many of us will keep building when nobody is watching us?']);
    expect(of('give')[0].at).toBe(203);
    expect(of('song')).toEqual([{ k: 'song', at: 2, to: 118, w: 'Music' }]);
    expect(
      musicIn([
        [5, 'we [music] sing'],
        [900, '[applause]'],
      ])
    ).toEqual([]);
  });
  it('what it did not have is settled, so a service that was read is finished', () => {
    const plain = harvestService({ segments: SERVICE.filter(([, w]) => w !== '[music]') });
    const book = ledgerOf(plain, {});
    expect(book.songs).toMatchObject({ status: 'na', note: 'None in this service.' });
    expect(videoCoverage(book).fullyHarvested).toBe(true);
    expect(ledgerOf(found, {}).songs).toMatchObject({ status: 'partial', note: 'Heard, and not named yet.' });
    expect(ledgerOf(found, { songs: 2 }).songs).toMatchObject({ status: 'complete', count: 2 });
  });
  it('no times yet still gives what was said, and too few words gives nothing', () => {
    const old = harvestService({ text: SERVICE.map((s) => s[1]).join(' ') });
    expect(old.timed).toBe(false);
    expect(old.moments.find((m) => m.ref === 'Nehemiah 6:1-3').at).toBe(null);
    expect(harvestService({ text: 'Good morning.' }).moments).toEqual([]);
  });
  it('the house runs these very rules, by themselves', () => {
    const out = execFileSync('node', [path.resolve(__dirname, '../../../infra/nas-harvest/harvest.mjs')], {
      input: JSON.stringify([{ instance_id: 'i', video_id: 'v', words_at: 'w', segments: SERVICE, text: '', songs: 0 }]),
      encoding: 'utf8',
    });
    expect(JSON.parse(out)[0].moments).toEqual(found.moments);
  });
});

describe('what people see', () => {
  const moments = [
    { k: 'scripture', at: 303, w: 'Nehemiah 6:1-3', ref: 'Nehemiah 6:1-3' },
    { k: 'song', at: 2, to: 118, w: 'Music' },
  ];
  it('each thing with its minute, and the minute plays in our own player', async () => {
    await act(async () => root.render(<WhatItGave videoId="X4BM2QTCiLg" read={async () => ({ ok: true, moments, timed: true })} />));
    const a = box.querySelector('a');
    expect(a.textContent).toBe('5:03');
    expect(playerFor(a.href)).toContain('X4BM2QTCiLg');
    expect(playerFor(a.href)).toContain('start=300');
    expect(box.textContent).toContain('until 1:58');
    expect([mmss(3903), hearAt('v', null)]).toEqual(['1:05:03', 'https://www.youtube.com/watch?v=v']);
  });
  it('finds what was said, and says so when it did not', async () => {
    const find = vi.fn(async () => ({
      ok: true,
      found: [{ video_id: 'v', title: 'The Wall', service_date: '2026-12-27', spots: [{ at: 61, w: 'I cannot come down' }] }],
    }));
    await act(async () => root.render(<FindSaid find={find} />));
    const el = box.querySelector('input');
    const ask = async (w) => {
      await act(async () => {
        Object.getOwnPropertyDescriptor(HTMLInputElement.prototype, 'value').set.call(el, w);
        el.dispatchEvent(new Event('input', { bubbles: true }));
      });
      await act(async () => box.querySelector('form').dispatchEvent(new Event('submit', { bubbles: true, cancelable: true })));
    };
    await ask('come down');
    expect(box.textContent).toContain('“come down” was said in 1 service.');
    expect(box.textContent).toContain('Sun, Dec 27, 2026');
    find.mockResolvedValue({ ok: true, found: [] });
    await ask('zebra');
    expect(box.textContent).toContain('We did not find “zebra”');
  });
  it('the ledger says one true thing', () => {
    expect(ledgerSays({ videos: 903, transcribedVideos: 781, read: 781 })).toEqual({
      good: true,
      text: 'Every service that has words has been read: 781 of 903.',
      more: '122 have no words on YouTube yet, and are asked for again every month.',
    });
    expect(ledgerSays({ videos: 903, transcribedVideos: 781, read: 40 }).good).toBe(false);
    expect(ledgerSays({ videos: 903, boardRead: false }).text).toContain('could not read');
    expect(wholenessWords({ manifestReady: true, livePresent: 903, expected: 858, missing: [], generatedAt: '2026-08-03' })).toBe(
      '903 service videos are in the app: all 858 that were on our channel when it was last counted in full, Mon, Aug 3, 2026, and 45 added since.'
    );
  });
  it('a point on The Word can be heard where he said it', async () => {
    const points = pointsFromHarvest({
      harvests: { lessons: { points: [{ n: 1, text: "Acknowledge what's broken", scriptures: ['Nehemiah 2:17-18'], at: 3765 }] } },
    });
    await act(async () => root.render(<SermonPoints bundle={{ points, source: 'harvest' }} videoId="v" />));
    expect(box.querySelector('a').textContent).toBe('Hear it at 1:02:45');
  });
});
