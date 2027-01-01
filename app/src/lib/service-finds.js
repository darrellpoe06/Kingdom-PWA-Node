// What a service gave, and where something was said (DR-2650): the two reads the screens make of 0495.
import { supabase } from './supabase.js';
import { churchInstanceId } from './church-instance.js';

/** Pure. 3903 is '1:05:03'. */
export const mmss = (s) => {
  const n = Math.max(0, Math.floor(s));
  const two = (x) => String(x).padStart(2, '0');
  return n >= 3600 ? `${Math.floor(n / 3600)}:${two(Math.floor(n / 60) % 60)}:${two(n % 60)}` : `${Math.floor(n / 60)}:${two(n % 60)}`;
};
/** Where to hear it: a few seconds before, so the first word is not missed. The app's own player opens it (DR-2643). */
export const hearAt = (videoId, at) => `https://www.youtube.com/watch?v=${videoId}${Number.isFinite(at) && at > 3 ? `&t=${Math.floor(at) - 3}` : ''}`;

/** { ok, moments, timed } for one service; ok with no moments when the house has not read it yet. */
export async function momentsOf(videoId) {
  try {
    const { data, error } = await supabase.from('service_moments').select('moments,timed').eq('video_id', videoId).limit(1);
    return error ? { ok: false } : { ok: true, moments: data?.[0]?.moments || null, timed: !!data?.[0]?.timed };
  } catch {
    return { ok: false };
  }
}
/** Every service where these words were said, the best first. { ok, found: [{ video_id, title, service_date, spots: [{ at, w }], near }] } */
export async function findSaid(words) {
  const church = await churchInstanceId().catch(() => null);
  if (!church) return { ok: false };
  try {
    const { data, error } = await supabase.rpc('service_words_find', { p_instance: church, p_words: words });
    return error ? { ok: false } : { ok: true, found: data || [] };
  } catch {
    return { ok: false };
  }
}
