// @vitest-environment node
// =============================================================================
// sov106 — every quotation is the corpus verbatim, the Word frames the hour,
// the earlier lessons on the neighboring teachings are named and not repeated,
// the reports stay reported, and the house is traced to its real files
// (DR-1762)
// =============================================================================
// Sovereign A.I. week 106, "When the gates were shut", is built from an A.I.
// newsletter Darrell forwarded with one word, Lessons (thread
// 1a1c5c3097f15700). Built by scripts/sov106-fill.mjs, every verse filled from
// the KJV on disk.
//
// THE RESIDUAL GAP, STATED (DR-0076 section 8). This file proves each quotation
// IS the verse it names, and that what the lesson says of the repository is
// what the repository holds. It cannot prove the newsletter's figures (each
// supplied by the maker of the thing measured), whether the models folders on
// the church tower are already filled, or how either GPU service behaves with
// the network switched off; those are the re-review.
import { describe, it, expect } from 'vitest';
import { readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { SOVEREIGN_AI_MODULES } from '../lib/sovereign-ai-class.js';
import { fourBandFaults, fk, words, overlapOf, FOUR_BANDS } from './fixtures/four-band-ladder.js';
import {
  lessonGateFaults,
  stringsOf,
  corpusText,
  quotedPairs,
  verbatimFaults,
  voiceFaults,
  adversaryFaults,
  bareQuoteFaults,
} from './helpers/living-lesson-gate.js';

const ID = 'sov106-when-the-gates-were-shut';
const MODULE = SOVEREIGN_AI_MODULES.find((m) => m.id === ID);
const REPO = join(process.cwd(), '..');
const src = (rel) => {
  const p = join(REPO, rel);
  return existsSync(p) ? readFileSync(p, 'utf8') : '';
};
const clone = () => JSON.parse(JSON.stringify(MODULE));

const READER_PLACES = ['bigIdea', 'inApp', 'lesson', 'child', 'youth', 'teen', 'senior'];
const TEACHING_PLACES = ['lesson', 'child', 'youth', 'teen', 'senior'];
const place = (M, p) => (['child', 'youth', 'teen', 'senior'].includes(p) ? M.levels[p] : M[p]);
const SPINE = [
  ['Nehemiah 13:19', 'I commanded that the gates should be shut'],
  ['Nehemiah 13:20', 'lodged without Jerusalem once or twice'],
];
const REVIEW = 're-review: 2026-12-15';

// MEASURED 2026-12-01 on the spliced module (scripts/sov106-fill.mjs output):
// 17 anchor references. The anchor exact; the quoted floor a little low.
const ANCHOR_COUNT = 17;
const QUOTED_FLOOR = 80;

describe('sov106 is in the catalog and is the whole lesson', () => {
  it('the module exists, as week 106, with all four bands', () => {
    expect(MODULE, `${ID} is in SOVEREIGN_AI_MODULES`).toBeTruthy();
    expect(SOVEREIGN_AI_MODULES.filter((m) => /^sov106-/.test(m.id))).toHaveLength(1);
    for (const b of FOUR_BANDS) {
      expect(typeof MODULE.levels[b]).toBe('string');
      expect(MODULE.levels[b].startsWith(MODULE.title), b).toBe(true);
    }
  });
});

describe('the shared Living Lesson gate, run on this week check by check', () => {
  it('every check is empty', () => {
    const all = lessonGateFaults(MODULE, { spine: SPINE });
    for (const [name, faults] of Object.entries(all)) expect(faults, name).toEqual([]);
  });

  it(`at least ${QUOTED_FLOOR} referenced quotations are swept, so the sweep is not vacuous`, () => {
    const n = stringsOf(MODULE).reduce((a, t) => a + quotedPairs(t).filter((p) => p.ref).length, 0);
    expect(n).toBeGreaterThanOrEqual(QUOTED_FLOOR);
  });

  it('PROVEN-TO-CATCH: one altered word inside a quotation is caught', () => {
    const L = clone();
    L.lesson = L.lesson.replace('lodged without Jerusalem once or twice', 'lodged outside Jerusalem once or twice');
    expect(verbatimFaults(stringsOf(L)).length).toBeGreaterThan(0);
  });

  it('PROVEN-TO-CATCH: the newsletter quoted with no reference is caught', () => {
    const L = clone();
    L.lesson += ' The newsletter said "A clean result only vouches for the paths you tested."';
    expect(bareQuoteFaults(L).length).toBe(1);
  });

  it('PROVEN-TO-CATCH: the generic name in our voice and a capitalized adversary are caught', () => {
    const L = clone();
    L.levels.teen += ' God shuts the gate. Satan lodges at the wall.';
    expect(voiceFaults(L).length).toBeGreaterThan(0);
    expect(adversaryFaults(L)).toEqual(['Satan']);
  });
});

describe('anchor.ref names every verse quoted in a reader place, and nothing more', () => {
  const refs = MODULE.anchor.ref
    .split(';')
    .map((s) => s.trim())
    .filter(Boolean);
  const quoted = new Set(
    READER_PLACES.flatMap((p) =>
      quotedPairs(place(MODULE, p))
        .map((q) => q.ref)
        .filter(Boolean)
    )
  );

  it(`the anchor carries exactly ${ANCHOR_COUNT} references, each resolving in the corpus`, () => {
    expect(refs.length).toBe(ANCHOR_COUNT);
    for (const r of refs) expect(corpusText(r), r).not.toBeNull();
    expect(refs.slice(0, 1)).toEqual(['Nehemiah 13:20']);
    expect(refs).toContain('Nehemiah 13:19');
  });

  it('both ways: nothing on the anchor that a reader is not shown, nothing shown that is not on the anchor', () => {
    expect([...quoted].filter((r) => !refs.includes(r))).toEqual([]);
    expect(refs.filter((r) => !quoted.has(r))).toEqual([]);
  });

  it('neither spine verse is the first anchor of an earlier week of this course', () => {
    const earlier = SOVEREIGN_AI_MODULES.filter((m) => m.id !== ID).map((m) =>
      String((m.anchor && m.anchor.ref) || '')
        .split(';')[0]
        .trim()
    );
    expect(earlier).not.toContain('Nehemiah 13:19');
    expect(earlier).not.toContain('Nehemiah 13:20');
  });
});

describe('one teaching, one lesson: the neighboring lessons are named and not repeated', () => {
  it('week thirty exists, set its watch with Nehemiah 13:19, and is named in every teaching place but the child band', () => {
    const sov30 = SOVEREIGN_AI_MODULES.find((m) => /^sov30-/.test(m.id));
    expect(JSON.stringify(sov30)).toMatch(/Nehemiah 13:19/);
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/week thirty/i);
  });

  it('week ninety-two (the machine that cheats its test) is named, and its spine Genesis 27:22 is left to it', () => {
    const sov92 = SOVEREIGN_AI_MODULES.find((m) => /^sov92-/.test(m.id));
    expect(sov92 && sov92.anchor.ref).toMatch(/Genesis 27:22/);
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/week ninety-two/i);
    expect(MODULE.anchor.ref).not.toMatch(/Genesis 27:22/);
  });

  it('the Living Lesson Not with Eyeservice is named in the adult lesson and the two oldest bands', () => {
    expect(src('app/src/lib/living-lessons/ll338-not-with-eyeservice.js')).toMatch(/Not with Eyeservice/);
    for (const p of ['lesson', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Not with Eyeservice/);
    expect(MODULE.anchor.ref).not.toMatch(/Colossians 3:22/);
  });
});

