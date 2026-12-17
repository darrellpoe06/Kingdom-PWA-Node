// @vitest-environment node
//
// The dramatized Bible reader had start and stop and nothing else, and always
// spoke at 1x (DR-2027; Darrell 2026-12-17). The player now holds its reading:
// pause and resume, a step by verse, the device's one speed, and a report of
// the piece and word being spoken, so the page can follow the Word.
import { describe, it, expect } from 'vitest';
import { createCastPlayer } from '../lib/use-cast-read.js';

// A synth the test drives by hand: speak() holds the utterance until end().
function handSynth() {
  const spoken = [];
  let live = null;
  return {
    spoken,
    speaking: false,
    pending: false,
    speak(u) {
      spoken.push(u);
      live = u;
      this.speaking = true;
    },
    cancel() {
      const u = live;
      live = null;
      this.speaking = false;
      if (u && u.onend) u.onend();
    }, // a real synth ends the cut utterance
    resume() {},
    end() {
      const u = live;
      live = null;
      this.speaking = false;
      if (u && u.onend) u.onend();
    },
    word(charIndex) {
      if (live && live.onboundary) live.onboundary({ charIndex });
    },
  };
}
class U {
  constructor(t) {
    this.text = t;
    this.rate = 1;
  }
}
const LINES = [
  { ref: 'Jeremiah 24:1', voice: 'narrator', text: 'The LORD shewed me two baskets of figs.' },
  { ref: 'Jeremiah 24:2', voice: 'narrator', text: 'One basket had very good figs.' },
  { ref: 'Jeremiah 24:3', voice: 'narrator', text: 'Then said the LORD unto me, ' },
  { ref: 'Jeremiah 24:3', voice: 'father', text: 'What seest thou, Jeremiah?' },
  { ref: 'Jeremiah 24:4', voice: 'narrator', text: 'Again the word of the LORD came unto me.' },
];
const start = (opts = {}) => {
  const synth = handSynth();
  const p = createCastPlayer({ synth, Utterance: U });
  const seen = [];
  let done = 0;
  p.play(
    LINES,
    () => null,
    () => {
      done += 1;
    },
    { onSeg: (i, s) => seen.push(s.ref), ...opts }
  );
  return { synth, p, seen, done: () => done };
};
const last = (synth) => synth.spoken[synth.spoken.length - 1].text;

describe('the voices reader holds its reading', () => {
  it('speaks at the device’s speed, read as each piece starts', () => {
    let rate = 2;
    const { synth } = start({ rate: () => rate });
    expect(synth.spoken[0].rate).toBe(2);
    rate = 3;
    synth.end();
    expect(synth.spoken[1].rate).toBe(3);
  });

  it('a speed change is heard at once: the piece in hand is spoken again', () => {
    let rate = 1;
    const { synth, p, done } = start({ rate: () => rate });
    rate = 2.5;
    p.again();
    expect(synth.spoken).toHaveLength(2);
    expect(synth.spoken[1].text).toBe(synth.spoken[0].text);
    expect(synth.spoken[1].rate).toBe(2.5);
    expect(done()).toBe(0);
  });

  it('pause holds the place and resume speaks the same piece, never the next', () => {
    const { synth, p } = start();
    synth.end(); // verse 1 heard; verse 2 in flight
    p.pause();
    expect(p.isPaused()).toBe(true);
    expect(synth.spoken).toHaveLength(2); // the cut piece did not advance the reading
    p.resume();
    expect(p.isPaused()).toBe(false);
    expect(last(synth)).toBe('One basket had very good figs.');
  });

  it('next goes to the following verse, past every voice in this one', () => {
    const { synth, p } = start();
    synth.end();
    synth.end(); // now on verse 3's narration
    expect(p.current().ref).toBe('Jeremiah 24:3');
    p.jump(1);
    expect(p.current().ref).toBe('Jeremiah 24:4');
    expect(last(synth)).toBe('Again the word of the LORD came unto me.');
  });

  it('back goes to this verse’s start, and from its start to the verse before', () => {
    const { synth, p } = start();
    synth.end();
    synth.end();
    synth.end(); // on verse 3, the Father's words
    p.jump(-1);
    expect(last(synth)).toBe('Then said the LORD unto me,');
    p.jump(-1);
    expect(last(synth)).toBe('One basket had very good figs.');
  });

  it('reports each piece’s verse and each word, and ends once at the end', () => {
    const words = [];
    const { synth, seen, done } = start({ onBoundary: (i, c) => words.push([i, c]) });
    synth.word(4);
    for (let i = 0; i < 5; i++) synth.end();
    expect(seen).toEqual(['Jeremiah 24:1', 'Jeremiah 24:2', 'Jeremiah 24:3', 'Jeremiah 24:3', 'Jeremiah 24:4']);
    expect(words).toEqual([[0, 4]]);
    expect(done()).toBe(1);
  });

  it('stop ends it: no piece is spoken after, and nothing is in hand', () => {
    const { synth, p, done } = start();
    p.stop();
    expect(synth.spoken).toHaveLength(1);
    expect(p.current()).toBeNull();
    expect(done()).toBe(0);
  });
});
