#!/usr/bin/env node
// =============================================================================
// lesson-inbox-bell.mjs -- the bell's decision, deterministic, no model (DR-0725)
// =============================================================================
// Darrell 2026-09-30: "I don't like timers... they cost more than we need...
// don't we have a better solution/s?" and 2026-10-01: "Why can't it just be
// triggered by me doing the lesson so it's not a timer!!!!!" -- then, of a
// lesson showing "building": "how long?"
//
// Given the lesson rows in flight (scripts/lesson-inbox-progress.sql, psql -At
// with '|') and the bell PR's earlier comments, decide whether to ring:
//   - nothing in flight                         -> no comment (no AI turn)
//   - no row reached a new milestone            -> no comment
//   - a row reached a new milestone             -> ONE comment listing every
//     (waiting, building, gated, awaiting-review,  row in flight: id, who,
//      shipped, captured, handed back)             when, its milestone, start,
//                                                  elapsed, attempt, writers,
//                                                  gates, and the PR once shipped
//   - the per-day cap reached                   -> no comment (the brake; DR-0248)
// The milestone rule is the NAS bell's own (lesson_builder.py bell_milestone),
// so the NAS dispatches and this comment agree on what is new.
//
// NEVER A BODY. The parser keeps four fields of a row; a tag that could break
// out of the comment (or that carries free text, such as build-reason:) is
// dropped. created_at is carried so the comment's own time minus the row's
// time is the measured insert-to-bell seconds.
//
// CLI:
//   node scripts/lesson-inbox-bell.mjs --rows rows.txt --comments comments.json
//        [--versions versions.txt] [--prs prs.json] --out body.md
//     prints {"post":bool,"reason":"...","waiting":n,"keys":[...]} and writes
//     the comment body to --out only when post is true.
//   node scripts/lesson-inbox-bell.mjs --status --rows rows.txt
//        [--versions versions.txt] [--prs prs.json] [--service service.json] [--recent recent.txt]
//     prints the lesson builder's state and every row in flight (read-only).
// =============================================================================
import fs from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';

export const MARKER = 'lesson-bell:v1';
export const MAX_PER_DAY = 24; // never more AI wakes than the hourly Routine it replaces
const DAY_MS = 86400000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/;
const SAFE_TAG = /^[A-Za-z0-9:@._\-/+]{1,200}$/;
const STAMP = /^\d{4}-\d{2}-\d{2}[ T]\d{2}:\d{2}:\d{2}(\.\d+)?([+-]\d{2}(:?\d{2})?|Z)?$/;
const STAGE = /^build:([a-z-]+)@(\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ)$/;
const STALE = /^stale-alarm@\d{4}-\d\d-\d\dT\d\d:\d\d:\d\dZ$/;

/** psql -At '|' rows -> [{ id, created_at, created_by, tags }]. Every other column is dropped. */
export function parseWaiting(text) {
  const out = [];
  for (const line of String(text || '').split('\n')) {
    if (!line.trim()) continue;
    const cols = line.split('|');
    if (cols.length < 6) continue;
    const id = cols[0].trim();
    const createdAt = cols[1].trim();
    const createdBy = cols[2].trim();
    // tags is the 5th column; the source (4th) never contains '|' in practice,
    // but read tags from the right so a stray '|' cannot shift it.
    const tagsText = cols.slice(4, cols.length - 1).join('|');
    if (!UUID.test(id)) continue;
    let tags = [];
    try { tags = JSON.parse(tagsText); } catch { tags = []; }
    out.push({
      id,
      created_at: STAMP.test(createdAt) ? createdAt : 'unknown',
      created_by: UUID.test(createdBy) ? createdBy : 'unknown',
      tags: safeTags(tags),
      // THE REASON IS READ HERE OR IT IS NEVER READ AT ALL (DR-1972).
      // DR-1935 added rawReason() to read "past safeTags" -- but safeTags is
      // applied HERE, one layer earlier, so by the time progressOf called it the
      // array had already lost the tag. MEASURED on main after DR-1935 shipped:
      // the bell's own run log carries `build-reason:` on the row, and the
      // comment it posted carried no cause at all. Driven end to end, a real
      // psql line gives tags ["lesson","build:claimed@...","build:failed@..."]
      // and a cause of nothing.
      //
      // DR-1935's unit tests passed throughout, because they build rows by hand
      // with raw tags and never go through parseWaiting. They proved the
      // fixture, not the system -- the failure DR-0076 section 3 names, in the
      // very change that was written to stop a witness dropping what it knew.
      // So the reason is extracted from the RAW array at the one place it still
      // exists, and safeTags keeps filtering everything else exactly as before.
      reason: rawReason(Array.isArray(tags) ? tags : []),
    });
  }
  return out;
}

export function safeTags(tags) {
  return (Array.isArray(tags) ? tags : []).filter((t) => typeof t === 'string' && SAFE_TAG.test(t));
}