describe('the Word frames the hour, the teaching is whole, and the bright line is held', () => {
  it('in every teaching place Nehemiah 13:19-20 are quoted before the first word about an app or a network', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      const at = t.indexOf('THE WORD FIRST');
      expect(at, `${p} has a Word-first section`).toBeGreaterThan(0);
      const body = t.slice(at);
      const tech = body.search(/\b(app|apps|internet|network|offline|telemetry)\b/i);
      expect(tech, `${p} teaches the technology`).toBeGreaterThan(0);
      expect(body.indexOf('(Nehemiah 13:20)'), `${p}: the Word stands before the machines`).toBeLessThan(tech);
      expect(body.indexOf('(Nehemiah 13:19)')).toBeLessThan(body.indexOf('(Nehemiah 13:20)'));
    }
  });

  it('every teaching place carries the gate, the armor, the bird, the watched test, the one witness and the bright line', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      for (const ref of [
        '(Nehemiah 13:19)',
        '(Nehemiah 13:20)',
        '(Nehemiah 13:21)',
        '(1 Kings 20:11)',
        '(Ecclesiastes 10:20)',
        '(Ephesians 6:6)',
        '(Deuteronomy 19:15)',
        '(Psalms 127:1)',
        '(Luke 16:10)',
      ]) {
        expect(t, `${p} ${ref}`).toContain(ref);
      }
    }
  });

  it('every teaching place teaches the method: the network off, every attempt recorded, the fix, and the run again', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, `${p} unplug / network off`).toMatch(/network (switched |turned )?off|networking off|network disabled|internet unplugged|unplug the internet/i);
      expect(t, `${p} records every attempt`).toMatch(/every (time|attempt|outbound attempt)|write down every|log every|recorded/i);
      expect(t, `${p} tests again`).toMatch(/test again|run it again|rerun|repeated|again until/i);
    }
  });

  it('every teaching place says a test vouches only for what it touched', () => {
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/only (checks|covers|for the paths|for what)|vouches only|only the paths/i);
  });

  it('Jesus is confessed as the Lamb of Yahweh in every teaching place, and the Eternal Son in the lesson and the older bands', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/Lamb of Yahweh/);
      expect(place(MODULE, p), p).toContain('(John 1:29)');
      expect(place(MODULE, p), p).toContain('(Colossians 1:17)');
    }
    for (const p of ['lesson', 'youth', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/Eternal Son/);
  });

  it('no decision record recited at a reader, no link, and no company, model, tool or person from the newsletter named', () => {
    for (const p of READER_PLACES) expect(place(MODULE, p), p).not.toMatch(/DR-\d{4}/);
    for (const s of stringsOf(MODULE)) {
      expect(s).not.toMatch(/https?:|www\.|Anthropic|Fable|Mythos|Humanet|airgap-check|OpenAI|Pope|Fireworks/i);
    }
  });
});

