// whose-voice — the one answer to "whose voice reads this?", asked by every reader (DR-2426).
//
// Darrell 2026-12-27: "Sometimes I hear a man's voice others a womans... I want to have total control...
// for me and users." The page reader took the System voice for a woman and the lesson player took the
// same System voice for a man; the small readers (children's stories, quiz answers, study pages) and the
// Bible's narrator never looked at the pick at all. They all ask here now.
import { HOUSE_WOMAN_ID, isPersonVoiceId, isSystemVoiceId, loadReadingVoiceId, personKeyOf } from './reading-voice.js';
import { SEED_PERSONAL_VOICES } from './voice-registry.js';
import { classifyVoiceGender } from './voice-assignment.js';
import { deviceVoiceForPin, newReadingPin } from './reading-voice-pin.js';

/** 'male' or 'female' for a pick. The house voice is the man's unless the woman's was picked. Pure. */
export function genderOfPick(id, people = SEED_PERSONAL_VOICES) {
  if (id === HOUSE_WOMAN_ID) return 'female';
  if (isPersonVoiceId(id)) {
    const p = (people || []).find((x) => x && x.personKey === personKeyOf(id));
    return p && p.gender === 'female' ? 'female' : 'male';
  }
  return 'male';
}

/** How low or high a phone's voice reads when it has none of the kind that was picked (DR-0138). Pure. */
export function pitchToward(gender, voice) {
  const has = voice ? classifyVoiceGender(voice) : 'unknown';
  if (has === gender) return 1;
  if (gender === 'male') return 0.75;
  return has === 'male' ? 1.25 : 1;
}

/**
 * The phone's own voice for a pick: { voice, pitch, matched, gender }. `voice` null means the phone's
 * default. A phone voice picked by name is used as picked, and `matched` is false when it is not here.
 */
export function phoneVoiceFor(id, voices = [], { preferredURI } = {}) {
  const list = (Array.isArray(voices) ? voices : []).filter((v) => v && v.voiceURI);
  if (!isSystemVoiceId(id) && !isPersonVoiceId(id)) {
    const picked = list.find((v) => v.voiceURI === id) || null;
    return { voice: picked, pitch: undefined, matched: !!picked, gender: picked ? classifyVoiceGender(picked) : 'unknown' };
  }
  const gender = genderOfPick(id);
  const got = deviceVoiceForPin(newReadingPin(gender), { voices: list, preferredURI });
  const voice = got.uri ? list.find((v) => v.voiceURI === got.uri) || null : null;
  return { voice, pitch: got.matched ? undefined : pitchToward(gender, voice), matched: got.matched, gender };
}

/** The same, for the pick saved on this device right now. Never throws. */
export function myPhoneVoice(voices, opts) {
  try {
    return phoneVoiceFor(loadReadingVoiceId(), voices, opts);
  } catch {
    return { voice: null, pitch: undefined, matched: false, gender: 'male' };
  }
}
