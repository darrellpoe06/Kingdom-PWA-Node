// The church's LED wall, run from the app (DR-2529, 0451). One computer at the church is the wall: it asks what to show with its own
// key. Whoever is given IT, AI or media, and the office, says what it shows, from any phone or computer.
import { supabase } from './supabase.js';

export const WALL_KEY = 'church-wall-key';
/** The words a person sees for each kind of thing the wall shows. */
export const KINDS = Object.freeze({
  welcome: 'Welcome',
  black: 'Black',
  picture: 'Picture',
  video: 'Video',
  film: 'Video',
  word: 'The Word',
  words: 'Words',
  countdown: 'Countdown',
});

export function sceneName(s) {
  if (!s) return 'Nothing yet';
  if (s.kind === 'word') return s.slide?.title || KINDS.word;
  return s.title || KINDS[s.kind] || 'Nothing yet';
}

const kept = () => {
  try {
    return window.localStorage;
  } catch {
    return null;
  }
};
export const wallKey = () => kept()?.getItem(WALL_KEY) || '';
export const keepWallKey = (k) => (k ? kept()?.setItem(WALL_KEY, k) : kept()?.removeItem(WALL_KEY));
/** This same app, as the wall. */
export const wallAddress = (loc = window.location) => `${loc.origin}/lovecorner/app/?wall=1`;
/** The window the wall has when it is opened on another monitor of the computer that runs it (DR-2613). */
export const WALL_WINDOW = 'church-wall-monitor';

const call = async (fn, args, client = supabase) => {
  try {
    const { data, error } = await client.rpc(fn, args);
    return error ? { ok: false, code: error.code || '' } : { ok: true, data };
  } catch {
    return { ok: false, code: '' };
  }
};
export const readControls = (instance) => call('wall_now', { p_instance: instance });
export const connectThisComputer = (instance, name) => call('wall_connect', { p_instance: instance, p_name: name });
export const takeScreenOff = (id) => call('wall_disconnect', { p_screen: id });
export const askTheWall = (key, says) => call('wall_asks', { p_key: key, p_says: says });
export const readPlan = (key, plan) => call('wall_plan', { p_key: key, p_plan: plan });
/** A key pressed on the wall computer itself. `at` is when, for one pressed while the internet was away. */
export const pressedHere = (key, plan, part, at) => call('wall_pressed', { p_key: key, p_plan: plan, p_part: part, p_at: new Date(at).toISOString() });
export const goTo = (instance, plan, part) => call('wall_go', { p_instance: instance, p_plan: plan, p_part: part });
export const holdPlan = (instance, held) => call('wall_hold', { p_instance: instance, p_held: held });
export const endPlan = (instance) => call('wall_plan_ends', { p_instance: instance });
/** A key pressed on the wall computer while a scripture is up: the screen after it, or before it. Only the Word moves this way. */
export const wordMoved = (key, scene) => call('wall_word_moves', { p_key: key, p_scene: scene });
export const readPicture = (key, piece) => call('wall_picture', { p_key: key, p_piece: piece });

/** Put it up, then ring the bell so the wall asks now and not at its next turn. The bell says nothing but "ask again". */
export async function putOnWall(instance, scene, ring) {
  const got = await call('wall_put', { p_instance: instance, p_scene: scene });
  if (got.ok) ring?.();
  return got;
}

/** Rings, and hears, "ask again". Where the live road is down the wall still asks on its own turn. */
export function wallBell(bell, onRing) {
  if (!bell || !supabase?.channel) return { ring() {}, close() {} };
  const channel = supabase.channel(`wall-${bell}`, { config: { broadcast: { self: false } } });
  try {
    if (onRing) channel.on('broadcast', { event: 'ask' }, onRing);
    channel.subscribe();
  } catch {
    /* it asks on its own turn */
  }
  return {
    ring() {
      try {
        channel.send({ type: 'broadcast', event: 'ask', payload: {} });
      } catch {
        /* it asks on its own turn */
      }
    },
    close() {
      try {
        supabase.removeChannel(channel);
      } catch {
        /* already gone */
      }
    },
  };
}