describe('the tiers held apart in every reader place', () => {
  it('every teaching place carries the dated re-review, what was told to us, and what is still open', () => {
    for (const p of TEACHING_PLACES) {
      const t = place(MODULE, p);
      expect(t, p).toContain(REVIEW);
      expect(t, `${p} says what is still open`).toMatch(/still open|open questions?/i);
      expect(t, `${p} marks the newsletter as reported`).toMatch(/reported|told (to )?us/i);
    }
  });

  it('the figures appear only as the maker’s own, beside the word that says so', () => {
    for (const p of ['lesson', 'youth', 'teen', 'senior']) {
      const t = place(MODULE, p);
      expect(t, p).toContain('43 percent');
      expect(t, `${p} says who supplied the figures`).toMatch(
        /maker's own|company's own|came from the company|supplied by|project's own|its makers|the people who built/i
      );
    }
  });

  it('no reader place claims the house is fully offline', () => {
    for (const p of READER_PLACES) {
      const t = place(MODULE, p).replace(/(do not|does not|will not) (claim|say) (we are |our stack is |to be )?(fully|wholly) offline/gi, '');
      expect(t, p).not.toMatch(/\b(we are|our stack is|the house is) (fully|wholly|completely) offline/i);
    }
    for (const p of TEACHING_PLACES) expect(place(MODULE, p), p).toMatch(/(do not|not|will not) (say|claim)[^.]{0,40}(offline|never go out)/i);
  });
});

