// DR-2023: a sent video's title and channel ride on top of its transcript, so a lesson can say who spoke.
import { describe, it, expect } from 'vitest';
import { whoLines } from '../../../scripts/video-who.mjs';

describe('video-who', () => {
  it('prints the title and the channel as header lines', () => {
    const out = whoLines(JSON.stringify({ title: 'Senator Reads\nOut Emails', author_name: 'Firstpost' }));
    expect(out).toContain('# Title: Senator Reads Out Emails\n');
    expect(out).toContain('# Posted by the channel: Firstpost\n');
    expect(out).toContain('may not be the speaker');
  });
  it('prints nothing when the details cannot be read, so the transcript is left as it was', () => {
    expect(whoLines('not json')).toBe('');
    expect(whoLines('{}')).toBe('');
  });
});
