// @vitest-environment node
// =============================================================================
// The voice says the names of the Word, and "Third John" in every voice (DR-2621)
// =============================================================================
// Darrell 2026-12-31: "I can't understand how we can say Nathaniel and I don't know what you're saying."
// and, minutes later on another lesson: "It's saying 3 instead of 3rd. Why would it say 3 anything?"
import { describe, it, expect, vi } from 'vitest';
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';
import { phonemize } from 'phonemizer';
import { NAMES, WORDS, sayNames, soundsOut } from '../lib/say-names.js';
import { voiceGroupsIn } from '../lib/our-voices.js';
import { clipKey, olderKey, createClipCache, memoryBackend, createClipSource } from '../lib/clip-cache.js';
import { forVoice, liteClipFor } from '../lib/lesson-audio-voice.js';
import { createCastPlayer } from '../lib/use-cast-read.js';

const sound = async (t) => (await phonemize(t, 'en-us')).join(' ').trim();

describe('the older voices say the names right', () => {
  it('each name he would know comes out as the sound it has, and did not before', async () => {
    const right = {
      Nathanael: [/nˌeɪl/, /θˈænjəl/],
      Esau: [/ɛsaʊ/, /ˈiːsɔː/],
      Boaz: [/bˈoʊz$/, /bˈoʊæz/],
      Silas: [/sˈiːl/, /sˈaɪl/],
      Caleb: [/kˈæl/, /kˈeɪl/],
      Hosea: [/hˈoʊsiə/, /zˈeɪə/],
      Manasseh: [/sˌeɪ$/, /nˈæsə/],
      Levi: [/lˈɛvi/, /lˈiːvaɪ/],
      Haman: [/hˈæm/, /hˈeɪm/],
      Canaan: [/kˈænɑːn/, /kˈeɪnən/],
      Gethsemane: [/sɪmˌeɪn/, /sˈɛmənˌiː/],
      doeth: [/dˈoʊθ/, /dˈuː/],
      liveth: [/lˈaɪv/, /lˈɪv/],
      hast: [/hˈeɪst/, /hˈæst/],
    };
    for (const [w, [wrong, good]] of Object.entries(right)) {
      expect(await sound(w), w).toMatch(wrong);
      expect(await sound(sayNames(w, 'male')), w).toMatch(good);
    }
  });
  it('every spelling in the list changes the sound, and none of them is changed twice', async () => {
    const all = { ...NAMES, ...WORDS };
    expect(Object.keys(all).length).toBeGreaterThan(350);
    for (const [w, s] of Object.entries(all)) {
      expect(await sound(s), w).not.toBe(await sound(w));
      expect(sayNames(sayNames(w)).toLowerCase(), w).toBe(s);
    }
  });
  it('a word inside another word, and a possessive, are safe', () => {
    expect(sayNames("Esau's field, and the Levites", 'male')).toBe("Eesaw's field, and the Levites");
  });
  it('the family’s voices, and a person’s own, are handed the page’s own words', () => {
    for (const v of ['michael', 'nancy', 'voice-dp']) expect(sayNames('Nathanael doeth', v)).toBe('Nathanael doeth');
    expect(soundsOut('male') && soundsOut('kristin')).toBe(true);
  });
});

describe('our family is on the list', () => {
  it('the twelve are drawn first, and no group is ever dropped', () => {
    const g = { Default: [1], 'Our family': [1], 'Your voices': [], 'A new kind': [1] };
    expect(voiceGroupsIn(g)).toEqual(['Our family', 'Default', 'A new kind']);
    for (const f of ['TTSControl', 'ReadingVoiceControl']) {
      const src = readFileSync(join(process.cwd(), 'src', 'components', `${f}.jsx`), 'utf8');
      expect(src, f).toContain('voiceGroupsIn(groups)');
    }
  });
});