/** How long until the wall asks again: often while somebody is running it, seldom while nobody is, so a day of a still wall costs little. */
export const ASK_BUSY_MS = 2000;
export const ASK_STILL_MS = 15000;
export const BUSY_FOR_MS = 20 * 60 * 1000;
export const nextAsk = (sinceChange) => (sinceChange < BUSY_FOR_MS ? ASK_BUSY_MS : ASK_STILL_MS);
/** A screen that has not asked for longer than its slowest turn is not there. */
export const isThere = (screen, now) => !!screen?.seen_at && now - new Date(screen.seen_at).getTime() < ASK_STILL_MS + 15000;

/** '4:59', '1:02:09', '2 days 3:00:00'; '' when the time has come. */
export function leftUntil(until, now) {
  const s = Math.ceil((new Date(until).getTime() - now) / 1000);
  if (!(s > 0)) return '';
  const two = (n) => String(n).padStart(2, '0');
  const d = Math.floor(s / 86400);
  const h = Math.floor((s % 86400) / 3600);
  const m = Math.floor((s % 3600) / 60);
  return `${d ? `${d} day${d === 1 ? '' : 's'} ` : ''}${h || d ? `${h}:${two(m)}` : m}:${two(s % 60)}`;
}

/** Where a playing video should be by now, so a wall that comes back joins it in the right place. A live stream has no place. */
export function videoAt(s, now) {
  const from = Number(s?.from) || 0;
  if (s?.live) return 0;
  return s?.playing && s.since ? Math.max(0, from + (now - s.since) / 1000) : from;
}

/** Why YouTube will not play it, and what to do. */
export const wontPlay = (n) =>
  [100, 2, 5].includes(Number(n))
    ? 'YouTube cannot play this video. It may have been taken down or made private. Choose another one.'
    : 'YouTube does not let this video play outside YouTube. Choose another upload of it.';
/** What the wall computer itself says about the video that is up. Nothing is claimed that it did not say. */
export function videoOnWall(video, there) {
  if (!there) return { ok: false, words: 'The wall computer is not on, so nobody at church is seeing this. It is playing here only.' };
  const says = there.says || {};
  if (says.sound === false) return { ok: false, words: 'The wall is waiting for somebody to press Start the wall on it.' };
  if (says.v !== (video.video || video.piece)) return { ok: false, words: 'The wall computer has not said it is playing this yet.' };
  if (says.trouble) return { ok: false, words: wontPlay(says.trouble) };
  if (says.state === 1) return { ok: true, words: 'Playing on the wall.' };
  if (says.state === 2 || video.playing === false) return { ok: true, words: 'Paused on the wall.' };
  if (says.state === 0) return { ok: true, words: 'It has finished on the wall.' };
  return { ok: false, words: 'The wall has it, and it has not started to play.' };
}

export async function loadPieces(instance) {
  try {
    const { data, error } = await supabase
      .from('church_wall_pieces')
      .select('id, name, scene, made_at')
      .eq('instance_id', instance)
      .order('made_at', { ascending: false })
      .limit(60);
    return error ? null : data;
  } catch {
    return null;
  }
}
export async function pieceForStaff(id) {
  const { data } = await supabase.from('church_wall_pieces').select('picture').eq('id', id).maybeSingle();
  return data?.picture || '';
}
export async function keepPiece(instance, name, scene, picture = null) {
  try {
    const { data, error } = await supabase
      .from('church_wall_pieces')
      .insert({ instance_id: instance, name: name.slice(0, 120), scene, picture })
      .select('id, name, scene, made_at')
      .single();
    return error ? null : data;
  } catch {
    return null;
  }
}
export async function removePiece(id) {
  const { error } = await supabase.from('church_wall_pieces').delete().eq('id', id);
  return !error;
}