// -----------------------------------------------------------------------------
// The house, measured. If one of these fails, the repository changed: edit the
// lesson's words and rebuild (node scripts/sov106-fill.mjs --rebuild) so the
// page keeps telling the truth, in either direction (DR-0100). When the
// network-off run is made, or the weights are built into the images, the
// lesson's OUR OWN HOUSE paragraphs change with it.
// -----------------------------------------------------------------------------
describe('our own house: every claim the lesson makes is still true of the repository', () => {
  const whisperDocker = src('infra/church-gpu-node/whisper-gpu/Dockerfile');
  const whisperServer = src('infra/church-gpu-node/whisper-gpu/server.py');
  const voiceDocker = src('infra/voice-studio/Dockerfile');
  const voiceServer = src('infra/voice-studio/server.py');
  const compose = src('infra/church-gpu-node/docker-compose.yml');

  it('both GPU services name their model in a setting and load it on the first request, not at build', () => {
    expect(whisperDocker).toMatch(/WHISPER_MODEL=large-v3-turbo/);
    expect(whisperServer).toMatch(/_model = None/);
    expect(whisperServer).toMatch(/if _model is None:\s*\n\s*_model = WhisperModel\(/);
    expect(voiceServer).toMatch(/_tts = None/);
    expect(voiceServer).toMatch(/os\.environ\.get\("VOICE_MODEL", "tts_models\/multilingual\/multi-dataset\/xtts_v2"\)/);
  });

  it('neither image builds the model in: no model fetch at build time in either Dockerfile', () => {
    for (const d of [whisperDocker, voiceDocker]) {
      expect(d).toMatch(/HF_HOME=\/models/);
      expect(d).not.toMatch(/RUN[^\n]*(snapshot_download|WhisperModel\(|TTS\(|huggingface-cli download|from_pretrained)/);
    }
  });

  it('the models folder is a mounted volume whose own note says it keeps the downloaded weights', () => {
    expect(compose).toMatch(/Persist the downloaded model weights so a restart does not re-download\./);
    expect(compose).toMatch(/whisper-models:\/models/);
    expect(compose).toMatch(/voice-models:\/models/);
  });

  it('the voice service header says nothing leaves the network, as the lesson reports', () => {
    expect(voiceDocker).toMatch(/Nothing leaves the network/);
    for (const p of ['lesson', 'teen', 'senior']) expect(place(MODULE, p), p).toMatch(/nothing leaves the network/i);
  });

  it('no network-off run of either service is claimed, and the lesson names it as the next step', () => {
    for (const p of TEACHING_PLACES) {
      expect(place(MODULE, p), p).toMatch(/not yet (run|tested)|have not (yet )?(run|tested)|no network-off run|neither has yet been run|have not tested/i);
    }
  });
});

describe('provenance: the generator', () => {
  it('names the thread, fills every verse from the KJV on disk, and measures before it splices', () => {
    const g = src('scripts/sov106-fill.mjs');
    expect(g).toMatch(/1a1c5c3097f15700/);
    expect(g).toMatch(/import \{ kjvText \} from '\.\/lib\/kjv\.mjs'/);
    expect(g).toMatch(/return `"\$\{t\}" \(\$\{r\}\)`/);
    expect(g.indexOf('fourBandFaults(filled)')).toBeGreaterThan(0);
    expect(g.indexOf('fourBandFaults(filled)')).toBeLessThan(g.indexOf('writeFileSync(CATALOG'));
  });
});

describe('the four bands, measured on this tree', () => {
  it('passes the house four-band ladder with no faults', () => {
    expect(fourBandFaults(MODULE)).toEqual([]);
  });

  it('the measurements are what the record says they are', () => {
    // MEASURED 2026-12-01 by scripts/sov106-fill.mjs --dry: adult 2,066 prose
    // words; child 0.515 / youth 0.615 / teen 0.610 / senior 0.687; grades
    // 1.69 < 3.73 < 4.62 < 7.00; worst overlap 0.125. Pinned with tolerance.
    expect(words(MODULE.lesson)).toBeGreaterThanOrEqual(1900);
    const g = Object.fromEntries(FOUR_BANDS.map((b) => [b, fk(MODULE.levels[b])]));
    expect(g.child).toBeLessThanOrEqual(5.0);
    expect(g.teen).toBeLessThanOrEqual(6.0);
    expect(g.senior).toBeLessThanOrEqual(10.0);
    let worst = 0;
    for (let i = 0; i < FOUR_BANDS.length; i += 1) {
      for (let j = i + 1; j < FOUR_BANDS.length; j += 1) worst = Math.max(worst, overlapOf(MODULE.levels[FOUR_BANDS[i]], MODULE.levels[FOUR_BANDS[j]]));
      worst = Math.max(worst, overlapOf(MODULE.levels[FOUR_BANDS[i]], MODULE.lesson));
    }
    expect(worst).toBeLessThan(0.25);
  });
});
