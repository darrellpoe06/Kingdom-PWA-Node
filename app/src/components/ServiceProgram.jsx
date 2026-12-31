// =============================================================================
// ServiceProgram — the Order of Service surface (Darrell 2026-06-24).
//
// ONE master program per Sunday worship, built by the steward (owner/admin), from
// which every staff member reads THEIR sector's derived view of the same source
// of truth. The steward sees the full editable run-of-show; a choir member sees
// their selections + when they're up; the preacher sees the sermon slot; media
// sees what to display when; ushers see their offering cue; etc. The whole team
// reads the same master (RLS read = user_in_choir); the per-sector view is a
// client-side LENS (lib/service-program.js deriveSectorView), not a wall.
//
// Real data only (DR-0076 reality-trace): segments soft-link the REAL choir songs
// and the REAL sermon the choir already maintains (choir-sync), resolved live and
// shown in each part — never painted placeholders. Times come from real planned
// minutes; the reflow control recomputes the schedule when the service runs
// long/short, keeping the sermon (a fixed segment) uncompressed.
//
// Accessibility: white cards / #1A1815 body (>= 16:1), #5A5751 secondary (~7:1),
// labelled inputs, visible #B85838 focus outline (WCAG AA, midnight-safe).
// =============================================================================
import React, { useEffect, useMemo, useState } from 'react';
import { SectionTitle, TabScroll } from './shared.jsx';
import { onAuthChange } from '../lib/supabase.js';
import { subscribeSongs, subscribeSermons, subscribeTeamDocuments } from '../lib/choir-sync.js';
import {
  SECTORS, STEWARD, sectorShort,
  deriveSectorView, reflowProgram, formatClock,
  getServiceProgramAccess, accessDiagnosis, playbookFor, subscribePrograms, subscribeSegments, subscribeChanges, subscribeFinalizerMembers,
  saveProgram, deleteProgram, saveSegment, deleteSegment, seedProgramSegments, seedDefaultOrder, setFinalizer,
  importSegmentsFromEmail, isReadySunday, movedLines, parsePeople, readyLines, rereadOrders, servicesByTime, sundaysAhead, peopleOf, whoServes, SERVICE_WINDOW,
  existingOrderFor, nextServiceDate, postedStartTimes, usualStart, timeToCheck, dayMismatch, weekdayOf,
  currentProgram, startOrder, startsFromSay,
} from '../lib/service-program.js';
import { COLG_DEFAULT_CHURCH } from '../lib/default-church.js';
import { parseEmailOrder } from '../lib/order-import.js';
import { orderDocuments, orderReadFailure, readOrderText } from '../lib/order-from-document.js';
import { confirmThen } from '../lib/confirm-action.js';
import ServiceClock from './ServiceClock.jsx';
import { OrderLine } from './OrderLines.jsx';
import UiIcon from './UiIcon.jsx';
import SectionTabs from './SectionTabs.jsx';
import ServiceActuals, { TrackRecord } from './ServiceActuals.jsx';
import { subscribeActuals, blueprintFromActual, pickBlueprintProgram, seedSegmentsFromBlueprint } from '../lib/service-actuals.js';

// A team check that has not answered by then is reported, never left looking
// like "not on the team" (the owner's own screenshot, 2026-10-15).
const ACCESS_DEADLINE_MS = 20000;

const BTN = 'text-xs uppercase tracking-wider px-3 py-2 min-h-[36px] focus:outline focus:outline-2 focus:outline-[#B85838]';
const FIELD = 'w-full p-2 border border-[#E8E4DC] text-sm bg-white focus:outline focus:outline-2 focus:outline-[#B85838]';
const LABEL = 'text-[0.5625rem] uppercase tracking-wider text-[#5A5751] block mb-1';
const SECTOR_OPTS = SECTORS.map((s) => [s.key, `${s.emoji} ${s.label}`]);
// The auxiliaries a church names most; free text takes any other (DR-1029).
const AUXILIARIES = ['Choir', 'Praise Team', 'Ushers', 'Deacons', 'Deaconesses', 'Trustees', 'Nurses', 'Media', 'Hospitality', 'Youth', 'Mothers'];

const fmtDate = (d) => {
  if (!d) return '';
  try { return new Date(d + 'T00:00:00').toLocaleDateString(undefined, { weekday: 'long', month: 'short', day: 'numeric' }); }
  catch { return d; }
};
// Status badges use only midnight-covered palette tokens (contrast-guard): the
// background stays cream, the olive/grey text + border carry the distinction.
const STATUS_STYLE = {
  draft: 'bg-[#FAF8F4] text-[#5A5751] border-[#E8E4DC]',
  published: 'bg-[#FAF8F4] text-[#5A6E3D] border-[#5A6E3D]',
  archived: 'bg-[#FAF8F4] text-[#8A857C] border-[#D8D3CB]',
};

