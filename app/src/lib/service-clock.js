// The clock for a service (DR-2570, 0461): the time it is, what is going on, and the time left in it. The same for the speaker,
// the booth and the office, because all of them read the same start.
import { supabase } from './supabase.js';
import { leftUntil } from './church-wall.js';

const MIN = 60000;
const call = async (fn, args) => {
  try {
    const { data, error } = await supabase.rpc(fn, args);
    return error ? { ok: false, code: error.code || '' } : { ok: true, data };
  } catch {
    return { ok: false, code: '' };
  }
};
export const readClock = (instance) => call('church_clock', { p_instance: instance });
export const startClock = (instance, title, minutes) => call('church_clock_start', { p_instance: instance, p_title: title, p_minutes: Math.round(minutes) });
export const setClock = (instance, minutes) => call('church_clock_set', { p_instance: instance, p_minutes: Math.round(minutes) });
export const stopClock = (instance) => call('church_clock_set', { p_instance: instance, p_done: true });
export const nextForWall = (key) => call('wall_next_service', { p_key: key });
export async function pastClocks(instance) {
  try {
    const { data, error } = await supabase
      .from('church_clocks')
      .select('id, title, minutes, began_at, ended_at')
      .eq('instance_id', instance)
      .not('ended_at', 'is', null)
      .order('began_at', { ascending: false })
      .limit(12);
    return error ? null : data;
  } catch {
    return null;
  }
}

/** The countdown opens on the wall by itself this long before a service. */
export const OPENS_MIN = 15;
/** The last minutes, when the time left is told a little more plainly. */
export const LAST_MIN = 5;

/** A part of the wall's plan that is long past its time was left up; nobody is speaking against it, so the time it is stands alone (DR-2575). */
export const LEFT_UP_MIN = 20;

/** Pure. What the clock says at `now`: { time, title, left, note, state } — state is 'before', 'on', 'last', 'over' or 'quiet'. */
export function clockFace(clock, now) {
  const time = new Date(now).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', timeZone: 'America/Chicago' });
  const r = clock?.running;
  if (r?.since) {
    const end = new Date(r.since).getTime() + Number(r.minutes) * MIN;
    const left = leftUntil(end, now);
    if (left) return { time, title: r.title, left, note: `left for ${r.title}`, state: end - now <= LAST_MIN * MIN ? 'last' : 'on' };
    if (r.by === 'plan' && now - end > LEFT_UP_MIN * MIN) return { time, title: r.title, left: '', note: `${r.title} is still up on the wall`, state: 'quiet' };
    // Past the time: counted up, so it is known by how much.
    return {
      time,
      title: r.title,
      left: leftUntil(now + Math.floor((now - end) / 1000) * 1000, now) || '0:00',
      note: `past the time for ${r.title}`,
      state: 'over',
    };
  }
  const starts = clock?.service?.starts_at ? new Date(clock.service.starts_at).getTime() : 0;
  if (starts > now) return { time, title: clock.service.title, left: leftUntil(starts, now), note: `until ${clock.service.title}`, state: 'before' };
  return { time, title: '', left: '', note: '', state: 'quiet' };
}

/** Pure. A wall that is only saying welcome counts down to the service instead; anything somebody put up is left alone. */
export function countdownFor(scene, service, now) {
  if (scene?.kind !== 'welcome' || !service?.starts_at) return null;
  const left = new Date(service.starts_at).getTime() - now;
  if (left > OPENS_MIN * MIN || left < -2 * MIN) return null;
  return { kind: 'countdown', title: `${service.title} begins in`, done: 'Welcome!', until: service.starts_at, look: 'wine' };
}

/** The part of the order the speaker has, and its minutes. */
export function speakersPart(segments = []) {
  const s = segments.find((x) => /sermon|message|the word|preach|spoken word/i.test(x.title || '')) || segments.find((x) => x.sector === 'pulpit');
  return { title: s?.title || 'The message', minutes: Number(s?.plannedMinutes) > 0 ? Number(s.plannedMinutes) : 35 };
}
