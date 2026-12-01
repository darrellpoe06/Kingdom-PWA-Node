// DR-1765: a quote from a recording ships only when every hearing holds it, word for word.
import { describe, it, expect } from 'vitest';
import { words, heardIn, judge } from '../../../scripts/check-recorded-quote.mjs';

const CAPTIONS =
  'Thank you for joining [music] us. Dr. Miles Monroe. >> The family is the first community on planet earth. Never lower the standard to the circumstances.';
const WHISPER =
  '[0:00] Thank you for joining us, Dr. Myles Munroe.\n[0:41] The family is the first community on planet Earth.\n[0:58] Never lower the standard to the circumstances!';

describe('what a hearing can carry', () => {
  it('drops marks, case and punctuation, and spells misheard names his way', () => {
    expect(words('[music] Dr. Miles Monroe >> said, "Hi!"')).toEqual(['dr', 'myles', 'munroe', 'said', 'hi']);
  });
});

describe('a quote both hearings hold may ship', () => {
  it('passes a line held word for word by the captions and the second hearing', () => {
    const [r] = judge(['The family is the first community on planet earth.'], [CAPTIONS, WHISPER]);
    expect(r).toMatchObject({ held: [true, true], ok: true });
  });

  it('passes a line that names him, however each machine spelled his name', () => {
    expect(judge(['Dr. Myles Munroe'], [CAPTIONS, WHISPER])[0].ok).toBe(true);
  });
});

describe('PROVEN TO CATCH', () => {
  it('refuses a planted misquote: one changed word fails both hearings', () => {
    const [r] = judge(['Never lower the standard to your circumstances.'], [CAPTIONS, WHISPER]);
    expect(r).toMatchObject({ held: [false, false], ok: false });
  });

  it('refuses a line only one hearing holds', () => {
    const [r] = judge(['The family is the first community on planet earth.'], [CAPTIONS, 'The family is the first nation.']);
    expect(r).toMatchObject({ held: [true, false], ok: false });
  });

  it('refuses a quote checked against one hearing alone', () => {
    expect(judge(['The family is the first community on planet earth.'], [CAPTIONS])[0].ok).toBe(false);
  });

  it('refuses words spliced from two places as if said together', () => {
    expect(heardIn('Thank you for joining us. Never lower the standard', CAPTIONS)).toBe(false);
  });

  it('refuses a fragment too short to stand as his words', () => {
    expect(heardIn('the family', CAPTIONS)).toBe(false);
  });
});