/** { stage: last ISO time } from a row's builder stage tags. */
export function stageTimes(tags) {
  const out = {};
  for (const t of safeTags(tags)) {
    const m = STAGE.exec(t);
    if (m) out[m[1]] = m[2];
  }
  return out;
}

/** Where a lesson row stands, from its tags alone -- the NAS bell's bell_milestone(). */
export function milestone(tags) {
  const t = safeTags(tags);
  if (!t.includes('lesson')) return null;
  const times = stageTimes(t);
  if (t.includes('lesson-published') || times.published) return 'shipped';
  if (t.includes('lesson-captured')) return 'captured';
  if (t.includes('awaiting-review')) return 'awaiting-review';
  if (t.includes('lesson-building')) return (times.gated || '') >= (times.claimed || '~') ? 'gated' : 'building';
  // Only the builder's stage tags (`build:<stage>@<time>`), never the app's
  // own `build:<sha>` stamp (DR-0697), which every row carries from birth.
  const n = t.filter((x) => /^build:[a-z-]+@/.test(x)).length;
  // DR-0771: a row the stale alarm rang for is new news too; both counts ride.
  const alarms = staleAlarms(t).length;
  return `waiting${n ? `#b${n}` : ''}${alarms ? `#s${alarms}` : ''}`;
}

/** The stale alarm's own stamps on a row (stale-alarm@<time>, migration 0252). */
export function staleAlarms(tags) {
  return safeTags(tags).filter((x) => STALE.test(x)).map((x) => x.slice('stale-alarm@'.length)).sort();
}

/** One key per row in flight: its id and its milestone. */
export function rowKey(row) {
  return `${row.id}|${milestone(row.tags)}`;
}

export function waitingKeys(rows) {
  return [...new Set((rows || []).filter((r) => milestone(r.tags)).map(rowKey))].sort();
}

const bodyOf = (c) => String((c && typeof c === 'object' ? c.body : c) || '');

/** The keys named in the bell's own LAST comment (null when it never rang).
 *  Each comment is a body string or { body, created_at }. */
export function lastRungKeys(comments) {
  const re = new RegExp(`<!-- ${MARKER} keys=([^ ]*) -->`);
  for (let i = (comments || []).length - 1; i >= 0; i -= 1) {
    const m = re.exec(bodyOf(comments[i]));
    if (m) return m[1] ? m[1].split(',').sort() : [];
  }
  return null;
}

/**
 * When the bell last rang, as ms, or null if it never has (DR-1940).
 * Reads the bell's own marker so another bot's comment cannot be mistaken
 * for a ring.
 */
export function lastRingAt(comments) {
  for (let i = (comments || []).length - 1; i >= 0; i -= 1) {
    const c = comments[i];
    if (!bodyOf(c).includes(`<!-- ${MARKER} `)) continue;
    const t = Date.parse(c && c.created_at);
    if (Number.isFinite(t)) return t;
  }
  return null;
}

/** How many of the bell's own comments landed in the last day. */
export function ringsToday(comments, now = Date.now()) {
  return (comments || []).filter((c) => {
    if (!bodyOf(c).includes(`<!-- ${MARKER} `)) return false;
    const t = Date.parse(c && c.created_at);
    return Number.isFinite(t) && now - t < DAY_MS;
  }).length;
}

