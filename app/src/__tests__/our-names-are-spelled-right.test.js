import { describe, expect, it } from 'vitest';
import { spellOurNames } from '../lib/our-names.js';
import { createFinalCommitter, extractInterimTranscript } from '../lib/voice-dictation.js';

// Darrell, 2026-12-24: "Why do you keep typing PO properties as PO instead of
// POE?... You should recognize that." (DR-2306)
describe('Poe is spelled P-O-E when it is spoken', () => {
  it('each name as a phone hears it', () => {
    expect(spellOurNames('inside of the Po Properties app')).toBe('inside of the Poe Properties app');
    expect(spellOurNames('PO properties and po tech')).toBe('Poe Properties and PoeTech');
    expect(spellOurNames('Darryl Po owns Poe properties')).toBe('Darrell Poe owns Poe Properties');
  });
  it('words that are not our names stay as they were said', () => {
    for (const s of ['send it to the PO box', 'the Po river', 'proper property', 'Darryl called']) expect(spellOurNames(s)).toBe(s);
  });
  it('the microphone writes it right, while it listens and when it is done', () => {
    const heard = (isFinal) => ({ resultIndex: 0, results: [Object.assign([{ transcript: 'the Po Properties app' }], { isFinal })] });
    expect(createFinalCommitter().commit(heard(true))).toBe('the Poe Properties app');
    expect(extractInterimTranscript(heard(false))).toBe('the Poe Properties app');
  });
});