describe('a lesson saved before is never made quiet', () => {
  const before = (text) => clipKey({ voice: 'male', model: 'en_US-ryan-medium', text });
  it('a sentence with no listed name keeps its key; one with a name gets a new key and remembers the old', () => {
    expect(olderKey(before('He went home.'))).toBe('');
    expect(olderKey(before('And Nathanael said'))).toMatch(/^v1-/);
  });
  it('the old sound plays when the voice cannot be reached, and the new one when it can', async () => {
    const key = before('And Nathanael said');
    const cache = createClipCache({ backend: memoryBackend() });
    const old = new Blob(['old'], { type: 'audio/wav' });
    await cache.put(olderKey(key), old);
    const source = (fetchBlob) => createClipSource({ keys: [key], cache, fetchBlob, makeUrl: (b) => b });
    expect((await source(async () => ({ error: 'voice-lite-timeout' })).clip(0)).url).toBe(old);
    expect((await cache.status([key])).saved).toBe(1);
    const fresh = new Blob(['new!'], { type: 'audio/wav' });
    expect((await source(async () => ({ blob: fresh, url: 'x' })).clip(0)).url).toBe(fresh);
  });
  it('the lesson player does the same', async () => {
    const store = new Map();
    const spoken = forVoice('And Nathanael said.');
    const old = new Blob(['old'], { type: 'audio/wav' });
    store.set(olderKey(clipKey({ voice: 'male', text: spoken, speed: 1 })), old);
    const clip = liteClipFor('male', {
      synth: async () => ({ error: 'voice-lite-timeout' }),
      cache: () => store,
      markMiss: () => {},
      mayAsk: () => true,
      kept: () => false,
      onDevice: async () => null,
      makeUrl: (b) => b,
    });
    expect((await clip('And Nathanael said.', 0, 1)).url).toBe(old);
  });
});

describe('"Third John", in every voice', () => {
  it('his own voice is handed the spoken form in the lesson player', async () => {
    const said = [];
    vi.resetModules();
    vi.doMock('../lib/voice-service.js', async (real) => ({
      ...(await real()),
      probeVoiceService: async () => {},
      synthesizeSpeech: async (o) => (said.push(o.text), { url: 'x' }),
    }));
    vi.doMock('../lib/voice-reference.js', () => ({ loadReference: async () => new Blob(['me']), blobToDataUri: async () => 'data:audio/wav;base64,AA==' }));
    vi.doMock('../lib/nas-photos.js', async (real) => ({ ...(await real()), hasBridgeToken: () => true }));
    const { liveClipFor } = await import('../lib/chosen-voice-narrator.js');
    await liveClipFor('dp')('"to strangers;" (3 John 1:5) "worse than an infidel." (1 Timothy 5:8)', 0, 1);
    expect(said[0]).toContain('3rd John chapter 1 verse 5');
    expect(said[0]).toContain('1st Timothy chapter 5 verse 8');
    expect(said[0]).not.toMatch(/\b[13] (John|Timothy)/);
    vi.doUnmock('../lib/voice-service.js');
    vi.doUnmock('../lib/voice-reference.js');
    vi.doUnmock('../lib/nas-photos.js');
  });
  it('the Bible read in many voices says it too, and the lit word stays on the page’s own letters', () => {
    const spoken = [];
    const at = [];
    class U {
      constructor(t) {
        this.text = t;
      }
    }
    const synth = { speak: (u) => spoken.push(u), cancel() {}, pause() {}, resume() {}, speaking: false, pending: false };
    const written = 'Read 3 John 1:5';
    createCastPlayer({ synth, Utterance: U }).play([{ text: written, voice: 'x' }], null, null, { onBoundary: (i, c) => at.push(c) });
    expect(spoken[0].text).toBe('Read 3rd John chapter 1 verse 5');
    spoken[0].onboundary({ charIndex: spoken[0].text.length });
    expect(at[0]).toBe(written.length);
  });
  it('a heading in capitals is read as words: "talk about it", never "I.T."; "the rest of us", never "U.S."', () => {
    expect(forVoice('TALK ABOUT IT TOGETHER.')).toBe('Talk about it together.');
    expect(forVoice('EIGHT: FOR THE REST OF US.')).toMatch(/the rest of us\.$/);
    expect(forVoice('The US church grew. The US FDA said so.')).toBe('The US church grew. The US FDA said so.');
  });
  it('no file in the app hands a voice the raw page', () => {
    const files = (d) =>
      readdirSync(d, { withFileTypes: true }).flatMap((e) =>
        e.name === '__tests__' ? [] : e.isDirectory() ? files(join(d, e.name)) : /\.jsx?$/.test(e.name) ? [join(d, e.name)] : []
      );
    const speaks = /(?<!function )\b(synthesizeSpeech|synthesizeLite)\(\{|new (window\.)?(SpeechSynthesis)?Utterance\(|new this\.Utterance\(/;
    const shaped = /toSpokenForm|forVoice|forSynthesis/;
    const raw = files(join(process.cwd(), 'src')).filter((f) => {
      const s = readFileSync(f, 'utf8');
      return speaks.test(s) && !shaped.test(s);
    });
    expect(raw.map((f) => f.split('/src/')[1])).toEqual([]);
  });
});