export function decide(rows, comments, { maxPerDay = MAX_PER_DAY, now = Date.now(), road = 'nas' } = {}) {
  const last = lastRungKeys(comments);
  let keys = waitingKeys(rows);
  // THE SERVED ROAD KNOWS LESS (DR-1859). The house's census names a waiting
  // row and nothing about how far its build got, so every key it yields is
  // `<id>|waiting`. Read against a last comment written from the NAS road
  // (`<id>|waiting#b1`), that would look like news for every handed-back row
  // each time the roads alternate. So on this road a row the last comment
  // already named keeps the key it had: only a row never named is news.
  if (road === 'served' && last) {
    const known = new Map(last.map((k) => [k.split('|')[0], k]));
    keys = [...new Set(keys.map((k) => known.get(k.split('|')[0]) || k))].sort();
  }
  const waiting = (rows || []).filter((r) => String(milestone(r.tags)).startsWith('waiting')).length;
  if (!keys.length) return { post: false, reason: 'nothing in flight', waiting: 0, keys };
  // A row that left the set (captured by the intake, aged out) is not news; a
  // row at a milestone the last comment did not name is.
  const fresh = last ? keys.filter((k) => !last.includes(k)) : keys;
  if (!fresh.length) {
    return { post: false, reason: 'nothing changed since the last ring', waiting, keys };
  }
  const today = ringsToday(comments, now);
  // A DAILY TOTAL IS NOT A RATE (DR-1940). MEASURED 2026-12-16: 20 of the 24
  // rings were spent in the trailing day and the last FIVE inside 39 minutes,
  // because this lane is event-driven (repository_dispatch from the builder,
  // no schedule) and the stale alarm keeps stamping 181 rows, so every burst
  // mints fresh keys. A cap with no floor spends the day's budget by mid
  // morning and then goes silent -- and DR-1186 says silence on a witness
  // reads as "it did not run". Saturated, then absent: both halves of DR-0975
  // in one lane.
  //
  // BUT THE FLOOR GOES ON THE CHURN, NOT ON THE NEWS. A first cut throttled
  // every ring and broke this suite's own `each milestone is new news` case --
  // rightly, because a row REACHING a stage is the thing the bell is for. What
  // was actually measured is different: rows already named, re-keyed only
  // because `#b<attempts>` or `#s<alarms>` ticked. A row that is still waiting
  // and was already reported is not a new stage; it is the same news counted
  // again. So a fresh key at a real stage rings at once, and the floor applies
  // only when EVERY fresh key is that churn.
  //
  // The gap is DERIVED from the budget, never guessed: 24 rings across 24
  // hours is one an hour, so it is the day divided by the cap, and the two can
  // never drift apart.
  const named = new Set((last || []).map((k) => k.split('|')[0]));
  const churnOnly = Boolean(last) && fresh.every(
    (k) => named.has(k.split('|')[0]) && String(k.split('|')[1] || '').startsWith('waiting'),
  );
  const gapMs = Math.floor(DAY_MS / Math.max(1, maxPerDay));
  const since = lastRingAt(comments);
  if (churnOnly && since != null && now - since < gapMs) {
    const waitMin = Math.ceil((gapMs - (now - since)) / 60000);
    return {
      post: false,
      reason: `only re-counted waiting rows; rang ${Math.round((now - since) / 60000)} min ago and the floor is ${Math.round(gapMs / 60000)} min (${maxPerDay}/day spread), ${waitMin} min to go`,
      waiting, keys, fresh, today, churnOnly,
    };
  }
  // THE CAP MUST NOT SILENCE THE NEWS (DR-1970). MEASURED, the day DR-1940
  // landed: the bell spent all 24 rings by 06:32 and then said nothing for
  // 8 h 44 min, while THIRTY lessons shipped and the waiting count fell from
  // 164 to 134. The run log is unambiguous --
  //   {"post":false,"reason":"the per-day cap of 24 rings is reached","waiting":136}
  // -- and the lane ran fifteen times in that window and withheld every one.
  // DR-1940 wrote this outcome down in advance and landed 45 minutes too late
  // to stop it: a floor bounds how FAST a budget is spent, never what happens
  // once it is gone. Churn had eaten the whole day, so the shipping could not
  // be reported at all. That is DR-0975's absent witness, reached through its
  // saturated one.
  //
  // So the cap learns the distinction the floor already makes. Churn may spend
  // only a SHARE of the budget; the remainder is held for rows that actually
  // reach a stage, and churn can never eat it. Derived from maxPerDay, never
  // guessed, so the two cannot drift: two thirds to churn, one third reserved.
  // On the measured day that would have stopped churn at 16 and left 8 rings
  // for the news that went untold.
  const churnBudget = Math.max(1, Math.floor((maxPerDay * 2) / 3));
  if (churnOnly && today >= churnBudget) {
    return {
      post: false,
      reason: `only re-counted waiting rows and churn has used ${today} of its ${churnBudget} (of ${maxPerDay}/day); the rest is held for rows that reach a stage`,
      waiting, keys, fresh, today, churnOnly, churnBudget,
    };
  }
  // The whole-day ceiling still holds, for news as well as churn: a gate that
  // can ring without limit is no gate. News simply gets the headroom first.
  if (today >= maxPerDay) {
    return { post: false, reason: `the per-day cap of ${maxPerDay} rings is reached`, waiting, keys, fresh, today, churnOnly };
  }
  return { post: true, reason: last ? 'a row reached a new milestone' : 'first ring', waiting, keys, fresh, today };
}

/** lesson_versions lines: build_id|writer|passed|published|created_at (never a body). */
export function parseVersions(text) {
  const out = [];
  for (const line of String(text || '').split('\n')) {
    const c = line.split('|').map((x) => x.trim());
    if (c.length < 4 || !UUID.test(c[0]) || !SAFE_TAG.test(c[1] || '')) continue;
    out.push({ build_id: c[0], writer: c[1], passed: c[2] === 'true' ? true : c[2] === 'false' ? false : null, published: c[3] === 't' || c[3] === 'true' });
  }
  return out;
}

/** gh pr list --json number,url,headRefName,state -> the lesson branches only. */
export function parsePrs(json) {
  let list = [];
  try { list = JSON.parse(String(json || '[]')); } catch { list = []; }
  return (Array.isArray(list) ? list : []).filter((p) => p && Number.isInteger(p.number)
    && /^claude\/lesson-l\d+-[a-z0-9-]+$/.test(String(p.headRefName || ''))
    && /^https:\/\/github\.com\/[\w.-]+\/[\w.-]+\/pull\/\d+$/.test(String(p.url || '')))
    .map((p) => ({ number: p.number, url: p.url, headRefName: p.headRefName, state: String(p.state || '').replace(/[^A-Z]/g, '') }));
}

