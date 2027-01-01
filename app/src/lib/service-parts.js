// The parts of a service, in order, each with the time it starts (DR-2626). Read from the Order of Service, which is the
// congregation's to read (0293). A Sunday nobody has opened yet follows the Sunday before it, as it does there (DR-2558).
import supabase from './supabase.js';
import { computeSchedule, lastOrderOf, parseClock, readyLines, toProgramShape, toSegmentShape, whoText } from './service-program.js';

/** The order for the service at this hour on this day: the one nearest that hour, and the later version when a day has two at one time. */
export function orderFor(programs, day, clock) {
  const at = parseClock(clock);
  const far = (p) => (parseClock(p.startTime) === null || at === null ? 0 : Math.abs(parseClock(p.startTime) - at));
  return (
    programs
      .filter((p) => p.serviceDate === day && p.status !== 'archived')
      .sort((a, b) => far(a) - far(b) || String(b.updatedAt || '').localeCompare(String(a.updatedAt || '')))[0] || null
  );
}
export function partsOfService(program, segments, clock) {
  return computeSchedule(segments, clock || program?.startTime).map((s) => ({
    id: s.id,
    at: s.startClock,
    title: s.title,
    who: whoText(s),
    minutes: s.plannedMinutes,
  }));
}

/** { ready, parts } for one service. `ready`: nobody has opened this Sunday yet, so these are the usual parts. Never throws; null when it cannot be read. */
export async function readParts(day, clock, client = supabase) {
  try {
    const { data, error } = await client
      .from('church_service_programs')
      .select('*')
      .neq('status', 'archived')
      .lte('service_date', day)
      .order('service_date', { ascending: false })
      .limit(20);
    if (error) return null;
    const programs = (data || []).map(toProgramShape);
    const lines = async (id) => {
      const r = await client.from('church_service_segments').select('*').eq('program_id', id).order('sort_order');
      return r.error ? null : (r.data || []).map(toSegmentShape);
    };
    const own = orderFor(programs, day, clock);
    const mine = own ? await lines(own.id) : [];
    if (mine === null) return null;
    if (mine.length) return { ready: false, parts: partsOfService(own, mine, clock) };
    if (new Date(`${day}T12:00:00Z`).getUTCDay() !== 0 || !programs.length) return { ready: false, parts: [] };
    const last = lastOrderOf(programs, 'sunday', day);
    const before = last ? await lines(last.id) : [];
    return { ready: true, parts: partsOfService(null, readyLines({ id: `sunday:${day}`, serviceDate: day }, programs, before || []), clock) };
  } catch {
    return null;
  }
}
