// =============================================================================
// use-church-projects — the church's one project board (DR-2327)
// =============================================================================
// Darrell 2026-12-24, his phone beside Christina's: "It should say the same... all the
// church membership is going to be looking at this."
//
// The board lives in the church's own record (0385). Every phone reads it from there,
// hears a change as it is made, and reads again when the app comes back to the front.
// What this phone kept before (since 2026-07-13) goes up once, when a steward opens the
// board. A copy of the last reading is kept for a phone with no signal, and it is shown
// as what it is: the starting list in the code is never shown as the church's board.
// =============================================================================
import { useCallback, useEffect, useRef, useState } from 'react';
import supabase from './supabase.js';
import { makeProject, nextStage, SEED_PROJECTS } from './church-projects.js';

const OLD_KEY = 'poetech-church-projects-v1';
const BROUGHT_KEY = 'poetech-church-projects-brought';
const LAST_KEY = 'poetech-church-board-last';
const read = (k) => {
  try {
    return JSON.parse(localStorage.getItem(k) || 'null');
  } catch {
    return null;
  }
};
const keep = (k, v) => {
  try {
    localStorage.setItem(k, JSON.stringify(v));
  } catch {
    /* no room, or a private window */
  }
};

/** What this phone changed and never shared: its own projects, and starting ones it moved. Pure. */
export function heldHere(rows, seeds = SEED_PROJECTS) {
  const start = new Map(seeds.map((s) => [s.id, s]));
  const same = (a, b) => ['title', 'areaId', 'stage', 'owner', 'dueOn', 'notes'].every((k) => (a[k] || '') === (b[k] || ''));
  return (Array.isArray(rows) ? rows : []).filter((r) => r?.id && r.title && !(start.has(r.id) && same(r, start.get(r.id))));
}

const row = (p) => ({
  title: p.title.trim(),
  area_id: p.areaId,
  stage: p.stage,
  owner: p.owner,
  due_on: p.dueOn ? p.dueOn.slice(0, 10) : null,
  notes: p.notes,
});

// The day it was finished goes only when somebody set or changed it; the record writes it by itself when a project is marked done.
// The start goes the same way, only when it was changed (DR-2671).
const changed = (p, was, key, column) =>
  (p[key] || '').slice(0, 10) === (was?.[key] || '').slice(0, 10) ? {} : { [column]: p[key] ? p[key].slice(0, 10) : null };
const days = (p, was) => ({ ...changed(p, was, 'doneOn', 'done_on'), ...changed(p, was, 'startOn', 'start_on') });

export const CLOUD = {
  board: () => supabase.rpc('church_board'),
  bring: (instance, rows) => supabase.rpc('bring_church_projects', { p_instance: instance, p_rows: rows }),
  add: (instance, p, db = supabase) =>
    db
      .from('church_projects')
      .insert({ instance_id: instance, key: p.id, ...row(p), ...days(p) })
      .select('key'),
  change: (instance, id, patch) => supabase.from('church_projects').update(patch).eq('instance_id', instance).eq('key', id).select('key'),
  hear: (onChange) => {
    const ch = supabase
      .channel('church_projects-board')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'church_projects' }, onChange)
      .subscribe();
    return () => supabase.removeChannel(ch);
  },
};

export function useChurchBoard(io = CLOUD) {
  const [state, setState] = useState(() => {
    const last = read(LAST_KEY);
    return { status: 'loading', projects: last?.projects || [], at: last?.at || null, member: false, canEdit: false, instance: null };
  });
  const [said, setSaid] = useState('');
  const [bad, setBad] = useState('');
  const bringing = useRef(false);

  const load = useCallback(async () => {
    let r;
    try {
      r = await io.board();
    } catch (e) {
      r = { error: e };
    }
    if (r.error || !r.data?.instance) {
      setState((s) => ({ ...s, status: 'unread', canEdit: false }));
      return null;
    }
    const projects = r.data.projects.map((p) => makeProject(p));
    const at = new Date().toISOString();
    keep(LAST_KEY, { projects, at });
    setState({ status: 'read', projects, at, member: r.data.member === true, canEdit: r.data.can_edit === true, instance: r.data.instance });
    return r.data;
  }, [io]);

  useEffect(() => {
    let here = true;
    const again = () => here && document.visibilityState !== 'hidden' && load();
    (async () => {
      const got = await load();
      // This phone's own changes go up once, from a steward's hand only.
      if (!here || !got?.can_edit || read(BROUGHT_KEY) || bringing.current) return;
      const held = heldHere(read(OLD_KEY));
      if (!held.length) return;
      bringing.current = true;
      const r = await io.bring(got.instance, held);
      bringing.current = false;
      if (r.error) {
        setBad(
          `This phone has ${held.length} project changes of its own that are not on the church's board yet: ${r.error.message}. They are still kept here.`
        );
        return;
      }
      keep(BROUGHT_KEY, new Date().toISOString());
      const n = r.data?.brought || 0;
      if (n) setSaid(`${n} project change${n === 1 ? '' : 's'} kept only on this phone ${n === 1 ? 'is' : 'are'} on the church's board now, for everybody.`);
      await load();
    })();
    const stop = io.hear?.(again);
    window.addEventListener('focus', again);
    document.addEventListener('visibilitychange', again);
    return () => {
      here = false;
      stop?.();
      window.removeEventListener('focus', again);
      document.removeEventListener('visibilitychange', again);
    };
  }, [io, load]);

  // Nothing is shown as changed until the church's record has it.
  const write = async (go, done) => {
    setSaid('');
    setBad('');
    let r;
    try {
      r = await go();
    } catch (e) {
      r = { error: e };
    }
    const ok = !r.error && r.data?.length > 0;
    if (ok) setSaid(done);
    else setBad(`Not saved: ${r.error?.message || 'the church office changes this board, and this sign-in is not the office'}.`);
    await load();
    return ok;
  };
  const { instance, projects } = state;
  return {
    ...state,
    said,
    bad,
    reload: load,
    add: (partial) => write(() => io.add(instance, makeProject(partial, { now: new Date().toISOString() })), 'Added, for everybody.'),
    edit: (id, p) =>
      write(
        () =>
          io.change(instance, id, {
            ...row(makeProject(p)),
            ...days(
              p,
              projects.find((x) => x.id === id)
            ),
          }),
        'Saved, for everybody.'
      ),
    setStage: (id, stage) => write(() => io.change(instance, id, { stage }), 'Moved, for everybody.'),
    advance: (id) => write(() => io.change(instance, id, { stage: nextStage(projects.find((p) => p.id === id)?.stage) }), 'Moved, for everybody.'),
    remove: (id) => write(() => io.change(instance, id, { removed_at: new Date().toISOString() }), 'Taken off the board, for everybody.'),
  };
}