const LABEL = {
  waiting: 'waiting for the intake',
  building: 'building on the NAS',
  gated: 'gates checked on the NAS',
  'awaiting-review': "awaiting Darrell's review",
  shipped: 'shipped',
  captured: 'captured',
};

function secondsBetween(fromIso, now) {
  const t = Date.parse(fromIso);
  return Number.isFinite(t) ? Math.max(0, Math.round((now - t) / 1000)) : null;
}

export function humanSeconds(s) {
  if (s == null) return 'unknown';
  const h = Math.floor(s / 3600);
  const m = Math.floor((s % 3600) / 60);
  return h ? `${h} h ${m} min` : m ? `${m} min ${s % 60} s` : `${s} s`;
}

/**
 * Every gate name the bell is allowed to print, and nothing else.
 *
 * WHY AN ALLOWLIST AND NOT A SCRUB (DR-1935). The row records WHY it was handed
 * back, as `build-reason:`, and the bell was dropping it -- so "is talkTogether
 * still failing?" could only be answered by querying the database by hand. But
 * the reason QUOTES THE LESSON. Measured 2026-12-16 on the live rows:
 *   process failed (levels.teen: carries a timestamp or record id ("at 4:30"))
 *   voice failed (levels.teen: the generic "God" in our own voice (say Yahweh))
 * Those are a person's own words, and this lane posts to a PUBLIC pull request
 * under a contract that says never a body. A scrub can leak what it failed to
 * anticipate; an allowlist cannot leak by construction, because only words
 * already written HERE can ever reach the comment.
 */
export const PRINTABLE_GATES = [
  // the builder's own gates (lesson_gates.py)
  'structure', 'verse', 'quotation', 'voice', 'process', 'depth', 'talk_together',
  // the repo's band gates, as the reason spells them
  'fullLevels', 'talkTogether', 'reading', 'readingLevel', 'childOverCeiling',
  'differentiation', 'title', 'short', 'part', 'levels', 'check',
];

/**
 * (names, unlisted) from a `build-reason:` string: which GATES failed, by name
 * only. Pure, and leak-proof -- it returns members of PRINTABLE_GATES and a
 * COUNT, never any text from the reason itself.
 *
 * `unlisted` is reported rather than swallowed: an allowlist that silently
 * drops a new gate name is the blind witness this whole night was about
 * (DR-0975). A gate we have not listed shows up as a number, so it is noticed.
 */
export function gatesFailedIn(reason) {
  const why = String(reason || '');
  const found = [];
  let unlisted = 0;
  const take = (token) => {
    const t = token.trim();
    if (!t) return;
    if (PRINTABLE_GATES.includes(t)) {
      if (!found.includes(t)) found.push(t);
    } else {
      unlisted += 1;
    }
  };
  // `repo gates failed (fullLevels,talkTogether)` -- a bare comma list of names.
  for (const m of why.matchAll(/repo gates failed \(([^)]*)\)/g)) {
    for (const t of m[1].split(',')) take(t);
  }
  // `<gate> failed (` -- the name is the word before " failed (", and the
  // parenthesis after it is the part that may quote the lesson, so it is never
  // read. "repo gates failed" is excluded: it is handled above.
  for (const m of why.matchAll(/([A-Za-z_]+) failed \(/g)) {
    if (m[1] === 'gates') continue;
    take(m[1]);
  }
  return { gates: found, unlisted };
}

/**
 * The row's `build-reason:` tag, read PAST safeTags on purpose (DR-1935).
 *
 * safeTags rejects anything with a space -- correct, and the reason why the
 * bell could never see this tag at all: `build-reason:` is prose by design, so
 * the one tag carrying WHY was filtered out at the door before any code looked
 * at it. Loosening SAFE_TAG is the wrong fix; it exists to keep arbitrary text
 * out of a public comment, and the lesson's own words are exactly that text.
 * So the reason gets this one narrow path, and what it returns goes ONLY to the
 * allowlist extractor -- the prose never reaches a printable variable.
 */
export function rawReason(tags) {
  const list = Array.isArray(tags) ? tags : [];
  const hit = list.find((t) => typeof t === 'string' && t.startsWith('build-reason:') && t.length <= 400);
  return hit ? hit.slice('build-reason:'.length) : '';
}

