// whose-voice — the one answer to "whose voice reads this?", asked by every reader (DR-2426).
//
// Darrell 2026-12-27: "Sometimes I hear a man's voice others a womans... I want to have total control...
// for me and users." The page reader took the System voice for a woman and the lesson player took the
// same System voice for a man; the small readers (children's stories, quiz answers, study pages) and the
// Bible's narrator never looked at the pick at all. They all ask here now.
import { SYSTEM_VOICE_ID, houseVoiceKeyOf, isPersonVoiceId, isSystemVoiceId, loadReadingVoiceId, personKeyOf } from './reading-voice.js';
import { DEVICE_VOICES } from './device-voice.js';
import { SEED_PERSONAL_VOICES, SYSTEM_VOICE } from './voice-registry.js';
import { classifyVoiceGender, resolveVoiceURIForId, standInVoiceURI } from './voice-assignment.js';
import { DEFAULT_PITCH } from './voice-shape.js';
import { deviceVoiceForPin, newReadingPin } from './reading-voice-pin.js';

/** 'male' or 'female' for a pick. The house voice is the man's unless the woman's was picked. Pure. */
export function genderOfPick(id, people = SEED_PERSONAL_VOICES) {
  const ours = houseVoiceKeyOf(id);
  if (ours) return DEVICE_VOICES[ours] && DEVICE_VOICES[ours].kind === 'female' ? 'female' : 'male';
  if (isPersonVoiceId(id)) {
    const p = (people || []).find((x) => x && x.personKey === personKeyOf(id));
    return p && p.gender === 'female' ? 'female' : 'male';
  }
  return 'male';
}

/** Which of our own voices a pick is made in: 'male', 'female', or one kept by name, 'john' (DR-2533). Pure. */
export function voiceKeyOfPick(id, people = SEED_PERSONAL_VOICES) {
  const ours = houseVoiceKeyOf(id);
  return ours && DEVICE_VOICES[ours] ? ours : genderOfPick(id, people);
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

/** The phone voice a house pick speaks in. A phone voice pinned to the System voice stays the listener's choice. */
export function houseVoiceURI(id, { assignments, overrides, available } = {}) {
  if ((!id || id === SYSTEM_VOICE_ID) && overrides && overrides[SYSTEM_VOICE.id])
    return resolveVoiceURIForId(SYSTEM_VOICE.id, { assignments, overrides, available });
  const got = phoneVoiceFor(id, available, { preferredURI: standInVoiceURI(assignments, SYSTEM_VOICE.id) });
  return got.voice ? got.voice.voiceURI : undefined;
}

/**
 * The pitch a reading speaks at: a stand-in's own (a man read low on a phone with no man), else the sound
 * the listener shaped, else the engine's. A neutral 1 from the cast used to win over the shaped sound.
 */
export function readingPitch({ id, voices, uri, castPitch, shaped = DEFAULT_PITCH }) {
  if (Number.isFinite(Number(castPitch)) && Number(castPitch) !== 1) return castPitch;
  if (Math.abs(shaped - DEFAULT_PITCH) >= 0.001) return shaped;
  const house = isSystemVoiceId(id) ? phoneVoiceFor(id, voices, { preferredURI: uri }).pitch : undefined;
  if (Number.isFinite(house)) return house;
  return castPitch == null ? undefined : 1;
}
