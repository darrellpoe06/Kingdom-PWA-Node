import { readFileSync } from 'node:fs';
import { describe, expect, it, vi } from 'vitest';
import * as L from '../modules/academy/lms.js';
import { COURSES } from '../modules/academy/catalog.js';
import { offlineVoice, pieces } from '../modules/academy/ReadAloud.jsx';

const user = { id: 'u1' };
const table = (data, error = null) => {
  const q = {
    select: vi.fn(() => q),
    eq: vi.fn(() => q),
    order: vi.fn(() => q),
    delete: vi.fn(() => q),
    insert: vi.fn(() => q),
    upsert: vi.fn(() => q),
    maybeSingle: vi.fn(() => q),
    then: (f, r) => Promise.resolve({ data, error }).then(f, r),
  };
  return q;
};
const client = (tables, sign = async () => ({ data: { signedUrl: 'https://signed' }, error: null })) => ({
  from: vi.fn((n) => tables[n]),
  storage: { from: vi.fn(() => ({ createSignedUrl: vi.fn(sign) })) },
});

describe('what a student holds', () => {
  it('opens all five courses for the complete bundle, and nothing once revoked', () => {
    expect(L.coursesHeld([{ product_id: 'complete-academy' }])).toEqual(COURSES.map((c) => c.id));
    expect(L.coursesHeld([{ product_id: 'investor' }, { product_id: 'empire', revoked_at: 'x' }])).toEqual(['investor']);
    expect(L.coursesHeld([{ product_id: 'digital' }])).toEqual([]);
  });
  it('matches the bundle the database defines', () => {
    const sql = readFileSync('../infra/supabase/migrations-auto/0419-academy-accounts-and-walls.sql', 'utf8');
    const inBundle = /'complete-academy'[\s\S]*?'\{([^}]*)\}'/.exec(sql)[1].split(',');
    for (const c of COURSES) expect(inBundle).toContain(c.id);
  });
});

describe('progress', () => {
  const lessons = [{ id: 'a' }, { id: 'b' }, { id: 'c' }];
  it('counts completed lessons and resumes the last one touched', () => {
    const progress = [
      { lesson_id: 'a', completed_at: 'x', updated_at: '3' },
      { lesson_id: 'c', completed_at: null, updated_at: '2' },
    ];
    expect(L.percent(lessons, progress)).toBe(33);
    expect(L.resumeAt(lessons, progress).id).toBe('c');
    expect(L.resumeAt(lessons, []).id).toBe('a');
    expect(L.percent([], progress)).toBe(0);
  });
  it('saving a position does not undo completion', async () => {
    const p = table(null);
    await L.savePosition(client({ academy_progress: p }), user, 'a', 41.9);
    const row = p.upsert.mock.calls[0][0];
    expect(row.position_seconds).toBe(41);
    expect(row).not.toHaveProperty('completed_at');
  });
});

describe('a lesson', () => {
  const tables = (lesson) => ({
    academy_lessons: table(lesson),
    academy_media: table([{ id: 'm', kind: 'audio', path: 'investor/1.mp3' }]),
    academy_progress: table(null),
    academy_notes: table([]),
  });
  it('signs a link for each file the database lists', async () => {
    const r = await L.loadLesson(client(tables({ id: 'a', body: 'words' })), user, 'a');
    expect(r.files[0].url).toBe('https://signed');
    expect(r.missingFiles).toBe(false);
  });
  it('asks for no file when the lesson is not the reader’s to see', async () => {
    const c = client(tables(null));
    expect((await L.loadLesson(c, user, 'a')).ok).toBe(false);
    expect(c.from).toHaveBeenCalledTimes(1);
    expect(c.storage.from).not.toHaveBeenCalled();
  });
  it('says so when a file cannot be opened', async () => {
    const c = client(tables({ id: 'a' }), async () => ({ data: null, error: { message: 'denied' } }));
    const r = await L.loadLesson(c, user, 'a');
    expect(r.files).toEqual([]);
    expect(r.missingFiles).toBe(true);
  });
  it('refuses an empty note', async () => {
    const n = table(null);
    expect((await L.addNote(client({ academy_notes: n }), user, 'a', { body: '  ' })).ok).toBe(false);
    expect(n.insert).not.toHaveBeenCalled();
  });
});

describe('bookmarks and reading aloud', () => {
  it('writes a time and reads it back', () => {
    expect(L.bookmarkAt(185.7)).toBe('At 3:05');
    expect(L.secondsOf('At 3:05')).toBe(185);
    expect(L.secondsOf('At home')).toBeNull();
  });
  it('speaks only with a voice on the device', () => {
    expect(offlineVoice([{ lang: 'en-US', localService: false }])).toBeNull();
    expect(offlineVoice([{ lang: 'en-US', localService: true, name: 'd' }]).name).toBe('d');
    expect(pieces('One. Two!\nThree')).toEqual(['One.', 'Two!', 'Three']);
  });
});