// -----------------------------------------------------------------------------
// Program (master) metadata form
// -----------------------------------------------------------------------------
// A new order opens on the next day its service meets (local calendar, never
// UTC) at the church's posted time; changing the service moves the date and
// time with it until the person sets either one by hand.
const POSTED = COLG_DEFAULT_CHURCH.services || [];
function ProgramForm({ initial, busy, onSave, onCancel, programs = [], segments = [] }) {
  // Every Sunday is already there, so a service being added is another one (DR-2558).
  const startType = initial?.serviceType || 'special';
  const [touched, setTouched] = useState({ date: Boolean(initial?.id), time: Boolean(initial?.id) });
  const [f, setF] = useState({
    id: initial?.id || null,
    serviceDate: initial?.serviceDate || nextServiceDate(startType),
    serviceType: startType,
    serviceSlot: initial?.serviceSlot || '',
    title: initial?.title || '',
    theme: initial?.theme || '',
    scriptureRef: initial?.scriptureRef || '',
    startTime: initial?.startTime || (initial?.id ? '' : usualStart(startType, initial?.serviceDate || nextServiceDate(startType), POSTED)),
    targetMinutes: initial?.targetMinutes != null ? String(initial.targetMinutes) : '',
    status: initial?.status || 'draft',
    notes: initial?.notes || '',
  });
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const setByHand = (k, mark) => (e) => { setTouched((t) => ({ ...t, [mark]: true })); set(k)(e); };
  const setType = (e) => {
    const type = e.target.value;
    setF((p) => {
      const serviceDate = touched.date ? p.serviceDate : nextServiceDate(type);
      return { ...p, serviceType: type, serviceDate, startTime: touched.time ? p.startTime : usualStart(type, serviceDate, POSTED) };
    });
  };
  const setDate = (e) => {
    const serviceDate = e.target.value;
    setTouched((t) => ({ ...t, date: true }));
    setF((p) => ({ ...p, serviceDate, startTime: touched.time ? p.startTime : usualStart(p.serviceType, serviceDate, POSTED) }));
  };
  const pickTime = (t) => { setTouched((x) => ({ ...x, time: true })); setF((p) => ({ ...p, startTime: t })); };
  const posted = postedStartTimes(f.serviceType, POSTED);
  const offDay = dayMismatch(f.serviceDate, f.serviceType);
  const startsFrom = f.id ? null : startsFromSay(programs, segments, f.serviceType, f.serviceDate);
  return (
    <form className="bg-white border-2 border-[#1A1815] p-3 mb-3" onSubmit={(e) => { e.preventDefault(); onSave({ ...f, targetMinutes: f.targetMinutes ? Number(f.targetMinutes) : null }); }}>
      <h3 className="text-base text-[#1A1815] font-semibold mb-2">{f.id ? `Date, time and title: ${fmtDate(initial.serviceDate)}` : 'Add a service'}</h3>
      {startsFrom && <p data-testid="sp-starts-from" className="text-xs text-[#5A6E3D] mb-2" style={{ fontFamily: '"Fraunces", serif' }}>{startsFrom.say} Earlier orders are archived, never deleted.</p>}
      <div className="grid grid-cols-2 gap-2">
        <div><label className={LABEL} htmlFor="sp-date">Service date</label><input id="sp-date" type="date" className={FIELD} value={f.serviceDate} onChange={setDate} required />
          {offDay && <p data-testid="sp-day-mismatch" className="text-[0.75rem] text-[#B85838] mt-1">That date is a {weekdayOf(f.serviceDate)}, not a {f.serviceType === 'sunday' ? 'Sunday' : 'Wednesday'}. <button type="button" onClick={() => setF((p) => ({ ...p, serviceType: 'special' }))} className="underline min-h-[44px] px-1 text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">Make it a special service</button></p>}
        </div>
        <div><label className={LABEL} htmlFor="sp-type">Service</label>
          <select id="sp-type" className={FIELD} value={f.serviceType} onChange={setType}>
            <option value="sunday">Sunday</option><option value="wednesday">Wednesday</option><option value="special">Special</option>
          </select>
        </div>
        <div><label className={LABEL} htmlFor="sp-start">Start time</label><input id="sp-start" type="time" className={FIELD} value={f.startTime} onChange={setByHand('startTime', 'time')} required={f.serviceType === 'special' || offDay} />
          {!f.startTime && <p className="text-[0.75rem] text-[#1A1815] mt-1">When does it start? Check AM or PM.</p>}
          {posted.length > 1 && (
            <div data-testid="sp-posted-times" className="flex flex-wrap gap-1 mt-1">
              <span className="text-[0.75rem] text-[#5A5751] self-center">Posted:</span>
              {posted.map((t) => (
                <button key={t} type="button" onClick={() => pickTime(t)} aria-pressed={f.startTime === t}
                  className={`text-[0.75rem] px-2 py-0.5 border ${f.startTime === t ? 'border-[#1A1815] font-semibold' : 'border-[#D8D3CB]'}`}>
                  {formatClock((Number(t.slice(0, 2)) * 60) + Number(t.slice(3, 5)))}
                </button>
              ))}
            </div>
          )}
        </div>
        <div><label className={LABEL} htmlFor="sp-target">Target length (min)</label><input id="sp-target" type="number" min="0" className={FIELD} value={f.targetMinutes} onChange={set('targetMinutes')} placeholder={`${SERVICE_WINDOW.minMinutes}–${SERVICE_WINDOW.maxMinutes}`} /></div>
        <div className="col-span-2"><label className={LABEL} htmlFor="sp-title">Title</label><input id="sp-title" className={FIELD} value={f.title} onChange={set('title')} placeholder="New Year’s Eve service, funeral, revival" /></div>
        <div className="col-span-2"><label className={LABEL} htmlFor="sp-theme">Theme / series</label><input id="sp-theme" className={FIELD} value={f.theme} onChange={set('theme')} placeholder="optional" /></div>
        <div className="col-span-2"><label className={LABEL} htmlFor="sp-scr">Anchoring scripture</label><input id="sp-scr" className={FIELD} value={f.scriptureRef} onChange={set('scriptureRef')} placeholder="e.g. Psalm 100:1-5 (ESV)" /></div>
        <div><label className={LABEL} htmlFor="sp-status">Status</label>
          <select id="sp-status" className={FIELD} value={f.status} onChange={set('status')}>
            <option value="draft">Draft</option><option value="published">Published</option><option value="archived">Archived</option>
          </select>
          {(f.serviceType === 'special' || offDay) && <p className="text-[0.75rem] text-[#1A1815] mt-1">Published puts it on the church calendar, with its time, for everybody.</p>}
        </div>
        <div><label className={LABEL} htmlFor="sp-slot">Slot (optional)</label><input id="sp-slot" className={FIELD} value={f.serviceSlot} onChange={set('serviceSlot')} placeholder="1pm / evening" /></div>
        <div className="col-span-2"><label className={LABEL} htmlFor="sp-notes">Notes (all sectors)</label><textarea id="sp-notes" rows={2} className={FIELD} value={f.notes} onChange={set('notes')} /></div>
      </div>
      <div className="flex gap-2 mt-3">
        <button type="submit" disabled={busy} className={`${BTN} bg-[#1A1815] text-white font-semibold disabled:opacity-50`}>{busy ? 'Saving…' : 'Save master'}</button>
        <button type="button" onClick={onCancel} className={`${BTN} text-[#5A5751] hover:text-[#1A1815]`}>Cancel</button>
      </div>
    </form>
  );
}

// -----------------------------------------------------------------------------
// Segment add/edit form (a single line of the run-of-show)
// -----------------------------------------------------------------------------
function SegmentForm({ initial, programSongs, programSermons, busy, onSave, onCancel }) {
  const [f, setF] = useState({
    id: initial?.id || null,
    title: initial?.title || '',
    sector: initial?.sector || 'worship',
    ownerName: initial?.ownerName || '',
    personnelText: peopleOf(initial || {}).join(', '),
    auxiliary: initial?.auxiliary || '',
    plannedMinutes: initial?.plannedMinutes != null ? String(initial.plannedMinutes) : '5',
    flexible: initial?.flexible !== false,
    scriptureRef: initial?.scriptureRef || '',
    sermonId: initial?.sermonId || '',
    songIds: Array.isArray(initial?.songIds) ? initial.songIds : [],
    cues: initial?.cues && typeof initial.cues === 'object' ? { ...initial.cues } : {},
    notes: initial?.notes || '',
    sortOrder: initial?.sortOrder ?? 0,
  });
  const [cuesOpen, setCuesOpen] = useState(false);
  const set = (k) => (e) => setF((p) => ({ ...p, [k]: e.target.value }));
  const toggleSong = (id) => setF((p) => ({ ...p, songIds: p.songIds.includes(id) ? p.songIds.filter((x) => x !== id) : [...p.songIds, id] }));
  const setCue = (sectorKey) => (e) => setF((p) => ({ ...p, cues: { ...p.cues, [sectorKey]: e.target.value } }));
  return (
    <form className="bg-white border-2 border-[#5A6E3D] p-3 mb-3" onSubmit={(e) => { e.preventDefault(); const personnel = parsePeople(f.personnelText); onSave({ ...f, personnel, ownerName: personnel[0] || '', auxiliary: f.auxiliary.trim() || null, plannedMinutes: Number(f.plannedMinutes) || 0, sermonId: f.sermonId || null }); }}>
      <div className="grid grid-cols-2 gap-2">
        <div className="col-span-2"><label className={LABEL} htmlFor="sg-title">Segment</label><input id="sg-title" className={FIELD} value={f.title} onChange={set('title')} placeholder="Call to Worship, Sermon, Benediction…" required /></div>
        <div><label className={LABEL} htmlFor="sg-sector">Owned by sector</label>
          <select id="sg-sector" className={FIELD} value={f.sector} onChange={set('sector')}>
            {SECTOR_OPTS.map(([k, l]) => <option key={k} value={k}>{l}</option>)}
          </select>
        </div>
        <div><label className={LABEL} htmlFor="sg-aux">Auxiliary (the group carrying it)</label><input id="sg-aux" className={FIELD} list="sg-aux-list" value={f.auxiliary} onChange={set('auxiliary')} placeholder="Choir / Ushers / Deacons" />
          <datalist id="sg-aux-list">{AUXILIARIES.map((a) => <option key={a} value={a} />)}</datalist></div>
        <div className="col-span-2"><label className={LABEL} htmlFor="sg-people">Key personnel (comma-separated)</label><input id="sg-people" className={FIELD} value={f.personnelText} onChange={set('personnelText')} placeholder="Bishop Gwin, Sis. Jones" /></div>
        <div><label className={LABEL} htmlFor="sg-min">Minutes</label><input id="sg-min" type="number" min="0" className={FIELD} value={f.plannedMinutes} onChange={set('plannedMinutes')} /></div>
        <div className="flex items-end"><label className="flex items-center gap-2 text-xs text-[#1A1815]"><input type="checkbox" checked={f.flexible} onChange={(e) => setF((p) => ({ ...p, flexible: e.target.checked }))} /> Flexible (compress on reflow)</label></div>
        <div><label className={LABEL} htmlFor="sg-order">Order</label><input id="sg-order" type="number" className={FIELD} value={f.sortOrder} onChange={(e) => setF((p) => ({ ...p, sortOrder: Number(e.target.value) || 0 }))} /></div>
        <div><label className={LABEL} htmlFor="sg-scr">Scripture</label><input id="sg-scr" className={FIELD} value={f.scriptureRef} onChange={set('scriptureRef')} placeholder="optional" /></div>
        <div className="col-span-2"><label className={LABEL} htmlFor="sg-sermon">Linked sermon (real)</label>
          <select id="sg-sermon" className={FIELD} value={f.sermonId} onChange={set('sermonId')}>
            <option value="">— none —</option>
            {programSermons.map((s) => <option key={s.id} value={s.id}>{s.title}{s.speaker ? ` · ${s.speaker}` : ''}</option>)}
          </select>
        </div>
        {programSongs.length > 0 && (
          <div className="col-span-2">
            <span className={LABEL}>Linked choir songs (real)</span>
            <div className="flex flex-wrap gap-1.5">
              {programSongs.map((s) => (
                <button type="button" key={s.id} onClick={() => toggleSong(s.id)} aria-pressed={f.songIds.includes(s.id)}
                  className={`text-[0.6875rem] px-2 py-1 border focus:outline focus:outline-2 focus:outline-[#B85838] ${f.songIds.includes(s.id) ? 'bg-[#5A6E3D] text-white border-[#5A6E3D]' : 'bg-white text-[#1A1815] border-[#E8E4DC]'}`}>{s.title}</button>
              ))}
            </div>
          </div>
        )}
        <div className="col-span-2"><label className={LABEL} htmlFor="sg-notes">Run-of-show note (all sectors)</label><textarea id="sg-notes" rows={2} className={FIELD} value={f.notes} onChange={set('notes')} /></div>
      </div>
      <button type="button" onClick={() => setCuesOpen((o) => !o)} className={`${BTN} text-[#B85838] mt-2`} aria-expanded={cuesOpen}>{cuesOpen ? '▾ Hide per-sector cues' : '＋ Per-sector cues'}</button>
      {cuesOpen && (
        <div className="grid grid-cols-1 gap-1.5 mt-1 bg-[#FAF8F4] border border-[#E8E4DC] p-2">
          {SECTORS.filter((s) => s.key !== 'general').map((s) => (
            <div key={s.key}><label className={LABEL} htmlFor={`cue-${s.key}`}>{s.emoji} {s.short} cue</label>
              <input id={`cue-${s.key}`} className={FIELD} value={f.cues[s.key] || ''} onChange={setCue(s.key)} placeholder={`What ${s.short} does here…`} /></div>
          ))}
        </div>
      )}
      <div className="flex gap-2 mt-3">
        <button type="submit" disabled={busy} className={`${BTN} bg-[#5A6E3D] text-white font-semibold disabled:opacity-50`}>{busy ? 'Saving…' : 'Save segment'}</button>
        <button type="button" onClick={onCancel} className={`${BTN} text-[#5A5751] hover:text-[#1A1815]`}>Cancel</button>
      </div>
    </form>
  );
}

