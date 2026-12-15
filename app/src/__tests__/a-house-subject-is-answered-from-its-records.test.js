// DR-1879: a reply about a house subject is held until its records were opened.
import { describe, it, expect } from 'vitest';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { checkSubjectRecordsUnread, recordsFor, SUBJECTS, subjectRecordsUnreadReason } from '../lib/subject-records-unread.js';

const INDEX = [
  '| [DR-1796](DR-1796-the-towers-write-the-lessons.md) | **The towers write the lessons.** text | Accepted | 2026-12-07 |',
  "| [DR-1822](DR-1822-the-left-tower-can-host-the-lane-s-runners.md) | **The LEFT tower can host the lane's runners.** text | Accepted | 2026-12-08 |",
  '| [DR-0001](DR-0001-x.md) | **Something else.** it mentions a tower only in the body | Accepted | 2026-01-01 |',
].join('\n');
const REPLY = 'The towers are listed in your app. To make a tower work, open the settings on each tower.';

describe('a house subject is answered from its records', () => {
  it('holds the reply that cost the correction: towers answered, no tower record opened', () => {
    const v = checkSubjectRecordsUnread({ claimText: REPLY, indexText: INDEX, readPaths: ['/repo/CLAUDE.md'], shellText: ['git status'] });
    expect(v.ok).toBe(false);
    expect(v.unread[0]).toEqual({ subject: 'the towers', records: ['1822', '1796'] });
    expect(subjectRecordsUnreadReason(v.unread)).toMatch(/DR-1822, DR-1796/);
  });
  it('passes once one of the records was read with the Read tool', () => {
    const v = checkSubjectRecordsUnread({ claimText: REPLY, indexText: INDEX, readPaths: ['/repo/docs/decisions/DR-1796-the-towers-write-the-lessons.md'] });
    expect(v.ok).toBe(true);
  });
  it('passes once one was opened from the shell', () => {
    const v = checkSubjectRecordsUnread({ claimText: REPLY, indexText: INDEX, shellText: ['cat docs/decisions/DR-1822-*.md'] });
    expect(v.ok).toBe(true);
  });
  it('does not hold a passing mention', () => {
    const v = checkSubjectRecordsUnread({ claimText: 'The tower watch task is still paused.', indexText: INDEX });
    expect(v.ok).toBe(true);
  });
  it('does not hold a subject the index has no record for', () => {
    const v = checkSubjectRecordsUnread({ claimText: REPLY, indexText: '| [DR-0001](DR-0001-x.md) | **Something else.** | Accepted | 2026-01-01 |' });
    expect(v.ok).toBe(true);
  });
  it('files a record by its title, not by a word in its body', () => {
    expect(recordsFor(INDEX, SUBJECTS[0])).toEqual(['1822', '1796']);
  });
  it('finds records for every listed subject in the real index', () => {
    const real = readFileSync(join(process.cwd(), '..', 'docs', 'decisions', 'INDEX.md'), 'utf8');
    for (const s of SUBJECTS) expect(recordsFor(real, s).length, s.id).toBeGreaterThan(0);
  });
  it('is wired into the stop hook', () => {
    const hook = readFileSync(join(process.cwd(), '..', 'scripts', 'ari-guard-stop-hook.mjs'), 'utf8');
    expect(hook).toMatch(/subject-records-unread\.js/);
    expect(hook).toMatch(/checkSubjectRecordsUnread/);
  });
});