/** What a row was handed back FOR, in words that cannot carry a body. */
export function handbackCause(reason) {
  const why = String(reason || '');
  if (!why) return null;
  // The builder puts the one machine-readable signal at the front (DR-1232).
  if (/^build-reason:transient|^transient:/.test(why) || /another Claude Code process/.test(why)) {
    if (/OAuth token/.test(why)) return { kind: 'infrastructure', what: 'an OAuth token refresh raced another process' };
    return { kind: 'transient', what: 'a transient failure' };
  }
  if (/^build-reason:rate-limited|^rate-limited:/.test(why)) return { kind: 'transient', what: 'rate-limited' };
  if (/passed its wall-clock budget/.test(why)) return { kind: 'budget', what: 'it passed its wall-clock budget' };
  if (/build process crashed/.test(why)) return { kind: 'crash', what: 'the build process crashed' };
  if (/placement .* is built by the hourly Routine/.test(why)) return { kind: 'placement', what: 'it is not a Living Lesson; the hourly Routine builds it' };
  // THE OTHER HALF, NAMED (DR-1992). The first rollup to reach production read
  // `69 other · 40 transient · 9 gates · 6 infrastructure · 2 crash`, so the
  // largest bucket by far was "a reason the bell does not classify" -- a witness
  // answering "I don't know" for more than half of what it reports.
  //
  // These four come from MEASURING the live reasons, counted by leading shape
  // off the bell's own run: released 176, held-and-never-finished 149,
  // RuntimeError/git 125, no-writer-reachable 118. Two of those strings are NOT
  // in this repository -- they are produced NAS-side by code that is not checked
  // in -- so they are matched as OBSERVED in the data and said to be, rather
  // than quoted from a source file nobody here can open.
  //
  // `no writer reachable` is the one worth having. It is not a fault in the
  // lesson or the builder at all: each tower holds one seat (DR-1920), so a row
  // can wait purely because both writers are busy. That is a capacity reading,
  // and it was invisible while it sat in "other".
  if (/no writer reachable/.test(why)) return { kind: 'no-writer', what: 'no writer was free; every seat was taken (DR-1920)' };
  if (/held-and-never-finished|the claim was released/.test(why)) return { kind: 'stuck-claim', what: 'a claim was taken and never finished' };
  if (/the build that held it was gone; released/.test(why)) return { kind: 'released', what: 'the build holding it disappeared and it was released' };
  if (/waits for a mender/.test(why)) return { kind: 'mending', what: 'a house draft is waiting for a mender' };
  // An exception from the builder, named as a build error rather than left as
  // "other" -- the message after the class can quote anything, so only the
  // class is reported.
  const err = /^(?:build-reason:)?([A-Za-z]*(?:Error|Exception)):/.exec(why);
  if (err) return { kind: 'build-error', what: `the builder raised ${err[1]}` };
  const { gates, unlisted } = gatesFailedIn(why);
  if (gates.length || unlisted) {
    return {
      kind: 'gates',
      what: `gates failed: ${gates.join(', ') || 'none we list'}${unlisted ? ` (+${unlisted} not on the printable list)` : ''}`,
      gates,
      unlisted,
    };
  }
  return { kind: 'other', what: 'a reason the bell does not classify' };
}

/**
 * Is this row's recorded reason the reason it is sitting there NOW? (DR-2002)
 *
 * Only a row the queue still calls WAITING was handed back. A row that is
 * `awaiting-review`, `building`, `gated`, `captured` or `shipped` has moved
 * PAST its last hand-back, and the reason on it belongs to an earlier attempt.
 *
 * MEASURED on the live comment of 2026-12-17T01:10Z, counted off the bell's own
 * output: 99 rows carried a cause and were genuinely handed back -- and 13
 * marked "awaiting Darrell's review", one "gates checked" and one "building"
 * carried one too. Fifteen rows said "handed back for:" while not being handed
 * back, and every one of them was counted into the rollup. The headline held
 * (`released` was dominant either way) but the number was overstated and the
 * words were wrong on a row that is waiting on a person, not on a build.
 */
export function wasHandedBack(p) {
  return Boolean(p && p.cause) && String(p.milestone || '').startsWith('waiting');
}

/** What one row in flight shows: never its body. */
export function progressOf(row, { versions = [], prs = [], now = Date.now() } = {}) {
  const tags = safeTags(row.tags);
  const m = milestone(tags);
  const times = stageTimes(tags);
  const handedBack = String(m).startsWith('waiting#b');
  const alarms = staleAlarms(tags);
  const waitedSeconds = String(m).startsWith('waiting') ? secondsBetween(row.created_at, now) : null;
  const failed = tags.filter((t) => t.startsWith('build:failed@')).length;
  const groups = tags.filter((t) => t.startsWith('build-group:')).map((t) => t.slice(12)).filter((g) => UUID.test(g));
  const group = groups[groups.length - 1] || null;
  const lessonTag = tags.find((t) => t.startsWith('build-lesson:L'));
  const ll = lessonTag ? lessonTag.slice('build-lesson:L'.length) : null;
  const pr = ll ? prs.find((p) => p.headRefName.startsWith(`claude/lesson-l${ll}-`)) : null;
  const ordered = Object.entries(times).sort((a, b) => (a[1] < b[1] ? -1 : a[1] > b[1] ? 1 : 0));
  const lastStage = ordered.length ? ordered[ordered.length - 1] : null;
  const active = m === 'building' || m === 'gated';
  return {
    id: row.id,
    created_by: row.created_by,
    created_at: row.created_at,
    milestone: m,
    label: `${handedBack ? `handed back${lastStage ? ` (last: ${lastStage[0]})` : ''}, waiting for the intake` : (LABEL[m] || m)}${alarms.length ? ` · ALARM rang ${alarms.length}× (last ${alarms[alarms.length - 1]}), waited ${humanSeconds(waitedSeconds)}` : ''}`,
    alarms: alarms.length,
    last_alarm: alarms.length ? alarms[alarms.length - 1] : null,
    started: times.claimed || null,
    elapsed: active && times.claimed ? secondsBetween(times.claimed, now) : null,
    attempt: active ? failed + 1 : failed,
    last_stage: lastStage ? `${lastStage[0]}@${lastStage[1]}` : null,
    stages: ordered.map(([k, v]) => `${k}@${v}`),
    writers: [...new Set(tags.filter((t) => t.startsWith('build-writer:')).map((t) => t.slice(13)))],
    gates: group ? versions.filter((v) => v.build_id === group).map((v) => ({ writer: v.writer, passed: v.passed })) : [],
    lesson: (tags.find((t) => t.startsWith('lesson-id:')) || '').slice(10) || null,
    pr: pr ? { number: pr.number, url: pr.url, state: pr.state } : null,
    // WHY it was handed back -- gate names and a classification only, never the
    // reason's prose, which quotes the lesson (DR-1935).
    // `row.reason` is what parseWaiting kept from the RAW tags (DR-1972);
    // the rawReason(row.tags) fallback serves a row handed in directly, as
    // every unit test does -- which is exactly why those tests could pass
    // while the real path, through parseWaiting, carried nothing.
    cause: handbackCause(row.reason || rawReason(row.tags)),
  };
}

