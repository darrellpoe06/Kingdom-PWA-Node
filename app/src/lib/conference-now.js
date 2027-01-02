// =============================================================================
// conference-now: which conference this is, and whether it is over (DR-2715)
// =============================================================================
// Measured 2027-01-02: the office had put up the 78th (July 14 - 16, 2027) and every visitor was
// shown the 77th, which ended in July 2026, from words written in the app. Two rows were active, and
// each page took whichever came back first. ONE rule now, used by the public page, the registration
// link, the office's setup and the check-in: the next one that is not over.
// Nothing here is guessed: a date nobody can read means "not known", never "over".
// =============================================================================
import { useCallback, useEffect, useState } from 'react';
import supabase from './supabase.js';
import { churchDateKey } from './home-week.js';

const CHURCH_SLUG = 'colg';

const MONTHS = ['jan', 'feb', 'mar', 'apr', 'may', 'jun', 'jul', 'aug', 'sep', 'oct', 'nov', 'dec'];
const pad = (n) => String(n).padStart(2, '0');

/** The last day, as YYYY-MM-DD, from the dates picked or from the words typed ("July 14 - 16, 2027"); null when it cannot be read. */
export function lastDayOf(conf) {
  if (!conf) return null;
  if (conf.endDate || conf.startDate) return String(conf.endDate || conf.startDate).slice(0, 10);
  const words = String(conf.datesLabel || '').toLowerCase();
  const year = /\b(20\d\d)\b/.exec(words)?.[1];
  const months = [...words.matchAll(/\b(jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*/g)];
  if (!year || !months.length) return null;
  const last = months[months.length - 1];
  const days = [
    ...words
      .slice(last.index)
      .replace(/\b20\d\d\b/g, ' ')
      .matchAll(/\b(\d{1,2})(?:st|nd|rd|th)?\b/g),
  ]
    .map((m) => Number(m[1]))
    .filter((n) => n >= 1 && n <= 31);
  return `${year}-${pad(MONTHS.indexOf(last[1]) + 1)}-${pad(days.length ? days[days.length - 1] : 31)}`;
}

/** Over only when its last day is known and has passed. */
export function isOver(conf, today = churchDateKey()) {
  const last = lastDayOf(conf);
  return Boolean(last && last < today);
}

/** The conference to show: the soonest one still to come; then one with no date yet, begun after the last one was held; then the last one held. */
export function pickConference(list, today = churchDateKey()) {
  const rows = (Array.isArray(list) ? list : []).filter((c) => c && c.status !== 'archived' && c.status !== 'draft');
  const dated = rows.map((c) => ({ c, last: lastDayOf(c) }));
  const soonest = dated.filter((d) => d.last && d.last >= today).sort((a, b) => a.last.localeCompare(b.last))[0];
  if (soonest) return soonest.c;
  const held = dated.filter((d) => d.last).sort((a, b) => b.last.localeCompare(a.last))[0];
  const undated = dated.filter((d) => !d.last && (!held || String(d.c.createdAt || '').slice(0, 10) > held.last));
  return undated.at(-1)?.c || held?.c || null;
}

/** The registrations that belong to this conference, and the ones sent in for another. */
export function forThisConference(regs, conf) {
  const mine = [];
  const others = [];
  for (const r of regs || []) (!conf || !r.conferenceName || r.conferenceName === conf.name ? mine : others).push(r);
  return { mine, others };
}

/** What the office has put up, for anybody, signed in or not. */
export async function loadChurchConferences(client = supabase) {
  const ask = client.rpc('church_conferences', { p_slug: CHURCH_SLUG });
  let t;
  const late = new Promise((done) => {
    t = setTimeout(() => done({ data: null, error: { message: 'no answer in time' } }), 10000);
  });
  try {
    const { data, error } = await Promise.race([ask, late]);
    if (error || !Array.isArray(data)) return { ok: false, conferences: [] };
    return {
      ok: true,
      conferences: data.map((c) => ({
        id: c.id,
        name: c.name,
        theme: c.theme || '',
        host: c.host || '',
        location: c.location || '',
        startDate: c.start_date || null,
        endDate: c.end_date || null,
        datesLabel: c.dates_label || '',
        livestreamUrl: c.livestream_url || '',
        siteUrl: c.site_url || '',
        status: c.status || 'active',
        createdAt: c.created_at || null,
        sessions: Array.isArray(c.sessions) ? c.sessions : [],
      })),
    };
  } catch {
    return { ok: false, conferences: [] };
  } finally {
    clearTimeout(t);
  }
}

/** { state: 'reading' | 'failed' | 'none' | 'over' | 'open', conf, again }. What a visitor is shown, and whether they may register. */
export function useConferenceNow(load = loadChurchConferences) {
  const [read, setRead] = useState({ state: 'reading', conf: null });
  const [turn, setTurn] = useState(0);
  useEffect(() => {
    let here = true;
    load().then((r) => {
      if (!here) return;
      const conf = r.ok ? pickConference(r.conferences) : null;
      setRead({ state: !r.ok ? 'failed' : !conf ? 'none' : isOver(conf) ? 'over' : 'open', conf });
    });
    return () => {
      here = false;
    };
  }, [load, turn]);
  const again = useCallback(() => {
    setRead({ state: 'reading', conf: null });
    setTurn((n) => n + 1);
  }, []);
  return { ...read, again };
}
