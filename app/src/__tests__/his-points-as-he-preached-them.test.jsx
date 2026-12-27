// His points: his own outline first, whole and clean; else heard the way he says them.
import { describe, it, expect } from 'vitest';
import React, { act } from 'react';
import { createRoot } from 'react-dom/client';
import { parsePrepOutline } from '../lib/prep-outline.js';
import { spokenPoints } from '../lib/spoken-points.js';
import { sayPoint, extractSermonPoints, pointsForVideo } from '../lib/sermon-points.js';
import SermonPoints, { FROM } from '../components/SermonPoints.jsx';

globalThis.IS_REACT_ACT_ENVIRONMENT = true;

describe('his written outline', () => {
  const read = (t) => parsePrepOutline(t).points.map((p) => p.text);
  it('a point that runs onto a second line is one whole point', () => {
    expect(read('1. YOU MAY BE KNOCKED DOWN, BUT YOU ARE NOT \n\tKNOCKED OUT!\n2 Corinthians 4:8-9 KJV, We are troubled')).toEqual([
      'YOU MAY BE KNOCKED DOWN, BUT YOU ARE NOT KNOCKED OUT!',
    ]);
    expect(read('1. God Remains Faithful Even When His People Are\nUnfaithful\n2. Next One\nMalachi 3:8 NKJV, Will a man rob')).toEqual([
      'God Remains Faithful Even When His People Are Unfaithful',
      'Next One',
    ]);
  });
  it('says a repeated word once, and never swallows a verse or a sentence', () => {
    expect(read('1. Elijah — HALT\nHALT (Hungry, Angry, Lonely, & Tired)')).toEqual(['Elijah — HALT (Hungry, Angry, Lonely, & Tired)']);
    const p = parsePrepOutline('1. GOD IS ABLE\n2 Kings 4:1-7 NKJV, A certain woman\n2. TRUST HIM\nHe is faithful.').points;
    expect(p.map((x) => x.text)).toEqual(['GOD IS ABLE', 'TRUST HIM']);
    expect(p[0].scriptures).toEqual(['2 Kings 4:1-7']);
  });
});

const SAID = `So praise the Lord. Number one, my past is not my identity. Amen. My past is behind me, it is not my identity at all.
We will keep going now, church. Number two, let God change your thinking. Let him change your thinking today. Romans 12:2 says be transformed.
Look at verse number seven for me. All right. So point number three, prove proven loyalty and and firmness. Proven loyalty and firmness.
Then number four, reliance and rest while you wait for a promise to happen. Amen. Reliance and rest while you wait.`;

describe('heard in the recording', () => {
  it('the number is counted, never said inside the point', () => {
    const pts = spokenPoints(SAID);
    expect(pts.map((p) => p.n)).toEqual([1, 2, 3, 4]);
    expect(pts[0].text).toBe('My past is not my identity');
    expect(pts[1].text).toBe('Let God change your thinking');
    expect(pts[3].text).toBe('Reliance and rest while you wait for a promise to happen');
    for (const p of pts) expect(p.text).not.toMatch(/\b(number|point)\b/i);
    expect(pts[2].text).not.toMatch(/and and/);
  });
  it('gives each point the verse he read under it', () => {
    expect(extractSermonPoints(SAID)[1].scriptures).toContain('Romans 12:2');
  });
  it('one stray number is not an outline', () => {
    expect(spokenPoints('Turn to page four. Number one, amen, we have an announcement about the parking lot today and the van. God bless you all.')).toEqual(
      []
    );
    expect(spokenPoints('')).toEqual([]);
  });
});

describe('whose points they are', () => {
  it('his outline wins, and a draft made from the recording is never called his', () => {
    const pts = [{ n: 1, text: 'GOD IS ABLE', scriptures: [] }];
    expect(pointsForVideo({ prep: { points: pts, source: 'email' }, transcript: SAID }).source).toBe('prep');
    expect(pointsForVideo({ prep: { points: pts, source: 'transcript' } }).source).toBe('transcript');
    const b = pointsForVideo({ prep: { points: [], scriptures: ['John 1:1'], source: 'transcript' }, transcript: SAID });
    expect([b.source, b.points.length]).toEqual(['transcript', 4]);
  });
});

describe('on the page', () => {
  it('says his capitals in a speaking voice, with holy names kept and the adversary low', () => {
    expect(sayPoint('YOUR VALUE IS NOT DETERMINED BY YOUR VESSEL')).toBe('Your value is not determined by your vessel');
    expect(sayPoint("GOD'S LOVE IS OLDER THAN OUR FAILURE")).toBe("God's love is older than our failure");
    expect(sayPoint('I CAN DO ALL THINGS THROUGH JESUS CHRIST')).toBe('I can do all things through Jesus Christ');
    expect(sayPoint('Elijah Confronts 450 Prophets of Baal')).toBe('Elijah Confronts 450 Prophets of baal');
    expect(sayPoint('GET UP!')).toBe('Get up!');
    expect(sayPoint('BE CONTENT IN EVERY SEASON”')).toBe('Be content in every season');
    expect(sayPoint('YOUR “YES” COUNTS')).toBe('Your “yes” counts');
  });
  it('one number, the point, its verses, and where it came from', () => {
    const host = document.createElement('div');
    const root = createRoot(host);
    act(() => root.render(<SermonPoints bundle={{ source: 'prep', points: [{ n: 1, text: 'LIFE CHANGES', scriptures: ['Ruth 1:1-2'], subpoints: [] }] }} />));
    expect(host.querySelectorAll('ol > li')).toHaveLength(1);
    expect(host.querySelector('li').textContent).toBe('1Life changesRuth 1:1-2');
    expect(host.textContent).toContain(FROM.prep);
    act(() => root.unmount());
  });
});