function gateText(g) {
  return `${g.writer} ${g.passed === true ? 'passed' : g.passed === false ? 'failed' : 'unknown'}`;
}

function progressLine(p) {
  const bits = [`**${p.label}**`];
  if (p.started) bits.push(`started \`${p.started}\``);
  if (p.elapsed != null) bits.push(`elapsed ${humanSeconds(p.elapsed)}`);
  if (p.attempt) bits.push(`attempt ${p.attempt}`);
  if (p.last_stage && p.milestone !== 'waiting') bits.push(`last stage \`${p.last_stage}\``);
  if (p.writers.length) bits.push(`writer${p.writers.length === 1 ? '' : 's'}: ${p.writers.map((w) => `\`${w}\``).join(', ')}`);
  if (p.gates.length) bits.push(`gates: ${p.gates.map(gateText).join(', ')}`);
  // The row's own why, so "is talkTogether still failing?" is answered by
  // reading the bell instead of querying the database by hand (DR-1935).
  if (wasHandedBack(p)) bits.push(`handed back for: ${p.cause.what}`);
  if (p.lesson) bits.push(`lesson \`${p.lesson}\``);
  if (p.pr) bits.push(`PR #${p.pr.number} (${p.pr.state.toLowerCase() || 'open'})`);
  return bits.join(' · ');
}

/**
 * Rows the queue still calls WAITING whose teaching has already shipped —
 * their row id is named in a decision record on disk. Pure.
 *
 * WHY, MEASURED 2026-10-27. The bell reported "12 waiting for the intake", the
 * oldest at 110 hours, and FOUR of the twelve were already built, merged and
 * live: 031a898a and bee78650 (both rows of ll261, DR-1234), 0593ae29 (ll262,
 * DR-1223) and 6130c486 (ll263, DR-1227). Nothing had written their
 * `lesson-captured` tag, and that tag IS the builder's lock — so the NAS
 * builder re-claimed each of them every hour and spent model budget rebuilding
 * lessons the congregation could already read. One of them was on attempt 4.
 *
 * Worse than the waste: had a retry SUCCEEDED, it would have shipped a second
 * lesson from a teaching that already had one, which is the duplicate DR-0610
 * exists to forbid.
 *
 * It was found by sweeping the waiting ids against docs/decisions BY HAND, and
 * found again on the next lesson to land, and again on the one after. A check
 * run four times by hand in one session is a check that belongs in the
 * instrument (DR-0076: every looked-fine-but-wasn't class becomes a gate). The
 * bell is the right instrument because the bell is what says the count, and
 * its count was wrong by four.
 *
 * Deliberately exact-match on the full uuid: a prefix would match any record
 * that happens to quote a few hex characters, and a false "already shipped"
 * would stop a teaching from ever being built.
 */
export function shippedButUnmarked(rows = [], records = []) {
  const out = [];
  for (const row of rows || []) {
    const id = String(row?.id || '');
    if (!UUID.test(id)) continue;
    // Only the waiting queue: a row the builder holds, or one awaiting
    // Darrell's choice, is not this defect.
    if (!String(milestone(row.tags)).startsWith('waiting')) continue;
    const hit = (records || []).find((r) => String(r?.text || '').includes(id));
    if (hit) out.push({ id, record: String(hit.file || '').split('/').pop() });
  }
  return out.sort((a, b) => a.id.localeCompare(b.id));
}

/** The comment: ids, who, when, and tag-derived progress only. */
/**
 * One line counting WHY the handed-back rows were handed back, most common
 * first, plus the gate names among them. Pure; prints only allowlisted gate
 * names and counts (DR-1935).
 */
