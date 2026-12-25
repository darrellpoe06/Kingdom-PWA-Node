// =============================================================================
// OpsBoard — the orchestration loop, returned and shown INSIDE the app.
// =============================================================================
// Darrell, 2026-06-16: "inside the poetech app as well — actual proof inside the
// app, all loops return and inform inside." This renders the REAL state of the
// branch/merge orchestration from GitHub (lib/github-ops.js): what merged into
// main + its SHA, which PRs are in flight, which lane each is in (PARALLEL-SAFE
// vs MUST-SERIALIZE), whether auto-merge is armed or the PR is `hold`, and the
// trunk's CI health. No mock data — when the live read fails it says so.
//
// Reads the PUBLIC repo's API unauthenticated (no token in the client), on
// mount + manual refresh only (60/hr budget). Matches the WorkflowStatus /
// LlmHealth live-status pattern and the shared KpiDot palette.
import React, { useEffect, useState, useCallback } from 'react';
import { KpiDot } from './KpiDot.jsx';
import { fetchOps, fetchDeliveryRecord, landOrder, GITHUB_SLUG } from '../lib/github-ops.js';
import LessonPaceStrip from './LessonPaceStrip.jsx';
import { fetchSiteHealth } from '../lib/site-health.js';
import { fetchNasHeartbeat, heartbeatStatus, lastCycleLine } from '../lib/nas-heartbeat.js';
import { fetchLessonQueueCensus, censusStatus } from '../lib/lesson-queue-census.js';
import { supabase } from '../lib/supabase.js';
import { fetchHarvestHealth } from '../lib/harvest-health.js';
import { fetchOpenclawTower } from '../lib/openclaw-tower.js';
import { fetchFleetCensus } from '../lib/fleet-census-live.js';
// THE JOBS, BY NAME (DR-1189): every clocked workflow, last ran, never ran in
// the window, sequence, logs, and the missed-cycle reminder.
import { fetchJobsLedger } from '../lib/jobs-ledger.js';
import JobsLedgerStrip from './JobsLedgerStrip.jsx';
import DataIntegrityReport from './DataIntegrityReport.jsx';
import ExposureStrip from './ExposureStrip.jsx';
import AriGaps from './AriGaps.jsx';
import { REPEATABLE_GOVERNANCE } from '../lib/purpose.js';
import { localWhen } from '../lib/local-when.js';

function laneBadge(lane) {
  if (lane === 'parallel-safe') return { status: 'good', label: 'parallel-safe' };
  if (lane === 'must-serialize') return { status: 'attention', label: 'must-serialize' };
  return { status: 'idle', label: 'lane unknown' };
}

function prKpi(p) {
  if (p.hold) return { status: 'idle', label: 'hold (parked)' };
  if (p.draft) return { status: 'idle', label: 'draft' };
  if (p.autoMerge) return { status: 'good', label: 'auto-merge armed' };
  return { status: 'attention', label: 'open — no auto-merge' };
}