// -----------------------------------------------------------------------------
// Paste-from-email import: the church sends the order of service by email; the
// steward pastes it here, previews what was recognized (and what was skipped —
// nothing drops silently, DR-0076), then inserts. Segments land through the
// normal lane and stay editable like any hand-entered segment.
// -----------------------------------------------------------------------------
// DR-1088: or start from an Order of Service already filed on Team Docs — its
// own words load into the same box, editable, and nothing is written until
// the steward inserts.
function EmailImportForm({ existingCount, busy, onInsert, onCancel, orders = [], read = readOrderText }) {
  const [text, setText] = useState('');
  const [pick, setPick] = useState('');
  const [loading, setLoading] = useState(false);
  const [from, setFrom] = useState(null);
  const [readError, setReadError] = useState('');
  const parsed = useMemo(() => parseEmailOrder(text), [text]);
  const load = async () => {
    const doc = orders.find((d) => String(d.id) === pick);
    if (!doc) return;
    setLoading(true); setReadError('');
    const res = await read(doc);
    setLoading(false);
    if (res.ok) { setText(res.text); setFrom(doc); } else { setReadError(orderReadFailure(res.reason, res.kind)); }
  };
  return (
    <div className="bg-white border-2 border-[#B85838] p-3 mb-3">
      {orders.length > 0 && (
        <div className="mb-3">
          <label className={LABEL} htmlFor="sp-order-doc">Start from an Order of Service in Team Docs</label>
          <div className="flex gap-2 flex-wrap">
            <select id="sp-order-doc" className={`${FIELD} flex-1 min-w-[12rem]`} value={pick} onChange={(e) => { setPick(e.target.value); setReadError(''); }}>
              <option value="">Choose a filed order…</option>
              {orders.map((d) => <option key={d.id} value={String(d.id)}>{d.docDate ? `${d.docDate} · ` : ''}{d.title}</option>)}
            </select>
            <button type="button" disabled={!pick || loading} onClick={load} className={`${BTN} border border-[#B85838] text-[#B85838] disabled:opacity-50`}>{loading ? 'Reading…' : 'Load it here'}</button>
          </div>
          {readError && <p className="text-[0.6875rem] text-[#B85838] mt-1" role="alert" style={{ fontFamily: '"Fraunces", serif' }}>{readError}</p>}
          {from && !readError && <p className="text-[0.6875rem] text-[#5A6E3D] mt-1" style={{ fontFamily: '"Fraunces", serif' }}>Loaded from &ldquo;{from.title}&rdquo;{from.docDate ? `, dated ${from.docDate}` : ''}. Edit the lines below, then insert.</p>}
        </div>
      )}
      <label className={LABEL} htmlFor="sp-email-paste">{orders.length > 0 ? 'Or paste the emailed order of service' : 'Paste the emailed order of service'}</label>
      <textarea id="sp-email-paste" rows={8} className={FIELD} value={text} onChange={(e) => setText(e.target.value)}
        placeholder={'Copy the order from the church email (or the attached document) and paste it here, one item per line:\n\nCall to Worship\nPraise & Worship (20 min)\nWelcome & Announcements\nOffering\nSermon — Pastor McCray · 2 Kings 9:30-37\nBenediction'} />
      {text.trim() && (
        <div className="mt-2 text-xs" style={{ fontFamily: '"Fraunces", serif' }}>
          {parsed.segments.length > 0 ? (
            <>
              <p className="text-[#1A1815] font-semibold">Recognized {parsed.segments.length} segment{parsed.segments.length === 1 ? '' : 's'}:</p>
              <ul className="mt-1 space-y-0.5">
                {parsed.segments.map((s, i) => (
                  <li key={i} className="text-[0.6875rem] text-[#5A5751]">
                    <span className="text-[#1A1815]">{s.title}</span>
                    {' · '}{sectorShort(s.sector)} · {s.plannedMinutes}′{s.flexible === false ? ' · fixed' : ''}
                    {s.ownerName ? ` · ${s.ownerName}` : ''}{s.scriptureRef ? ` · ${s.scriptureRef}` : ''}
                  </li>
                ))}
              </ul>
            </>
          ) : (
            <p className="text-[#B85838]">Nothing recognized yet — paste the order with one item per line.</p>
          )}
          {parsed.skipped.length > 0 && (
            <p className="text-[0.6875rem] text-[#8A857C] mt-1">Skipped {parsed.skipped.length} line{parsed.skipped.length === 1 ? '' : 's'} (greetings, signatures, links) — add anything missed as a segment afterward.</p>
          )}
          {parsed.startTime && <p className="text-[0.6875rem] text-[#5A6E3D] mt-1">Email mentions a {parsed.startTime} start — set it in Edit master if the service time changed.</p>}
          {existingCount > 0 && parsed.segments.length > 0 && (
            <p className="text-[0.6875rem] text-[#B85838] mt-1">This service already has {existingCount} segment{existingCount === 1 ? '' : 's'} — imported ones are added after them.</p>
          )}
        </div>
      )}
      <div className="flex gap-2 mt-3">
        <button type="button" disabled={busy || parsed.segments.length === 0} onClick={() => onInsert(parsed.segments)}
          className={`${BTN} bg-[#B85838] text-white font-semibold disabled:opacity-50`}>{busy ? 'Inserting…' : `Insert ${parsed.segments.length || ''} segments`}</button>
        <button type="button" onClick={onCancel} className={`${BTN} text-[#5A5751] hover:text-[#1A1815]`}>Cancel</button>
      </div>
    </div>
  );
}