export function causeRollup(ps) {
  const withCause = (ps || []).filter(wasHandedBack);
  if (!withCause.length) return [];
  const kinds = new Map();
  const gates = new Map();
  for (const p of withCause) {
    kinds.set(p.cause.kind, (kinds.get(p.cause.kind) || 0) + 1);
    for (const g of p.cause.gates || []) gates.set(g, (gates.get(g) || 0) + 1);
  }
  const order = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || (a[0] < b[0] ? -1 : 1));
  const bits = order(kinds).map(([k, n]) => `${n} ${k}`);
  const gateBits = order(gates).map(([g, n]) => `${g} ${n}`);
  return [
    '',
    `**Handed back for:** ${bits.join(' · ')}${gateBits.length ? ` — gates named: ${gateBits.join(', ')}` : ''}. Gate names only; the row's reason quotes the lesson and is never printed (DR-1935).`,
  ];
}

export function formatComment(rows, keys, ctx = {}) {
  const now = ctx.now ?? Date.now();
  const ps = (rows || []).filter((r) => milestone(r.tags)).map((r) => progressOf(r, { ...ctx, now }));
  const count = (pred) => ps.filter(pred).length;
  const waiting = count((p) => String(p.milestone).startsWith('waiting'));
  const alarmed = count((p) => p.alarms > 0);
  // Rows whose lesson already shipped but whose tag was never written. Named
  // FIRST, because every hour one of these sits here the builder spends a model
  // call rebuilding a lesson that is already live (see shippedButUnmarked).
  const shipped = shippedButUnmarked(rows, ctx.records);
  const lines = [
    ctx.road === 'served'
      ? `**Lesson inbox bell:** ${waiting} waiting for the intake · building, awaiting review and shipped: NOT READ on this road (unknown, not zero).`
      : `**Lesson inbox bell:** ${waiting} waiting for the intake${alarmed ? ` (${alarmed} past the stale alarm, DR-0771)` : ''} · ${count((p) => p.milestone === 'building' || p.milestone === 'gated')} building on the NAS · ${count((p) => p.milestone === 'awaiting-review')} awaiting review · ${count((p) => p.milestone === 'shipped')} shipped in the last day.`,
    // WHY the handed-back rows were handed back, counted (DR-1935). Without
    // this the bell reported a queue and never its cause, so "what is holding
    // these rows?" needed a hand-written database query every time.
    ...(ctx.road === 'served' ? [] : causeRollup(ps)),
    '',
    ...ps.map((p) => `- \`${p.id}\` by \`${p.created_by}\` at \`${STAMP.test(String(p.created_at)) ? p.created_at : 'unknown'}\` · ${progressLine(p)}`),
    '',
    ...(shipped.length
      ? [`**${shipped.length} of these ALREADY SHIPPED and ${shipped.length === 1 ? 'was' : 'were'} never tagged** — the \`lesson-captured\` tag is the builder's lock, so each one is re-claimed and rebuilt every hour, and a retry that succeeded would ship a duplicate (DR-0610). Tag ${shipped.length === 1 ? 'it' : 'each'} with \`inbox-lesson-tag.yml\`:`,
        '',
        ...shipped.map((s) => `- \`${s.id}\` is already recorded in \`${s.record}\``),
        '']
      : []),
    waiting
      ? 'Rows waiting for the intake: read the words with `inbox-lesson-body.yml`; mark a shipped lesson with `inbox-lesson-tag.yml` (DR-0725).'
      : "Nothing waits for the intake; this ring reports the NAS builder's progress (DR-0725).",
    '',
    ...(ctx.road === 'served'
      ? ["Read over the house's own census (the public road), because the tailnet did not join: it names waiting rows only. Who made a row and how far a build got (building, gated, shipped) are not carried on this road (DR-1859).",
        '']
      : []),
    `<!-- ${MARKER} keys=${keys.join(',')} -->`,
  ];
  return lines.join('\n');
}

