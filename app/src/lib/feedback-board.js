// The steward's board of notes: one shape for every note, where each one stands, and the two moves the board had wrong (DR-2664).
// A note read from the database carries its words in one line ("Not working: ... | Missing: ..."), and the board read only the three boxes of
// the form, so every such note was a blank "Tester note" with nothing to act on.
import { noteParts } from './intake-outcome.js';

export const WHERE = Object.freeze({ waiting: 'Waiting on us', working: 'Being worked on', asked: 'Waiting on them', done: 'Finished' });
const AT = { promoted: 'working', 'in-progress': 'working', 'needs-info': 'asked', fixed: 'done', declined: 'done' };
export const whereOf = (status) => AT[status] || 'waiting';

// The doors keep four words of their own (0216).
const DOOR_SAYS = { reading: 'in-progress', answered: 'fixed', closed: 'declined' };
const TO_DOOR = {
  new: 'new',
  reviewed: 'reading',
  promoted: 'reading',
  'in-progress': 'reading',
  'needs-info': 'reading',
  fixed: 'answered',
  declined: 'closed',
};

/** Every note once, with its words, its page, and the move just made laid over it. */
export function boardNotes(sent = [], { triaged = {}, gone = new Set(), areaName = () => '' } = {}) {
  const byId = new Map();
  for (const f of sent || []) if (f && f.id && !gone.has(f.id)) byId.set(f.id, { ...(byId.get(f.id) || {}), ...f });
  return [...byId.values()].map((f) => {
    const p = f.whatsWorking || f.whatsNot || f.whatsMissing ? null : noteParts(f);
    const made = triaged[f.id];
    return {
      ...f,
      ...(p ? { whatsWorking: p.working, whatsNot: p.not, whatsMissing: p.missing, rating: f.rating || p.rating, categories: f.categories || p.tags } : {}),
      area: f.area || areaName(f.currentView) || f.currentView || '',
      triageStatus: made ? made.status : DOOR_SAYS[f.triageStatus] || f.triageStatus || 'new',
      triageNotes: made?.notes || f.triageNotes || '',
    };
  });
}

/** A note a visitor sent from a door is kept in its own table, under its own words. */
export async function settleDoorNote({ supabase, id, status, notes = '' }) {
  const why = String(notes || '').trim();
  try {
    const { data, error } = await supabase
      .from('door_feedback')
      .update({ status: TO_DOOR[status] || 'reading', ...(why ? { office_note: why.slice(0, 2000) } : {}) })
      .eq('id', id)
      .select('id');
    if (error) return { ok: false, reason: error.message };
    return data?.length ? { ok: true, reason: '' } : { ok: false, reason: 'this account may not change it' };
  } catch (e) {
    return { ok: false, reason: e?.message || 'no answer' };
  }
}

/** Delete it where it is kept. One written on this phone that never reached the database is only here, and only here is it deleted. */
export async function deleteNote({ supabase, note }) {
  try {
    const { data, error } = await supabase
      .from(note.source === 'door' ? 'door_feedback' : 'feedback')
      .delete()
      .eq('id', note.id)
      .select('id');
    const onlyHere = !note.userId && note.source !== 'door';
    if (error) return onlyHere ? { ok: true, reason: '' } : { ok: false, reason: error.message };
    return data?.length || onlyHere ? { ok: true, reason: '' } : { ok: false, reason: 'this account may not delete it' };
  } catch (e) {
    return { ok: false, reason: e?.message || 'no answer' };
  }
}