// -----------------------------------------------------------------------------
// One flow row (read). Shows time, who's up, the viewer's own cue + real links.
// -----------------------------------------------------------------------------
function FlowRow({ item, adjustedMin, isStewardLens }) {
  const mine = item.isOwner;
  return (
    <div className={`border-l-4 pl-3 py-2 ${mine ? 'border-[#B85838] bg-[#FAF8F4]' : 'border-[#E8E4DC]'}`}>
      <div className="flex items-baseline justify-between gap-2 flex-wrap">
        <div className="flex items-baseline gap-2 flex-wrap">
          {item.startClock && <span className="text-[0.6875rem] tabular-nums text-[#5A5751] w-[68px] inline-block">{item.startClock}</span>}
          <span style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }} className="text-[#1A1815]">{item.title}</span>
          {mine && <span className="text-[0.5625rem] uppercase tracking-wider bg-[#B85838] text-white px-1.5 py-0.5">You're up</span>}
        </div>
        <div className="flex items-center gap-2 text-[0.6875rem] text-[#5A5751]">
          <span>{sectorShort(item.ownerSector)}{item.who ? ` · ${item.who}` : ''}</span>
          <span className="tabular-nums">{Number.isFinite(adjustedMin) && adjustedMin !== item.plannedMinutes ? `${adjustedMin}′ (was ${item.plannedMinutes}′)` : `${item.plannedMinutes}′`}{item.flexible === false ? ' · fixed' : ''}</span>
        </div>
      </div>
      {item.scriptureRef && <p className="text-[0.6875rem] text-[#5A6E3D] mt-0.5 ml-[76px]">{item.scriptureRef}</p>}
      {item.myCue && <p className="text-xs text-[#B85838] mt-1 ml-[76px]" style={{ fontFamily: '"Fraunces", serif' }}><span className="font-semibold">Your cue:</span> {item.myCue}</p>}
      {item.notes && <p className="text-[0.6875rem] text-[#5A5751] italic mt-0.5 ml-[76px]" style={{ fontFamily: '"Fraunces", serif' }}>{item.notes}</p>}
      {item.sermon && <p className="text-xs text-[#1A1815] mt-1 ml-[76px]">📖 <span className="font-semibold">{item.sermon.title}</span>{item.sermon.speaker ? ` — ${item.sermon.speaker}` : ''}{item.sermon.scriptureRef ? ` · ${item.sermon.scriptureRef}` : ''}</p>}
      {item.songs?.length > 0 && (
        <ul className="ml-[76px] mt-1 space-y-0.5">
          {item.songs.map((s) => (
            <li key={s.id} className="text-xs text-[#1A1815]">🎵 <span className="font-semibold">{s.title}</span>{s.scriptureRef ? ` · ${s.scriptureRef}` : ''}{s.notes ? <span className="text-[#5A5751] italic"> — {s.notes}</span> : null}</li>
          ))}
        </ul>
      )}
      {isStewardLens && Object.keys(item.cues || {}).length > 0 && (
        <div className="ml-[76px] mt-1 flex flex-wrap gap-x-3 gap-y-0.5">
          {Object.entries(item.cues).map(([k, v]) => v ? <span key={k} className="text-[0.625rem] text-[#5A5751]"><span className="uppercase tracking-wider text-[#8A857C]">{sectorShort(k)}:</span> {v}</span> : null)}
        </div>
      )}
    </div>
  );
}