/** The read-only status print (Darrell's "how long?"): the service, then every row in flight. */
export function formatStatus(rows, ctx = {}, service = null) {
  const now = ctx.now ?? Date.now();
  const out = [];
  const s = service && typeof service === 'object' ? service : null;
  out.push('== the NAS lesson builder ==');
  if (s) {
    out.push(`state: ${String(s.state || 'unknown')}  (as of ${String(s.at || 'unknown')})`);
    out.push(`push credential: ${String(s.push_credential || 'unknown')}`);
    out.push(`reachable writers: ${(Array.isArray(s.reachable) ? s.reachable : []).join(', ') || '(none)'}`);
    for (const w of Array.isArray(s.writers) ? s.writers : []) {
      out.push(`  writer ${String(w.writer)} (${String(w.kind || '?')}${w.primary ? ', primary' : ''}): ${w.ok ? 'ok' : 'not ready'} -- ${String(w.why || '').slice(0, 160)}`);
    }
  } else {
    out.push('state: unknown (no service status read)');
  }
  const ps = (rows || []).filter((r) => milestone(r.tags)).map((r) => progressOf(r, { ...ctx, now }));
  out.push('', `== lesson rows in flight: ${ps.length} ==`);
  for (const p of ps) {
    out.push(`${p.id}  by ${p.created_by}  made ${p.created_at}`);
    out.push(`  ${p.label}${p.started ? `; started ${p.started}` : ''}${p.elapsed != null ? `; elapsed ${humanSeconds(p.elapsed)}` : ''}${p.attempt ? `; attempt ${p.attempt}` : ''}`);
    if (p.writers.length) out.push(`  writers: ${p.writers.join(', ')}`);
    if (p.gates.length) out.push(`  gates: ${p.gates.map(gateText).join(', ')}`);
    if (p.stages.length) out.push(`  stages: ${p.stages.join('  ')}`);
    if (p.lesson) out.push(`  lesson: ${p.lesson}`);
    if (p.pr) out.push(`  PR: ${p.pr.url} (${p.pr.state})`);
  }
  if (Array.isArray(ctx.recent)) {
    out.push('', `== lesson rows made in the last day, any state: ${ctx.recent.length} ==`);
    for (const r of ctx.recent) {
      const p = progressOf(r, { ...ctx, now });
      // lesson-id:<id> rides here too. It is the ONE tag that answers the only
      // question a reader of this line has -- did the teaching land, and as
      // WHAT -- and the `$` anchor used to drop it, because the id follows a
      // colon. On 2026-10-21 a row printed `shipped ... [build-failed]` and
      // took six lookups to resolve to "it shipped as ll257 at 08:08"; the id
      // on the line is that answer in place (DR-1187).
      const marks = safeTags(r.tags).filter((t) => /^(lesson-id:[A-Za-z0-9._-]+|lesson-[a-z-]+|awaiting-review|canary|voice[a-z-]*|mirrored|build-failed)$/.test(t));
      out.push(`${r.id}  made ${r.created_at}  ${p.label}  [${marks.join(', ')}]${p.last_stage ? `  last stage ${p.last_stage}` : ''}`);
    }
  }
  return out.join('\n');
}

function arg(name) {
  const i = process.argv.indexOf(`--${name}`);
  return i > 0 ? process.argv[i + 1] : undefined;
}
function readOr(path, fallback) {
  if (!path) return fallback;
  try { return fs.readFileSync(path, 'utf8'); } catch { return fallback; }
}

/**
 * The decision records on disk, as {file, text}. Read here rather than passed
 * in, because a check nobody feeds is a check that never fires: the records sit
 * in the same checkout the bell already runs in, so there is nothing to wire.
 * Unreadable is reported as an empty list, which only costs the shipped-row
 * line — it never invents a match.
 */
function readRecords() {
  const dir = join(dirname(fileURLToPath(import.meta.url)), '..', 'docs', 'decisions');
  try {
    return fs.readdirSync(dir)
      .filter((f) => /^DR-\d{4}-.*\.md$/.test(f))
      .map((f) => ({ file: f, text: readOr(join(dir, f), '') }));
  } catch (err) {
    // SAY SO. The first version of this swallowed the error and returned [],
    // and a typo (`path.join` with no `path` imported) therefore read exactly
    // like "no decision records on disk" -- the shipped-row line simply never
    // appeared, and the unit cases passed because they inject records and never
    // call this. A read that failed must not read as a clean result (DR-1250's
    // own Verification records this; the citation is deliberately to THIS
    // branch's record rather than to the sibling that states the principle in
    // general, because a number that lives only on another unmerged branch does
    // not exist from here -- which is exactly what decision-citation-guard
    // caught, and it was right to).
    process.stderr.write(`lesson-inbox-bell: could not read ${dir}: ${err?.message || err}\n`);
    return [];
  }
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const rows = parseWaiting(fs.readFileSync(arg('rows'), 'utf8'));
  const ctx = {
    versions: parseVersions(readOr(arg('versions'), '')),
    prs: parsePrs(readOr(arg('prs'), '[]')),
    records: readRecords(),
    now: Date.now(),
    road: arg('road') === 'served' ? 'served' : 'nas',
  };
  if (process.argv.includes('--status')) {
    let service = null;
    try { service = JSON.parse(readOr(arg('service'), 'null')); } catch { service = null; }
    if (arg('recent')) ctx.recent = parseWaiting(readOr(arg('recent'), ''));
    process.stdout.write(`${formatStatus(rows, ctx, service)}\n`);
  } else {
    let bodies = [];
    try { bodies = JSON.parse(readOr(arg('comments'), '[]')); } catch { bodies = []; }
    const cap = Number.parseInt(process.env.LESSON_BELL_MAX_PER_DAY || '', 10);
    const d = decide(rows, bodies, { maxPerDay: Number.isFinite(cap) && cap > 0 ? cap : MAX_PER_DAY, now: ctx.now, road: ctx.road });
    if (d.post && arg('out')) fs.writeFileSync(arg('out'), formatComment(rows, d.keys, ctx));
    process.stdout.write(`${JSON.stringify(d)}\n`);
  }
}