// The uptime verdict, from the outside-in probe's real runs (DR-0125). Deploy
// green is NOT site-up (2026-07-08; LESSONS P26) — this is the site's own line.
// HarvestStrip — the transcript pipeline, where a steward will actually see it.
//
// Darrell 2026-08-11: "fix the witness too... in app surface." The probe had
// rung four times a day for five days into a GitHub issue while the corpus sat
// at 81 of 860 for 35 days. DR-0135's standard is probe -> READOUT -> actuator
// -> announce, and the readout was the missing half: a stalled data plane was
// visible only to whoever opened the repo's issues.
//
// Every number here is the PROBE's own measurement, read live (DR-0121) — this
// never computes a second, possibly-disagreeing figure. Unreadable is stated as
// unreadable, never drawn as green (DR-0076).
function HarvestStrip({ harvest }) {
  if (!harvest) return null;
  if (!harvest.ok) {
    return (
      <p className="text-[0.625rem] text-[#5A5751] mb-2">
        Harvest record unreadable right now — {harvest.notice}
      </p>
    );
  }
  const { stats, latest, incident } = harvest;
  const stalled = incident ? incident.open : (stats && stats.measured ? !stats.ok : null);
  const kpi = stalled === null
    ? { status: 'idle', label: 'not yet measured' }
    : stalled
      ? { status: 'problem', label: latest && latest.state === 'blocked' ? 'blocked — running, being refused' : 'silent — the rider is not executing' }
      : { status: 'good', label: 'transcripts advancing' };
  return (
    <div className="border border-[#E8E4DC] bg-[#FAF8F4] p-2 mb-3 text-[0.6875rem]">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-semibold text-[#1A1815]">Transcript harvest — the data plane</span>
        <KpiDot status={kpi.status} label={kpi.label} />
      </div>
      <p className="text-[0.625rem] text-[#5A5751] mt-1">
        {latest && latest.transcribed != null && latest.total != null
          ? <>{latest.transcribed} of {latest.total} transcribed{latest.owed != null ? ` · ${latest.owed} still owed` : ''}.{' '}</>
          : <>The probe has not recorded counts yet.{' '}</>}
        {latest && latest.quietHours != null && stalled
          ? <>Nothing has succeeded in {latest.quietHours}h.{' '}</>
          : null}
        {stats && stats.measured
          ? <>{stats.checks} checks read, {stats.failing} failing{stats.streak > 1 ? ` (${stats.streak} in a row the same way)` : ''}.{' '}</>
          : null}
        {incident && incident.url
          ? <a href={incident.url} target="_blank" rel="noopener noreferrer" className="text-[#B85838] underline">the record</a>
          : null}
      </p>
    </div>
  );
}

// DR-1360: the NAS's own heartbeat, beside the site witness. The runner's
// probes of the NAS died with the runner's tailnet key on 2026-11-04 and nobody
// knew for two days; this reads a row the NAS writes itself, on its own clock,
// so a dead key, clock or NAS shows here within two cycles. Never blank: never
// seen says never, unreadable says unreadable, silent says how long.
function HeartbeatStrip({ heart }) {
  if (!heart) return null;
  const s = heartbeatStatus(heart.row, { reason: heart.reason });
  const stamp = s.stamp;
  return (
    <div className="border border-[#E8E4DC] bg-[#FAF8F4] p-2 mb-3 text-[0.6875rem]" data-testid="nas-heartbeat">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-semibold text-[#1A1815]">the NAS — its own heartbeat</span>
        <KpiDot status={s.kpi} label={s.label} />
      </div>
      <p className="text-[0.625rem] text-[#5A5751] mt-1">
        {stamp
          ? `Written by ${stamp.host || 'the NAS'} on its own clock${stamp.services != null && stamp.services >= 0 ? `, ${stamp.services} services on that clock` : ''}; no runner, key or GitHub between it and this line.`
          : 'The NAS writes one row per clock cycle into the inbox table; until the first row lands, this line says never. If it stays at never after the merge syncs to the NAS, the clock or the credential on the NAS is the thing to check.'}
      </p>
      {stamp && lastCycleLine(stamp.lastCycle) && (
        <p className="text-[0.625rem] text-[#1A1815] mt-1" data-testid="nas-heartbeat-cycle">
          {lastCycleLine(stamp.lastCycle)}
        </p>
      )}
    </div>
  );
}

// DR-1414, under DR-1360: what waits in the lesson queue, as the NAS counted it
// on its own clock. THE WAY'S STEP 7 -- a loop that shows nowhere in the app is
// not home (THE-WAY-A-SERVICE-COMES-HOME, "a loop is a service too", steps
// 1,2,4,6,7,8), and the census read by nothing on a screen was exactly that.
// Three things this line will not do: it never renders an uncounted queue as an
// empty one (DR-1186 -- the failure `inbox-lessons-waiting.yml` was rewritten to
// stop making), it never presents a stale number as current, and it never shows
// a count without naming it when that count asked a DIFFERENT question than the
// house means by "waiting" (DR-0725).
export function QueueCensusStrip({ census }) {
  if (!census) return null;
  const s = censusStatus(census.row, { reason: census.reason });
  return (
    <div className="border border-[#E8E4DC] bg-[#FAF8F4] p-2 mb-3 text-[0.6875rem]" data-testid="lesson-queue-census">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-semibold text-[#1A1815]">the lesson queue — as the NAS counted it</span>
        <KpiDot status={s.kpi} label={s.label} />
      </div>
      <p className="text-[0.625rem] text-[#5A5751] mt-1">
        {s.census
          ? `Counted by ${s.census.host || 'the NAS'} on its own clock; no tailnet, runner or key between the count and this line.`
          : 'The NAS counts its own lesson queue each clock cycle and writes one row. Until the first row lands this says never counted — which is not the same as nothing waiting.'}
      </p>
      {s.drift && (
        <p className="text-[0.625rem] text-[#B85838] mt-1" data-testid="lesson-queue-census-drift">
          {s.drift}
        </p>
      )}
      {s.census && s.total != null && s.total > 0 && (
        <p className="text-[0.625rem] text-[#1A1815] mt-1" data-testid="lesson-queue-census-roads">
          {Object.entries(s.census.byShape)
            .map(([shape, n]) => `${n} ${shape}`)
            .join(' · ') || 'no shape recorded'}
        </p>
      )}
    </div>
  );
}

function UptimeStrip({ health }) {
  if (!health) return null;
  if (!health.ok) {
    return (
      <p className="text-[0.625rem] text-[#5A5751] mb-2">
        Uptime record unreadable right now — {health.notice}
      </p>
    );
  }
  const { probe, incidents, freshness: fr } = health;
  const openIncident = incidents.find((i) => i.state === 'open');
  const up = openIncident ? false : (probe.latest ? probe.latest.verdict === 'up' : null);
  const kpi = up === null
    ? { status: 'idle', label: 'not yet measured' }
    : up
      ? { status: 'good', label: 'site up (probed from outside)' }
      : { status: 'problem', label: 'site failing the probe' };
  return (
    <div className="border border-[#E8E4DC] bg-[#FAF8F4] p-2 mb-3 text-[0.6875rem]">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-semibold text-[#1A1815]">poetech.us — live site</span>
        <span className="flex items-center gap-2">
          <KpiDot status={kpi.status} label={kpi.label} />
          {fr && fr.known && (
            <KpiDot
              status={fr.fresh ? 'good' : 'attention'}
              label={fr.fresh ? `serving main (${fr.deployedSha})` : `stale: serving ${fr.deployedSha}, main is ${fr.mainSha}`}
            />
          )}
        </span>
      </div>
      <p className="text-[0.625rem] text-[#5A5751] mt-1">
        {probe.measured
          ? <>Today: {probe.checksToday} outside-in checks, {probe.downToday} failing.{' '}</>
          : <>The probe has not completed a run yet — the record starts measuring on its first fire.{' '}</>}
        {openIncident ? (
          <a href={openIncident.url} target="_blank" rel="noreferrer" className="underline decoration-dotted font-semibold">
            Open incident #{openIncident.number} ({openIncident.observations} observations)
          </a>
        ) : (
          incidents.length > 0
            ? <>Downtime ledger: {incidents.length} recorded incident{incidents.length === 1 ? '' : 's'}, none open.</>
            : <>No recorded incidents yet.</>
        )}
      </p>
    </div>
  );
}

// OpenClaw on the 4070 tower (DR-0670) — up, model, last run, brakes armed,
// read live from the witness record the openclaw-tower lane writes. Unknown is
// drawn as unknown, with the reason in words; it is never drawn green.
const brakeWord = (v) => (v === true ? 'armed' : v === false ? 'NOT armed' : 'unknown');

export function OpenclawTowerStrip({ tower }) {
  const t = tower && tower.status ? tower.status : null;
  if (!t) return null;
  const kpi = t.state === 'up'
    ? { status: 'good', label: t.label }
    : t.state === 'down'
      ? { status: 'problem', label: t.label }
      : { status: 'idle', label: 'unknown' };
  const run = t.lastRun;
  return (
    <div className="border border-[#E8E4DC] bg-[#FAF8F4] p-2 mb-3 text-[0.6875rem]" data-testid="openclaw-tower-strip">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-semibold text-[#1A1815]">OpenClaw — the 4070 tower</span>
        <KpiDot status={kpi.status} label={kpi.label} />
      </div>
      <p className="text-[0.625rem] text-[#5A5751] mt-1">
        {t.state === 'unknown' ? <>State unknown: {t.reason}.{' '}</> : null}
        Model: {t.model && t.model.name ? <span className="font-mono">{t.model.name}</span> : 'unknown'}
        {t.model && t.model.present === false ? ' (not pulled)' : ''}.{' '}
        Last run: {run && run.at
          ? <>{run.role || 'run'} {run.verdict || ''} {localWhen(run.at)}{run.reason ? ` — ${run.reason}` : ''}.{' '}</>
          : <>none recorded.{' '}</>}
        Brakes — budget {brakeWord(t.brakes.budget)}, lock {brakeWord(t.brakes.lock)}, kill {t.brakes.kill === true ? 'armed (every role live by record)' : t.brakes.kill === false ? `holding: ${t.brakes.killReason}` : 'unknown'}.{' '}
        The chat-ops pilot is report-only; the family agent is under evaluation with no channel paired.{' '}
        {tower.url
          ? <a href={tower.url} target="_blank" rel="noopener noreferrer" className="text-[#B85838] underline">the record</a>
          : null}
      </p>
    </div>
  );
}

// FleetCensusStrip — how many jobs we have, how many are on, and how many have
// ever actually run (DR-1148; the census itself is DR-1140).
//
// Darrell brought back a migration census — 149 jobs, 131 enabled, 78 with a
// last run date — and asked whether the disabled ones need to move and whether
// the enabled ones with no run date have ever run. The answer he could not get
// about our OWN fleet now lives here, and the strip's main job is to keep the
// distinction the question turns on: "enabled with no last run date" is THREE
// populations with three opposite decisions, never one number. Nothing is
// computed here — every figure is the census's own measurement, read live.
export function FleetCensusStrip({ fleet }) {
  if (!fleet) return null;
  if (!fleet.ok) {
    return (
      <p className="text-[0.625rem] text-[#5A5751] mb-2" data-testid="fleet-census-strip">
        Fleet census unreadable right now — {fleet.notice || (fleet.verdict && fleet.verdict.line) || 'no reason given'}
      </p>
    );
  }
  const { census: c, answer: a, verdict: v, freshness: fr } = fleet;
  const kpi = v.tone === 'good'
    ? { status: 'good', label: v.line }
    : v.tone === 'bad'
      ? { status: 'problem', label: v.line }
      : { status: 'idle', label: v.line };
  return (
    <div className="border border-[#E8E4DC] bg-[#FAF8F4] p-2 mb-3 text-[0.6875rem]" data-testid="fleet-census-strip">
      <div className="flex items-center justify-between gap-2 flex-wrap">
        <span className="font-semibold text-[#1A1815]">The fleet — how many jobs, how many on, how many have ever run</span>
        <span className="flex items-center gap-2">
          <KpiDot status={kpi.status} label={kpi.label} />
          {fr && fr.known && (
            <KpiDot
              status={fr.stale ? 'attention' : 'good'}
              label={fr.stale
                ? `census stale (last ran ${String(fr.lastRunAt || '').slice(0, 10) || 'at an unknown time'})`
                : `censused ${String(fr.lastRunAt || '').slice(0, 10)}`}
            />
          )}
        </span>
      </div>
      <p className="text-[0.625rem] text-[#5A5751] mt-1">
        {c.total} jobs · {c.enabled} enabled · {c.disabled} disabled ·{' '}
        {c.withALastRun} with a last run.{' '}
        {a ? (
          <>
            Of the <span className="font-semibold">enabled</span> ones with none:{' '}
            <span className="font-semibold">{a.nothingFiresIt.length}</span> nothing
            fires on a clock (on-demand — correct),{' '}
            <span className="font-semibold">{a.askedAndEmpty.length}</span> on a clock with the history
            asked and empty,{' '}
            <span className="font-semibold">{a.nobodyAsked.length}</span> the history was never asked.{' '}
            {/* Darrell's FIRST question, kept in its own column (DR-1149): a
                disabled job is not an unasked one, and counting it with the
                unasked answers the wrong question. */}
            {a.disabled.length ? (
              <>
                Separately, <span className="font-semibold">{a.disabled.length}</span> turned off:{' '}
                <span className="font-mono">{a.disabled.map((j) => j.name).join(', ')}</span> — on or
                off is a decision, not a gap.{' '}
              </>
            ) : null}
          </>
        ) : null}
        &quot;Never, in retained history&quot; is not &quot;never once fired&quot;, and unknown is never
        counted as never.{' '}
        {fleet.reportUrl
          ? <a href={fleet.reportUrl} target="_blank" rel="noopener noreferrer" className="text-[#B85838] underline">the census</a>
          : null}
      </p>
    </div>
  );
}

export default function OpsBoard() {
  const [state, setState] = useState({ phase: 'loading', data: null });
  const [health, setHealth] = useState(null);
  const [heart, setHeart] = useState(null);
  const [census, setCensus] = useState(null);
  const [harvest, setHarvest] = useState(null);
  const [tower, setTower] = useState(null);
  const [fleet, setFleet] = useState(null);
  const [jobs, setJobs] = useState(null);
  const [delivery, setDelivery] = useState(null);

  const load = useCallback(async () => {
    setState((s) => ({ phase: 'loading', data: s.data }));
    const [data, sh, hh, oc, fc, jl, hb, qc, dl] = await Promise.all([
      fetchOps(),
      fetchSiteHealth().catch(() => null),
      fetchHarvestHealth().catch(() => null),
      fetchOpenclawTower().catch(() => null),
      fetchFleetCensus().catch(() => null),
      fetchJobsLedger().catch(() => null),
      // DR-1360: the house's own witness, read from the row the NAS writes.
      fetchNasHeartbeat({ supabase }).catch((e) => ({ row: null, reason: String(e && e.message ? e.message : e) })),
      // DR-1414: what waits to be built, counted by the NAS itself. A thrown
      // read becomes a NAMED reason, never a silent null that would render as
      // an empty queue (DR-1186).
      fetchLessonQueueCensus({ supabase }).catch((e) => ({ row: null, reason: String(e && e.message ? e.message : e) })),
      // DR-1880: the merged record the lesson pace is summed from.
      fetchDeliveryRecord().catch((e) => ({ ok: false, merges: [], notice: String(e && e.message ? e.message : e) })),
    ]);
    setState({ phase: 'ready', data });
    setHealth(sh);
    setHeart(hb);
    setCensus(qc);
    setHarvest(hh);
    setTower(oc);
    setFleet(fc);
    setJobs(jl);
    setDelivery(dl);
  }, []);

  useEffect(() => { load(); }, [load]);

  const data = state.data;
  const ordered = data && data.pulls ? landOrder(data.pulls) : [];

  return (
    <section className="bg-white border border-[#5A6E3D] p-3 mt-4">
      <div className="flex items-center justify-between gap-2 flex-wrap mb-2">
        <h3 className="text-sm font-semibold" style={{ fontFamily: '"Fraunces", serif' }}>
          🛰️ Orchestration — live from the repo
        </h3>
        <div className="flex items-center gap-2">
          {data && data.mainCi && <KpiDot status={data.mainCi.status} label={data.mainCi.label} />}
          <button
            type="button"
            onClick={load}
            disabled={state.phase === 'loading'}
            className="text-[0.625rem] uppercase tracking-wider px-2 py-1 border border-[#1A1815] hover:bg-[#FAF8F4] disabled:opacity-50"
          >
            {state.phase === 'loading' ? 'Reading…' : 'Refresh'}
          </button>
        </div>
      </div>

      {/* WHY THIS BOARD EXISTS, in the Governor's declared words (DR-0607, read
          from lib/purpose.js): a governance surface recognizes patterns,
          surfaces risks, and helps the decision — without depending on one
          person's institutional knowledge. This board is that purpose applied
          to the delivery lane: the lane's state lives HERE, read live, never in
          one steward's memory of which PR was parked. */}
      <p className="text-[0.6875rem] leading-relaxed text-[#5A5751] mb-2" data-testid="ops-board-purpose" style={{ fontFamily: '"Fraunces", serif' }}>
        {REPEATABLE_GOVERNANCE.statement} This board is that purpose applied to the delivery lane: what merged, what is in flight, what is parked, and whether the site is up — read live, never from one person's memory.
      </p>

      {/* The model, documented beside its live proof (DR-0103 / DR-0065). This
          is static-by-design operating documentation; the state BELOW it is the
          live proof it's true. */}
      <div className="border border-[#E8E4DC] bg-[#FAF8F4] p-2 mb-3 text-[0.6875rem] text-[#5A5751]" style={{ fontFamily: '"Fraunces", serif' }}>
        <span className="font-semibold text-[#1A1815]">The delivery lane.</span>{' '}
        Work lands on green without a manual merge: an agent (<span className="font-mono">claude/*</span>)
        or release-lane branch opens a PR and auto-merges the instant the gates pass
        (lint · full test suite · tenancy/contrast/isolation guards · real build) — merge = deploy.
        The gate is the brake; the <span className="font-semibold">hold</span> label is the
        governor's hand to park a PR for a soak or review. Cadence is minutes, not a reflexive hour.
        <span className="block mt-1 text-[0.625rem]">
          Governed by{' '}
          <a
            href={`https://github.com/${GITHUB_SLUG}/blob/main/docs/decisions/DR-0103-streamlined-delivery-loop-agent-prs-auto-merge-on-green.md`}
            target="_blank" rel="noreferrer"
            className="font-mono underline decoration-dotted"
          >DR-0103</a>. The live lane below is the proof.
        </span>
      </div>

      {/* The site's own line — up + fresh, measured from outside (DR-0125). */}
      <AriGaps />
      <UptimeStrip health={health} />
      <HeartbeatStrip heart={heart} />
      <QueueCensusStrip census={census} />
      {delivery && <LessonPaceStrip open={state.data && state.data.ok ? state.data.pulls : null} delivery={delivery} />}
      <HarvestStrip harvest={harvest} />
      <OpenclawTowerStrip tower={tower} />
      {/* The fleet's own line — jobs, enabled, and how many have ever run (DR-1148). */}
      <FleetCensusStrip fleet={fleet} />
      {/* The jobs by their actual names — last ran, never ran in the window, sequence, logs, missed-cycle reminder (DR-1189). */}
      <JobsLedgerStrip jobs={jobs} />
      {/* What an attacker would use, ranked before any fix (DR-1408). */}
      <ExposureStrip />

      {/* Data-integrity standard report — how much of the app is verified
          live-data vs painted, and the trend over time (DR-0196; Darrell
          2026-07-20 "add these audits to the reports as a standard"). */}
      <div className="mb-3">
        <DataIntegrityReport />
      </div>

      {state.phase === 'loading' && !data && (
        <p className="text-xs text-[#5A5751]">Reading live state from GitHub…</p>
      )}

      {data && (
        <>
          {/* What main actually is right now — the real merged SHA. */}
          {data.main ? (
            <p className="text-xs text-[#1A1815] mb-2">
              <span className="text-[#5A5751]">main HEAD</span>{' '}
              <a
                href={`https://github.com/${GITHUB_SLUG}/commit/${data.main.sha}`}
                target="_blank" rel="noreferrer"
                className="font-mono font-semibold underline decoration-dotted"
              >{data.main.shortSha}</a>{' '}
              — {data.main.title}
            </p>
          ) : null}

          {/* In-flight PRs, in suggested land order. */}
          {ordered.length > 0 ? (
            <div className="mb-2">
              <div className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] font-semibold mb-1">
                In flight — suggested land order ({ordered.length})
              </div>
              <ul className="space-y-1">
                {ordered.map((p) => {
                  const lb = laneBadge(p.lane);
                  const k = prKpi(p);
                  return (
                    <li key={p.number} className="text-xs border-b border-[#E8E4DC] pb-1">
                      <div className="flex items-center justify-between gap-2 flex-wrap">
                        <a
                          href={`https://github.com/${GITHUB_SLUG}/pull/${p.number}`}
                          target="_blank" rel="noreferrer"
                          className="font-semibold underline decoration-dotted"
                        >#{p.number}</a>
                        <span className="flex items-center gap-2">
                          <KpiDot status={lb.status} label={lb.label} />
                          <KpiDot status={k.status} label={k.label} />
                        </span>
                      </div>
                      <div className="text-[#5A5751]">
                        <span className="font-mono">{p.branch}</span> — {p.title}
                      </div>
                    </li>
                  );
                })}
              </ul>
              {/* Held PRs are deliberately parked out of the lane. */}
              {data.pulls.filter((p) => p.hold).length > 0 && (
                <p className="text-[0.625rem] text-[#5A5751] mt-1">
                  Parked (<span className="font-semibold">hold</span>):{' '}
                  {data.pulls.filter((p) => p.hold).map((p) => `#${p.number}`).join(', ')} — awaiting review, won't auto-merge.
                </p>
              )}
            </div>
          ) : (
            data.ok && <p className="text-xs text-[#5A5751] mb-2">No PRs in flight — main is the latest.</p>
          )}

          {/* Recently merged into main, with real SHAs. */}
          {data.recentMerges && data.recentMerges.length > 0 && (
            <div className="mb-1">
              <div className="text-[0.5625rem] uppercase tracking-wider text-[#5A5751] font-semibold mb-1">Recently landed</div>
              <ul className="space-y-0.5">
                {data.recentMerges.slice(0, 6).map((c) => (
                  <li key={c.sha} className="text-xs text-[#5A5751]">
                    <a
                      href={`https://github.com/${GITHUB_SLUG}/commit/${c.sha}`}
                      target="_blank" rel="noreferrer"
                      className="font-mono underline decoration-dotted"
                    >{c.shortSha}</a>{' '}
                    {c.title}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {data.notice && (
            <p className="text-[0.625rem] text-[#B85838] mt-1">{data.notice}</p>
          )}
          <p className="text-[0.5625rem] text-[#5A5751] mt-2">
            Live from <span className="font-mono">github.com/{GITHUB_SLUG}</span> · public repo, read-only, no token in the app.
          </p>
        </>
      )}
    </section>
  );
}