// -----------------------------------------------------------------------------
// Main surface
// -----------------------------------------------------------------------------
// The playbook panel: the whole order with its clock and its people, then what
// each team does and when. Printable, because it is handed out on Sunday.
function Playbook({ book }) {
  const serif = { fontFamily: '"Fraunces", serif' };
  const day = book.serviceType === 'wednesday' ? 'Wednesday' : book.serviceType === 'sunday' ? 'Sunday' : book.serviceType;
  return (
    <div data-testid="playbook" className="bg-white border border-[#E8E4DC] p-3">
      <div className="flex items-start justify-between gap-2 flex-wrap mb-2">
        <div>
          <p className="text-sm text-[#1A1815] font-semibold" style={serif}>{book.title} — the {day} playbook{book.serviceDate ? ` · ${book.serviceDate}` : ''}</p>
          <p className="text-[0.6875rem] text-[#5A5751]" style={serif}>
            {book.startTime ? `Starts ${book.startTime}${book.endClock ? `, ends ${book.endClock}` : ''} · ` : 'No start time set yet · '}
            {book.total}′ planned{book.window ? ` · ${book.window.say}` : ''}
          </p>
          <p className="text-[0.6875rem] text-[#5A5751]" style={serif} data-testid="playbook-governance">
            <span className="text-[#1A1815] font-semibold">Presiding:</span> {book.presiding.length ? book.presiding.join(', ') : 'name the Speaker line’s key personnel'}
            {' · '}<span className="text-[#1A1815] font-semibold">The order is signed by:</span> the stewards (BG · Christina · Darrell){book.finalizers.length ? ` and ${book.finalizers.join(', ')}` : ''}
            {' · '}everyone else follows their stops below.
          </p>
        </div>
        <button type="button" onClick={() => { try { window.print(); } catch { /* no-op */ } }} className={`${BTN} text-[#1A1815] border border-[#1A1815] bg-white`}>Print</button>
      </div>
      {/* ONE FULL SHEET (Darrell 2026-10-15: "All one full print because we
          all have to be in sync across the whole service"): every line, and
          every team's cue on that line, in one table — so Media, the Choir,
          the ushers and the welcome team read the same page at the same
          clock. The per-team cards below are the same sheet, folded by team. */}
      <style>{`@media print { body * { visibility: hidden; } [data-testid="playbook"], [data-testid="playbook"] * { visibility: visible; } [data-testid="playbook"] { position: absolute; left: 0; top: 0; width: 100%; } [data-testid="playbook"] button { display: none; } }`}</style>
      <div className="overflow-x-auto mb-3">
        <table className="w-full text-[0.6875rem]" style={serif} data-testid="playbook-order">
          <caption className="sr-only">The {day} playbook: every line of the order with its clock, who carries it, and each team’s cue</caption>
          <thead>
            <tr className="text-left text-[#5A5751] uppercase tracking-wider text-[0.5625rem]">
              <th scope="col" className="py-1 pr-2">Clock</th><th scope="col" className="py-1 pr-2">Line</th><th scope="col" className="py-1 pr-2">Who</th><th scope="col" className="py-1 pr-2 text-right">Min</th>
              {book.sectors.map((sec) => <th scope="col" key={sec.key} className="py-1 pr-2">{sec.short}</th>)}
            </tr>
          </thead>
          <tbody>
            {book.lines.map((l) => (
              <tr key={l.id} className="border-t border-[#E8E4DC] align-top">
                <td className="py-1 pr-2 whitespace-nowrap text-[#5A5751]">{l.startClock || '—'}</td>
                <td className="py-1 pr-2 text-[#1A1815]">{l.title}{l.flexible ? '' : ' (fixed)'}</td>
                <td className="py-1 pr-2 text-[#5A5751]">{l.who || l.sectorLabel}</td>
                <td className="py-1 pr-2 text-right text-[#5A5751]">{l.minutes}′</td>
                {book.sectors.map((sec) => {
                  const st = sec.stops.find((x) => x.id === l.id);
                  const text = st ? [st.owns ? 'yours' : null, st.cue].filter(Boolean).join(' — ') : '';
                  return <td key={sec.key} className={`py-1 pr-2 ${st && st.owns ? 'text-[#1A1815]' : 'text-[#5A5751]'}`}>{text}</td>;
                })}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-2 sm:grid-cols-2">
        {book.sectors.map((sec) => (
          <div key={sec.key} className="bg-[#FAF8F4] border border-[#E8E4DC] p-2" data-testid={`playbook-sector-${sec.key}`}>
            <p className="text-[0.6875rem] text-[#1A1815] font-semibold mb-1" style={serif}>What {sec.label} does on {day}</p>
            <ul className="space-y-0.5">
              {sec.stops.map((st) => (
                <li key={`${sec.key}-${st.id}`} className="text-[0.6875rem] text-[#5A5751]" style={serif}>
                  <span className="text-[#1A1815]">{st.startClock || '—'}</span> · {st.title}{st.owns ? ` — ${st.who || 'yours'}` : ''}{st.cue ? ` — ${st.cue}` : ''}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </div>
  );
}

export default function ServiceProgram() {
  const [signedIn, setSignedIn] = useState(false);
  const [access, setAccess] = useState({ canSee: false, canEdit: false, sector: 'worship', loading: true, failed: null });
  const [reload, setReload] = useState(() => () => {});
  const [savedPrograms, setPrograms] = useState([]);
  const [savedSegments, setSegments] = useState([]);
  const [read, setRead] = useState({ programs: false, segments: false });
  const loaded = read.programs && read.segments;
  const [songs, setSongs] = useState([]);
  const [sermons, setSermons] = useState([]);
  const [selectedId, setSelectedId] = useState(null);
  const [lens, setLens] = useState('worship');
  const [programForm, setProgramForm] = useState(null);
  const [segmentForm, setSegmentForm] = useState(null);
  // Which lines are open to change: 'all', or one line's id (DR-2558).
  const [openLines, setOpenLines] = useState(null);
  const [fullLine, setFullLine] = useState(null);
  const [emailImportOpen, setEmailImportOpen] = useState(false);
  const [reflowMin, setReflowMin] = useState('');
  const [changes, setChanges] = useState([]);
  const [members, setMembers] = useState([]);
  const [actuals, setActuals] = useState([]);
  const [teamDocs, setTeamDocs] = useState([]);
  const [manageFinalizers, setManageFinalizers] = useState(false);
  const [busy, setBusy] = useState(false);
  const [err, setErr] = useState('');
  const [note, setNote] = useState('');

  useEffect(() => {
    let active = true;
    const load = async () => {
      setAccess((prev) => ({ ...prev, loading: true, failed: null }));
      try {
        // A hung read never leaves the screen on "ask a steward" forever: after
        // the deadline it says the check did not finish and offers Retry.
        const a = await Promise.race([
          getServiceProgramAccess(),
          new Promise((_, reject) => setTimeout(() => reject(new Error('the team check did not answer in 20 seconds')), ACCESS_DEADLINE_MS)),
        ]);
        if (!active) return;
        setSignedIn(a.signedIn);
        setAccess({ ...a, loading: false, failed: null });
        setLens(a.canEdit ? STEWARD : a.sector);
      } catch (e) {
        if (!active) return;
        setAccess((prev) => ({ ...prev, loading: false, failed: String(e?.message || e) }));
      }
    };
    load();
    setReload(() => load);
    const off = onAuthChange(() => load());
    return () => { active = false; try { off && off(); } catch { /* noop */ } };
  }, []);

  useEffect(() => {
    if (!signedIn || !access.canSee) return undefined;
    const unsubs = [
      subscribePrograms((rows) => { setPrograms(rows); setRead((x) => ({ ...x, programs: true })); }),
      subscribeSegments((rows) => { setSegments(rows); setRead((x) => ({ ...x, segments: true })); }),
      subscribeSongs(setSongs),
      subscribeSermons(setSermons),
      subscribeChanges(setChanges),
      subscribeActuals(setActuals),
      ...(access.canEdit ? [subscribeFinalizerMembers(setMembers)] : []),
      // DR-1088: the filed orders a steward can start from.
      ...(access.canEdit ? [subscribeTeamDocuments(setTeamDocs)] : []),
    ];
    return () => unsubs.forEach((u) => { try { u && u(); } catch { /* noop */ } });
  }, [signedIn, access.canSee, access.canEdit]);

  const isSteward = access.role === 'owner' || access.role === 'admin';

  const segments = savedSegments;
  // What is written down, and every Sunday ahead that nobody has opened yet.
  const programs = useMemo(() => (loaded ? [...savedPrograms, ...sundaysAhead(savedPrograms, { startTime: postedStartTimes('sunday', POSTED)[0] })] : savedPrograms), [savedPrograms, loaded]);
  const program = useMemo(() => {
    // A Sunday picked here and opened by somebody else meanwhile is still that Sunday.
    const now = String(selectedId || '').startsWith('sunday:') && !programs.some((p) => p.id === selectedId) ? existingOrderFor(savedPrograms, selectedId.slice(7), 'sunday')?.id : selectedId;
    return currentProgram(programs, now);
  }, [programs, savedPrograms, selectedId]);
  const ready = isReadySunday(program);
  const programSegments = useMemo(() => {
    if (!program) return [];
    return ready ? readyLines(program, savedPrograms, segments) : segments.filter((s) => s.programId === program.id);
  }, [segments, savedPrograms, program, ready]);
  const programSongs = useMemo(() => {
    if (!program) return [];
    const onDate = songs.filter((s) => s.serviceDate === program.serviceDate);
    return onDate.length ? onDate : songs;
  }, [songs, program]);
  const programSermons = useMemo(() => {
    if (!program) return [];
    const onDate = sermons.filter((s) => s.serviceDate === program.serviceDate);
    return onDate.length ? onDate : sermons;
  }, [sermons, program]);

  const view = useMemo(() => program ? deriveSectorView(program, programSegments, lens, { songs, sermons }) : null, [program, programSegments, lens, songs, sermons]);
  const reflow = useMemo(() => {
    const n = Number(reflowMin);
    if (!program || !Number.isFinite(n) || n <= 0) return null;
    return reflowProgram(programSegments, n);
  }, [reflowMin, program, programSegments]);
  const adjById = useMemo(() => {
    const m = new Map();
    if (reflow) reflow.segments.forEach((s) => m.set(s.id, s.adjustedMinutes));
    return m;
  }, [reflow]);
  const programChanges = useMemo(() => (program ? changes.filter((c) => c.programId === program.id).slice(0, 20) : []), [changes, program]);
  const serving = useMemo(() => whoServes(programSegments), [programSegments]);
  const finalizerMembers = useMemo(() => members.filter((m) => m.userId), [members]);

  // The BLUEPRINT for THIS service: the most recent reconciled service of the
  // same type seeds the next plan. Offered only when this program has no segments
  // yet (a fresh service to build), so the steward starts from what worked.
  const blueprint = useMemo(() => {
    if (!program || programSegments.length > 0) return null;
    const src = pickBlueprintProgram(savedPrograms, { serviceType: program.serviceType, beforeDate: program.serviceDate, excludeId: program.id });
    if (!src) return null;
    const srcSegments = segments.filter((s) => s.programId === src.id);
    const srcActuals = actuals.filter((a) => a.programId === src.id);
    return blueprintFromActual(src, srcSegments, srcActuals);
  }, [program, programSegments, savedPrograms, segments, actuals]);

  const report = (res) => { if (res && res.skipped) setErr(`Could not save (${res.skipped}). Your change was not stored — try again.`); else setErr(''); return res; };

  const onSeedBlueprint = async () => {
    if (!program || !blueprint) return;
    setBusy(true);
    report(await seedSegmentsFromBlueprint(program.id, blueprint));
    await rereadOrders();
    setBusy(false);
  };

  // Editing an order saves it; a new order takes the one road (DR-1044):
  // opened if that date already has one, else carried forward from the last
  // order of the same service (or Bishop Gwin's order), earlier ones archived.
  const onSaveProgram = async (f) => {
    setBusy(true); setNote('');
    if (f.id) {
      report(await saveProgram(f));
      await rereadOrders();
    } else {
      const fresh = await rereadOrders(); // somebody else may have opened that day already
      const res = report(await startOrder({ ...f, title: f.title.trim() || 'Order of Worship' }, { programs: fresh.programs || savedPrograms, segments: fresh.segments || segments }));
      if (res?.id) {
        const now = await rereadOrders();
        if (!res.opened && !now.programs?.some((p) => p.id === res.id)) setPrograms((list) => (list.some((p) => p.id === res.id) ? list : [{ ...f, id: res.id }, ...list]));
        setSelectedId(res.id);
        setOpenLines('all');
      }
      if (res?.opened) setNote(`That ${weekdayOf(f.serviceDate) || 'day'}’s order already exists, so it is open below. For a second service that day, give it its own start time.`);
      else if (res?.saved) setNote(`${res.from === 'last' ? 'Carried forward from the last order' : 'Started from Bishop Gwin’s order'}: ${res.lines} lines.${res.archived ? ` ${res.archived} earlier order${res.archived === 1 ? '' : 's'} archived.` : ''}`);
    }
    setBusy(false); setProgramForm(null);
  };
  // Editing a Sunday nobody has opened yet writes it down, then opens its lines.
  const editLines = async (which = 'all') => {
    if (ready) await onSaveProgram({ ...program, id: null });
    else setOpenLines(which);
  };
  const onSaveSegment = async (f) => {
    if (!program) return;
    setBusy(true);
    report(await saveSegment(program.id, f));
    await rereadOrders();
    setBusy(false); setSegmentForm(null);
  };
  // One line, saved where it stands. The answer goes back to the line, which says so.
  const saveLine = async (seg) => {
    const res = report(await saveSegment(program.id, seg));
    if (!res?.skipped) await rereadOrders();
    return res;
  };
  const moveLine = async (id, dir) => {
    const moved = movedLines(programSegments, id, dir);
    setSegments((all) => all.map((s) => moved.find((m) => m.id === s.id) || s));
    for (const s of moved) if (report(await saveSegment(program.id, s))?.skipped) break;
    await rereadOrders();
  };
  const known = useMemo(() => [...new Set([...segments.flatMap((s) => peopleOf(s)), ...members.map((m) => m.displayName)].filter(Boolean))].sort(), [segments, members]);
  const groups = useMemo(() => [...new Set([...AUXILIARIES, ...segments.map((s) => s.auxiliary)].filter(Boolean))], [segments]);
  const onSeed = async () => {
    if (!program) return;
    setBusy(true);
    report(await seedProgramSegments(program.id));
    await rereadOrders();
    setBusy(false);
  };
  // Imported segments append after any existing ones (sortOrder offset by the
  // current max) so a mid-week email never scrambles a hand-built order.
  const onImportEmail = async (parsedSegments) => {
    if (!program) return;
    const maxSort = programSegments.reduce((n, s) => Math.max(n, s.sortOrder || 0), 0);
    const rows = parsedSegments.map((s) => ({ ...s, sortOrder: s.sortOrder + maxSort }));
    setBusy(true);
    const res = report(await importSegmentsFromEmail(program.id, rows));
    await rereadOrders();
    setBusy(false);
    if (res?.saved) setEmailImportOpen(false);
  };
  const onToggleFinalizer = async (m) => {
    setBusy(true);
    report(await setFinalizer(m.userId, !m.isFinalizer));
    setBusy(false);
  };
  const onDeleteProgram = async () => {
    if (!program) return;
    if (!window.confirm(`Delete the whole order for ${fmtDate(program.serviceDate)}? Every part in it goes too.`)) return;
    setBusy(true);
    report(await deleteProgram(program.id, { title: `${program.serviceDate} ${program.title}` }));
    await rereadOrders();
    setSelectedId(null);
    setBusy(false);
  };

  if (!signedIn) {
    return (
      <div>
        <SectionTitle eyebrow="Church · order of service">Order of Service</SectionTitle>
        <p className="text-sm text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>Sign in to see Sunday's order of worship and your part in it.</p>
      </div>
    );
  }
  if (access.loading) {
    return (
      <div>
        <SectionTitle eyebrow="Church · order of service">Order of Service</SectionTitle>
        <div className="bg-white border border-[#E8E4DC] p-6 text-center" data-testid="order-access-checking">
          <p className="text-sm text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>Checking your place on the team…</p>
        </div>
      </div>
    );
  }
  if (access.failed) {
    return (
      <div>
        <SectionTitle eyebrow="Church · order of service">Order of Service</SectionTitle>
        <div className="bg-white border border-[#E8E4DC] p-6 text-center" data-testid="order-access-failed">
          <p className="text-sm text-[#1A1815] font-semibold" style={{ fontFamily: '"Fraunces", serif' }}>The team check did not finish.</p>
          <p className="text-xs text-[#5A5751] mt-1" style={{ fontFamily: '"Fraunces", serif' }}>{access.failed}</p>
          <button type="button" onClick={() => reload()} className="mt-3 text-xs px-3 py-1.5 border border-[#1A1815] bg-white text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>Retry</button>
        </div>
      </div>
    );
  }
  if (!access.canSee) {
    return (
      <div>
        <SectionTitle eyebrow="Church · order of service">Order of Service</SectionTitle>
        <div className="bg-white border border-[#E8E4DC] p-6 text-center" data-testid="order-access-refused">
          <div className="text-2xl mb-1" aria-hidden="true">📋</div>
          <p className="text-sm text-[#1A1815] font-semibold" style={{ fontFamily: '"Fraunces", serif' }}>This is the worship team's order of service.</p>
          <p className="text-xs text-[#5A5751] mt-1" style={{ fontFamily: '"Fraunces", serif' }}>Ask a steward to add you to the team, then Sunday's run-of-show — and your sector's part — will show up here.</p>
          {/* What was READ, so a refusal is a diagnosis and not a mystery (DR-0076). */}
          <ul className="mt-3 text-left text-[0.6875rem] text-[#5A5751] space-y-0.5" style={{ fontFamily: '"Fraunces", serif' }} data-testid="order-access-diagnosis">
            {accessDiagnosis(access).map((line) => <li key={line}>{line}</li>)}
          </ul>
          <button type="button" onClick={() => reload()} className="mt-3 text-xs px-3 py-1.5 border border-[#1A1815] bg-white text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>Retry</button>
        </div>
      </div>
    );
  }

  const lensButtons = [...(access.canEdit ? [STEWARD] : []), ...SECTORS.filter((s) => s.key !== 'general').map((s) => s.key)];
  const isStewardEditing = access.canEdit && lens === STEWARD;
  const times = servicesByTime(programs);
  const thisYear = String(new Date().getFullYear());

  return (
    <div>
      <SectionTitle eyebrow="Church · order of service">Order of Service</SectionTitle>
      <p className="text-xs text-[#5A5751] mb-3" style={{ fontFamily: '"Fraunces", serif' }}>Every Sunday is already here, each one starting from the Sunday before it. Every section runs their part from the same source of truth — choose your sector below to see your cues, your songs, and when you're up.</p>

      {err && <div role="alert" className="bg-[#FAF8F4] border-2 border-[#B85838] p-2 mb-2 text-xs" style={{ fontFamily: '"Fraunces", serif' }}>{err}</div>}
      {note && <div role="status" data-testid="sp-note" className="bg-[#FAF8F4] border border-[#5A6E3D] p-2 mb-2 text-xs text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>{note}</div>}

      {/* Program picker + steward controls */}
      <div className="flex items-end gap-2 flex-wrap mb-3">
        {programs.length > 0 && (
          <div className="flex-1 min-w-[180px]">
            <label className={LABEL} htmlFor="sp-pick">Service</label>
            <select id="sp-pick" className={FIELD} value={program?.id || ''} onChange={(e) => { setSelectedId(e.target.value); setOpenLines(null); setFullLine(null); setProgramForm(null); setNote(''); }}>
              {[['Coming up', times.toCome], ['Before today', times.before]].map(([label, list]) => list.length > 0 && (
                <optgroup key={label} label={label}>
                  {list.map((p) => <option key={p.id} value={p.id}>{fmtDate(p.serviceDate)}{String(p.serviceDate).slice(0, 4) !== thisYear ? ` ${String(p.serviceDate).slice(0, 4)}` : ''} · {p.title}{isReadySunday(p) || p.status === 'published' ? '' : ` (${p.status})`}</option>)}
                </optgroup>
              ))}
            </select>
          </div>
        )}
        {access.canEdit && (
          <button type="button" onClick={() => setProgramForm({ initial: null })} className={`${BTN} bg-[#1A1815] text-white font-semibold`}>＋ Add a service</button>
        )}
      </div>

      {programForm && access.canEdit && <ProgramForm initial={programForm.initial} busy={busy} onSave={onSaveProgram} onCancel={() => setProgramForm(null)} programs={savedPrograms} segments={segments} />}

      {!program && !programForm && (
        <div className="bg-white border border-[#E8E4DC] p-6 text-center">
          <div className="text-2xl mb-1" aria-hidden="true">📋</div>
          <p role="status" className="text-sm text-[#1A1815]">Getting the Sundays…</p>
        </div>
      )}

      {program && (
        <>
          {/* Lens selector — the per-sector view-as strip. KEPT as this
              surface's own section row (not folded into SectionTabs): `lens`
              drives deriveSectorView / the header's mineCount, i.e. the state
              is read beyond the strip's own conditional rendering. The new
              grouping below rides variant="sub" chips so there is never a
              second underline row. */}
          <TabScroll className="mb-3" label="View as sector">
            {lensButtons.map((key) => (
              <button key={key} type="button" role="tab" aria-selected={lens === key} onClick={() => setLens(key)}
                className={`px-3 py-2 whitespace-nowrap border-b-2 focus:outline focus:outline-2 focus:outline-[#B85838] ${lens === key ? 'border-[#1A1815] text-[#1A1815] font-medium' : 'border-transparent text-[#5A5751] hover:text-[#1A1815]'}`}>
                {key === STEWARD ? '🛠 Master' : `${SECTORS.find((s) => s.key === key)?.emoji} ${sectorShort(key)}`}
              </button>
            ))}
          </TabScroll>

          <ServiceClock segments={programSegments} />
          {/* Program header */}
          <div className="bg-white border border-[#1A1815] p-3 mb-3">
            <div className="flex items-baseline justify-between gap-2 flex-wrap">
              <div>
                <div className="text-lg text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif', fontWeight: 600 }}>{program.title}</div>
                <div className="text-xs text-[#5A5751]">{fmtDate(program.serviceDate)}{program.startTime ? ` · starts ${formatClock((Number(program.startTime.split(':')[0]) * 60) + Number(program.startTime.split(':')[1]))}` : ''}{program.serviceSlot ? ` · ${program.serviceSlot}` : ''}</div>
              </div>
              <span className={`text-[0.5625rem] uppercase tracking-wider px-2 py-1 border ${STATUS_STYLE[program.status] || STATUS_STYLE.draft}`}>{program.status}</span>
            </div>
            {access.canEdit && timeToCheck(program, POSTED) && (
              <div role="status" data-testid="sp-time-check" className="border-2 border-[#1A1815] p-2 my-2 text-sm text-[#1A1815]">
                This is on a {weekdayOf(program.serviceDate)}{program.startTime ? ', and it still has the usual time' : ', and it has no start time'}. When does it start?{' '}
                <button type="button" onClick={() => setProgramForm({ initial: program })} className="underline font-semibold min-h-[44px] px-1 focus:outline focus:outline-2">Set the day and time</button>
              </div>
            )}
            {program.theme && <p className="text-xs text-[#1A1815] mt-1" style={{ fontFamily: '"Fraunces", serif' }}><span className="text-[#8A857C] uppercase tracking-wider text-[0.5625rem]">Theme</span> · {program.theme}</p>}
            {program.scriptureRef && <p className="text-xs text-[#5A6E3D] mt-0.5">{program.scriptureRef}</p>}
            {view && (
              <p className="text-[0.6875rem] text-[#5A5751] mt-1.5 tabular-nums">
                {view.plannedTotalMinutes}′ planned across {view.flow.length} segment{view.flow.length === 1 ? '' : 's'}
                {program.targetMinutes ? ` · target ${program.targetMinutes}′` : ''}
                {view.flow.length > 0 && view.window.say && <span className={view.window.ok ? 'text-[#5A6E3D]' : 'text-[#B85838]'} data-testid="plan-window"> · {view.window.say}</span>}
                {serving.length > 0 && ` · ${serving.filter((w) => w.kind === 'person').length} people · ${serving.filter((w) => w.kind === 'auxiliary').length} auxiliar${serving.filter((w) => w.kind === 'auxiliary').length === 1 ? 'y' : 'ies'}`}
                {!isStewardEditing && ` · you own ${view.mineCount}`}
              </p>
            )}
            {program.notes && <p className="text-xs text-[#5A5751] italic mt-1" style={{ fontFamily: '"Fraunces", serif' }}>{program.notes}</p>}
          </div>

          {/* THIRD-ROW chips (Darrell 2026-07-05): the stack below the header
              was still a multi-screen scroll — run of show, the actual/blueprint
              reconciliation, and the steward's team/changes panels are each one
              chip away now. Blocks moved verbatim; state stays above. */}
          <SectionTabs
            variant="sub"
            ariaLabel="Order of service sections"
            idBase="svcflow"
            defaultId="flow"
            sections={[
              {
                id: 'flow',
                label: 'Run of show',
                render: () => (
                  <>
          {/* Reflow control */}
          <div className="flex items-end gap-2 flex-wrap mb-3 bg-[#FAF8F4] border border-[#E8E4DC] p-2">
            <div>
              <label className={LABEL} htmlFor="sp-reflow">If the service has only this long (min), reflow</label>
              <input id="sp-reflow" type="number" min="0" className={`${FIELD} w-32`} value={reflowMin} onChange={(e) => setReflowMin(e.target.value)} placeholder={String(view?.plannedTotalMinutes || '')} />
            </div>
            {reflow && <p className="text-[0.6875rem] text-[#5A5751] flex-1">{reflow.feasible ? `Flexible segments scaled to ${(reflow.scale * 100).toFixed(0)}% (fixed ${reflow.fixedTotal}′ kept).` : `⚠ Fixed segments alone need ${reflow.fixedTotal}′ — more than ${reflowMin}′ available.`}{reflowMin && <button type="button" onClick={() => setReflowMin('')} className="ml-2 underline text-[#B85838]">clear</button>}</p>}
          </div>

          {/* Steward editor controls */}
          {isStewardEditing && ready && (
            <div className="flex gap-3 flex-wrap items-center mb-3">
              <button type="button" disabled={busy} onClick={() => editLines()} className={`${BTN} min-h-[44px] bg-[#1A1815] text-white font-semibold`}>{busy ? 'Opening…' : 'Edit this Sunday'}</button>
              <p className="text-sm text-[#5A5751]">Ready from the Sunday before it. Nobody has changed this one yet.</p>
            </div>
          )}
          {isStewardEditing && !ready && (
            <div className="flex gap-2 flex-wrap mb-3">
              <button type="button" onClick={() => setSegmentForm({ initial: { sortOrder: (programSegments.length + 1) * 10 } })} className={`${BTN} bg-[#5A6E3D] text-white font-semibold`}>＋ Add segment</button>
              <button type="button" aria-pressed={openLines === 'all'} onClick={() => setOpenLines(openLines === 'all' ? null : 'all')} className={`${BTN} bg-[#1A1815] text-white font-semibold`}>{openLines === 'all' ? 'Done editing' : 'Edit the order'}</button>
              <button type="button" onClick={() => setProgramForm({ initial: program })} className={`${BTN} text-[#5A5751] hover:text-[#1A1815] border border-[#E8E4DC]`}>Date, time and title</button>
              <button type="button" onClick={() => setEmailImportOpen((o) => !o)} className={`${BTN} text-[#B85838] border border-[#B85838]`} aria-expanded={emailImportOpen}><UiIcon name="mail" /> From Team Docs or email</button>
              {programSegments.length === 0 && <button type="button" onClick={onSeed} disabled={busy} className={`${BTN} text-[#B85838] border border-[#B85838] disabled:opacity-50`}>Start from Bishop Gwin’s order ({seedDefaultOrder().length})</button>}
              {programSegments.length === 0 && blueprint && (
                <button type="button" onClick={onSeedBlueprint} disabled={busy} className={`${BTN} bg-[#1A1815] text-white font-semibold disabled:opacity-50`}>
                  Start from last {program.serviceType === 'wednesday' ? 'Wednesday' : program.serviceType === 'sunday' ? 'Sunday' : program.serviceType}&apos;s actual ({blueprint.segments.length})
                </button>
              )}
              <button type="button" onClick={onDeleteProgram} className={`${BTN} text-[#991B1B] hover:underline`}>Delete service</button>
            </div>
          )}
          {segmentForm && isStewardEditing && <SegmentForm initial={segmentForm.initial} programSongs={programSongs} programSermons={programSermons} busy={busy} onSave={onSaveSegment} onCancel={() => setSegmentForm(null)} />}
          {emailImportOpen && isStewardEditing && <EmailImportForm existingCount={programSegments.length} busy={busy} onInsert={onImportEmail} onCancel={() => setEmailImportOpen(false)} orders={orderDocuments(teamDocs)} />}

          {/* The flow */}
          {view && view.flow.length === 0 && (
            <p className="text-sm text-[#5A5751] text-center py-6" style={{ fontFamily: '"Fraunces", serif' }}>No segments yet.{isStewardEditing ? ' Add the first one above, or start from the standard order.' : ' A steward is still building this order.'}</p>
          )}
          {view && view.flow.length > 0 && (
            <div className="space-y-1">
              {!isStewardEditing && view.mineCount === 0 && (
                <p className="text-xs text-[#5A5751] bg-[#FAF8F4] border border-[#E8E4DC] p-2 mb-1" style={{ fontFamily: '"Fraunces", serif' }}>You don't own a segment in this service — here's the full flow for context.</p>
              )}
              {view.flow.map((item, n) => {
                const seg = programSegments.find((x) => x.id === item.id);
                const open = isStewardEditing && seg && (openLines === 'all' || openLines === item.id);
                if (open) {
                  return (
                    <OrderLine key={item.id} seg={seg} clock={item.startClock} known={known} groups={groups} first={n === 0} last={n === view.flow.length - 1}
                      onSave={saveLine} onMove={(dir) => moveLine(item.id, dir)} onDelete={async () => { report(await deleteSegment(item.id, { programId: program.id, title: item.title })); await rereadOrders(); }}>
                      {fullLine === item.id
                        ? <SegmentForm initial={seg} programSongs={programSongs} programSermons={programSermons} busy={busy} onSave={async (f) => { await onSaveSegment(f); setFullLine(null); }} onCancel={() => setFullLine(null)} />
                        : <button type="button" className={`${BTN} min-h-[44px] text-[#1A1815] border border-[#1A1815]`} onClick={() => setFullLine(item.id)}>Songs, sermon and every team’s cues</button>}
                      {openLines === item.id && <button type="button" className={`${BTN} min-h-[44px] text-[#1A1815] border border-[#1A1815] ml-2`} onClick={() => setOpenLines(null)}>Done</button>}
                    </OrderLine>
                  );
                }
                return (
                <div key={item.id} className="group">
                  <FlowRow item={item} adjustedMin={adjById.get(item.id)} isStewardLens={isStewardEditing} />
                  {isStewardEditing && (
                    <div className="flex gap-2 ml-3 mb-1">
                      <button type="button" aria-label={`Edit ${item.title}`} disabled={busy} onClick={() => editLines(item.id)} className="text-xs uppercase tracking-wider min-h-[44px] px-2 underline text-[#1A1815] focus:outline focus:outline-2 focus:outline-[#B85838]">Edit</button>
                      {!ready && <button type="button" aria-label={`Delete ${item.title}`} disabled={busy} onClick={confirmThen(`Take "${item.title}" out of this service?`, async () => { report(await deleteSegment(item.id, { programId: program.id, title: item.title })); await rereadOrders(); })} className="text-xs uppercase tracking-wider min-h-[44px] px-2 text-[#5A5751] hover:underline focus:outline focus:outline-2 focus:outline-[#B85838]">Delete</button>}
                    </div>
                  )}
                </div>
                );
              })}
              {isStewardEditing && openLines === 'all' && (
                <button type="button" onClick={async () => { setBusy(true); report(await saveSegment(program.id, { title: 'New part', sector: 'general', plannedMinutes: 5, sortOrder: Math.max(0, ...programSegments.map((x) => x.sortOrder || 0)) + 10 })); await rereadOrders(); setBusy(false); }} disabled={busy} className={`${BTN} min-h-[44px] bg-[#5A6E3D] text-white font-semibold`}>＋ Add a part at the end</button>
              )}
            </div>
          )}

          {/* Who serves, and for how long (DR-1029): each person and auxiliary
              named on the order, their minutes summed, the lines they carry. */}
          {serving.length > 0 && (
            <div className="bg-[#FAF8F4] border border-[#E8E4DC] p-2 mt-3" data-testid="who-serves">
              <p className="text-[0.6875rem] uppercase tracking-wider text-[#5A5751] mb-1">Who serves</p>
              <ul className="space-y-0.5">
                {serving.map((w) => (
                  <li key={`${w.kind}:${w.name}`} className="flex items-baseline justify-between gap-2 text-xs">
                    <span className="text-[#1A1815]" style={{ fontFamily: '"Fraunces", serif' }}>{w.name}<span className="text-[0.625rem] uppercase tracking-wider text-[#8A857C]"> · {w.kind === 'auxiliary' ? 'auxiliary' : 'person'}</span><span className="text-[#5A5751]"> · {w.titles.join(', ')}</span></span>
                    <span className="tabular-nums text-[#5A5751] whitespace-nowrap">{w.minutes}′ · {w.count} line{w.count === 1 ? '' : 's'}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

                  </>
                ),
              },
              // The PLAYBOOK for this Sunday or Wednesday (Darrell 2026-10-15):
              // every sector's stops on the one master, with the clock and the
              // cue, under who presides and who signs the order. Whole team.
              view && view.flow.length > 0 ? {
                id: 'playbook',
                label: 'Playbook',
                render: () => <Playbook book={playbookFor(program, programSegments, { members })} />,
              } : null,
              // The ACTUAL side: what really happened -> reconcile -> blueprint.
              // Shown to the whole team (read); the finalizer circle reconciles.
              // Gated exactly like the original block — no chip (and no empty
              // panel) until the flow exists.
              view && view.flow.length > 0 ? {
                id: 'actuals',
                label: 'Actual times',
                render: () => (
                  <ServiceActuals program={program} plannedSegments={programSegments} actuals={actuals} songs={songs} sermons={sermons} canEdit={access.canEdit && !ready} />
                ),
              } : null,
              // The track record across every clocked service (DR-1029): how
              // often each Sunday and Wednesday kept its timeline. Whole team.
              {
                id: 'record',
                label: 'Track record',
                render: () => <TrackRecord programs={savedPrograms} segments={segments} actuals={actuals} sermons={sermons} />,
              },
              // Steward-only (gated section — absent for sector lenses and any
              // non-editing viewer, so nothing leaks): the finalizer circle +
              // the who-changed-what activity trail.
              isStewardEditing ? {
                id: 'team',
                label: 'Team & changes',
                render: () => (
                  <>
          {/* Finalizer circle — who can finalize the whole master (collaborative) */}
            <div className="bg-[#FAF8F4] border border-[#E8E4DC] p-2 mb-3">
              <div className="flex items-center justify-between gap-2 flex-wrap">
                <p className="text-[0.6875rem] text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>
                  <span className="text-[#1A1815] font-semibold">Worship-team finalizers</span> edit the whole master together (BG · Christina · the keyboardist · Darrell). Everyone else gets their sector view.
                  {access.isFinalizer && !isSteward && ' You can finalize.'}
                </p>
                {isSteward && <button type="button" onClick={() => setManageFinalizers((o) => !o)} className={`${BTN} text-[#B85838]`} aria-expanded={manageFinalizers}>{manageFinalizers ? '▾ Hide' : 'Manage circle'}</button>}
              </div>
              {isSteward && manageFinalizers && (
                <div className="mt-2 border-t border-[#E8E4DC] pt-2">
                  {finalizerMembers.length === 0
                    ? <p className="text-[0.6875rem] text-[#5A5751]">No roster members linked yet. Add the keyboardist (and others) to the choir roster first, then mark them a finalizer here. BG, Christina and Darrell already finalize as stewards.</p>
                    : (
                      <ul className="space-y-1">
                        {finalizerMembers.map((m) => (
                          <li key={m.id} className="flex items-center justify-between gap-2">
                            <span className="text-xs text-[#1A1815]">{m.displayName}<span className="text-[#8A857C]"> · {m.choirRole}</span></span>
                            <button type="button" onClick={() => onToggleFinalizer(m)} disabled={busy} aria-pressed={m.isFinalizer}
                              className={`text-[0.625rem] uppercase tracking-wider px-2 py-1 border focus:outline focus:outline-2 focus:outline-[#B85838] disabled:opacity-50 ${m.isFinalizer ? 'bg-[#5A6E3D] text-white border-[#5A6E3D]' : 'bg-white text-[#5A5751] border-[#E8E4DC]'}`}>
                              {m.isFinalizer ? '✓ Finalizer' : 'Make finalizer'}
                            </button>
                          </li>
                        ))}
                      </ul>
                    )}
                </div>
              )}
            </div>

          {/* Activity trail — who changed what (institutional memory) */}
          {programChanges.length > 0 && (
            <details className="bg-white border border-[#E8E4DC] p-2 mb-3">
              <summary className="text-[0.6875rem] uppercase tracking-wider text-[#5A5751] cursor-pointer">Recent changes ({programChanges.length})</summary>
              <ul className="mt-2 space-y-0.5">
                {programChanges.map((c) => (
                  <li key={c.id} className="text-[0.6875rem] text-[#5A5751]">
                    <span className="text-[#1A1815] font-semibold">{c.actorName || 'Someone'}</span> · {c.summary}
                    {c.createdAt && <span className="text-[#8A857C]"> · {(() => { try { return new Date(c.createdAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }); } catch { return ''; } })()}</span>}
                  </li>
                ))}
              </ul>
            </details>
          )}
                  </>
                ),
              } : null,
            ]}
          />
        </>
      )}
    </div>
  );
}
