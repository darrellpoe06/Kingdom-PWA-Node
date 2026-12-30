import { readFileSync, writeFileSync, readdirSync, statSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { buildQualityManifest } from '../scripts/quality-manifest.mjs';
import { buildInterconnectManifest } from '../scripts/interconnect-manifest.mjs';
import { buildConflictManifest } from '../scripts/orchestration/conflict-analytics.mjs';
import { buildTestCensus } from '../scripts/test-census.mjs';
import { buildLessonsManifest } from '../scripts/lessons-manifest.mjs';
import { chainOf } from './src/lib/decision-chain.js';
import { parseGovernanceQueue } from './src/lib/governance-queue-parse.js';
import { buildPreviewIndex, buildShortIndex } from './src/lib/learn-link-preview.js';
import { LOVE_CORNER_DEPARTMENTS } from './src/lib/lesson-links.js';
import { isBishopGwinLesson, bishopGwinTitle, BISHOP_GWIN_COVER, BISHOP_GWIN_LESSON_IDS } from './src/lib/bishop-gwin-lessons.js';

// (The build-time n8n workflow counter + registry — countWorkflowFiles /
// buildWorkflowRegistry, DR-0061 / DR-0158 — were removed when n8n left the
// app's picture, DR-0617: the app lists no n8n workflows any more.
// lib/workflow-registry.js now says so plainly on every surface that asked.)

// Governance decision queue (Darrell, 2026-06-13: "built inside and outside of
// the app ... for comprehensive review and continuity of work"). The repo file
// docs/governance/decision-queue.md is the single source of truth; this parses
// its OPEN items at build time so the in-app surface shows the SAME real file —
// no second source, no painted data. Best-effort: a missing file degrades to an
// empty queue, never crashes the build.
function readGovernanceQueue() {
  let raw = '';
  try {
    raw = readFileSync(fileURLToPath(new URL('../docs/governance/decision-queue.md', import.meta.url)), 'utf8');
  } catch { return { ok: false, openCount: 0, items: [], reviews: [] }; }
  // The parser lives in src/lib so the tests prove exactly what the app shows;
  // each section now ends at the next "## " heading (2026-09-29: the OPEN
  // section used to run on into BUILD BACKLOG and mislabel OPEN-5's tier).
  return parseGovernanceQueue(raw);
}
const governanceQueue = readGovernanceQueue();

// Decision Record (DR) ledger (DR-0065: the app is the primary artifact +
// sovereignty: the app must be fully usable without GitHub). The decided
// records live in docs/decisions/ — per-DR files (rich frontmatter + ## Decision
// + ## Context) for most IDs, plus a chain table in INDEX.md for DR-0017..0049
// which were recorded as INDEX rows rather than per-DR files. This parses BOTH
// at build time so the in-app Decisions tab renders the SAME real ledger with no
// outbound github.com link. Best-effort: a missing dir/file degrades the entry,
// never crashes the build. Re-runs on every build, so the bundled ledger stays
// current with the repo.
function readDecisionLedger() {
  const dir = fileURLToPath(new URL('../docs/decisions/', import.meta.url));
  let names = [];
  try { names = readdirSync(dir); } catch { return { ok: false, count: 0, items: [] }; }

  const read = (f) => {
    let raw = readFileSync(dir + f, 'utf8');
    if (raw.charCodeAt(0) === 0xFEFF) raw = raw.slice(1);
    return raw.replace(/\r\n/g, '\n');
  };
  // Lightweight YAML-frontmatter scalar reader (no dep): first --- ... --- block.
  // FALLBACK (2026-07-07, the "no static data" cleaning pass): 28 of the DR
  // files use the list-style header instead ("# DR-XXXX — Title" + "- **Date:**
  // 2026-07-07" bullets) — including the newest records. Without this fallback
  // they parsed as empty (no title, no date) and silently dropped out of every
  // date-derived surface (the Build tab's ship story, Ari's notes, the
  // Perpetual Report). Parse both shapes so the in-app ledger carries the
  // whole real record.
  const frontmatter = (raw) => {
    const out = {};
    const m = /^---\n([\s\S]*?)\n---/.exec(raw);
    if (m) {
      for (const line of m[1].split('\n')) {
        const mm = /^([A-Za-z_-]+):\s*(.*)$/.exec(line);
        if (mm) out[mm[1]] = mm[2].trim();
      }
      return out;
    }
    // List-style: title from the H1 ("# DR-0121 — <title>"), scalars from the
    // "- **Field:** value" bullets near the top.
    const h1 = /^#\s+(DR-\d{4})\s*[—-]\s*(.+)$/m.exec(raw);
    if (h1) { out.id = h1[1]; out.title = h1[2].trim(); }
    for (const mm of raw.matchAll(/^-\s+\*\*([A-Za-z-]+):\*\*\s*(.+)$/gm)) {
      const key = mm[1].toLowerCase();
      if (key === 'status') out.status = mm[2].trim();
      else if (key === 'date') out.date = mm[2].trim().slice(0, 10);
      else if (key === 'tier') out.tier = mm[2].trim().split(/\s/)[0];
      else if (key === 'superseded-by') out['superseded-by'] = mm[2].trim();
    }
    return out;
  };
  // Extract a "## <name>" section body (up to the next "## ").
  const section = (raw, name) => {
    const parts = raw.split(/^##\s+/m);
    for (const p of parts) {
      if (p.toLowerCase().startsWith(name.toLowerCase())) {
        return p.slice(p.indexOf('\n') + 1).trim();
      }
    }
    return '';
  };
  // Markdown -> readable plain text (keep bullets/newlines; drop bold/code/links).
  const plain = (s) => s
    .replace(/\[([^\]]+)\]\([^)]+\)/g, '$1')
    .replace(/\*\*/g, '')
    .replace(/`/g, '')
    .replace(/\n{3,}/g, '\n\n')
    .trim()
    .slice(0, 2600);
  const stripNull = (v) => (v && v !== 'null' && v !== '[]' ? v : '');

  const byNum = new Map();
  const newestNum = names.reduce((mx, f) => { const m = /^DR-(\d{4})-/.exec(f); return m ? Math.max(mx, parseInt(m[1], 10)) : mx; }, 0);

  // 1) Per-DR files: DR-XXXX-*.md (skips INDEX.md / README.md / PRINCIPLES.md).
  for (const f of names) {
    const fm = /^DR-(\d{4})-.+\.md$/.exec(f);
    if (!fm) continue;
    let raw;
    try { raw = read(f); } catch { continue; }
    const meta = frontmatter(raw);
    const num = parseInt(fm[1], 10);
    byNum.set(num, {
      id: meta.id || `DR-${fm[1]}`,
      num,
      title: meta.title || '',
      date: meta.date || '',
      status: (meta.status || '').toLowerCase(),
      tier: stripNull(meta.tier),
      supersededBy: stripNull(meta['superseded-by']),
      decision: plain(section(raw, 'Decision')),
      // Older records carry "## Context"; the list-style ones carry the
      // directive quote under "## Directive" — either is the why.
      rationale: plain(section(raw, 'Context') || section(raw, 'Directive')),
      owner: '',
      source: stripNull(meta.source),
      // Concern → Evidence → Impact → Decision → Outcome, read from the
      // record's own sections (lib/decision-chain.js; DR-0588). The newest
      // forty carry each slot's text (bounded); every
      // record carries which slots it has and which it lacks, so the
      // surface can say "not recorded" instead of painting one.
      chain: chainOf(raw, { max: 500, withText: num > newestNum - 40 }),
    });
  }

  // 2) INDEX.md chain table (DR-0017..0049): rows with no per-DR file. Shape:
  //    | **DR-0017** | 2026-06-09 | <decision one line> | <owner> | Accepted | source.md |
  let index = '';
  try { index = read('INDEX.md'); } catch { /* chain rows just won't be added */ }
  for (const line of index.split('\n')) {
    const m = /^\|\s*\*\*DR-(\d{4})\*\*\s*\|\s*([^|]*?)\s*\|\s*(.*?)\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|\s*([^|]*?)\s*\|?\s*$/.exec(line);
    if (!m) continue;
    const num = parseInt(m[1], 10);
    if (byNum.has(num)) continue; // a per-DR file already provided richer content
    byNum.set(num, {
      id: `DR-${m[1]}`,
      num,
      title: plain(m[3]),
      date: m[2].trim(),
      status: m[5].trim().toLowerCase(),
      tier: '',
      supersededBy: '',
      decision: '',
      rationale: '',
      owner: plain(m[4]),
      source: m[6].replace(/`/g, '').trim(),
    });
  }

  const items = Array.from(byNum.values()).sort((a, b) => b.num - a.num);
  return { ok: items.length > 0, count: items.length, items };
}
const decisionLedger = readDecisionLedger();

// Binding-principle registry (docs/decisions/PRINCIPLES.md) — the cite-once Ways
// vocabulary (TLC-FIREWALL, THREE-BRAKES, VERIFICATION-DOCTRINE, …). Baked so the
// app can SHOW the binding Ways live (the family/Governor sees the principles that
// govern the build), not only have them cited in commit trailers. Same evidence
// discipline as the DR ledger: every row is a real registry line, nothing painted
// (DR-0076). Best-effort: a missing/garbled file degrades to an honest empty
// registry, never crashes the build.
function readPrinciples() {
  let raw = '';
  try { raw = readFileSync(fileURLToPath(new URL('../docs/decisions/PRINCIPLES.md', import.meta.url)), 'utf8'); }
  catch { return { ok: false, count: 0, items: [] }; }
  const items = [];
  for (const line of raw.split('\n')) {
    // | **ID** | one-line | source |  — the header (| ID | …) and | --- | rows
    // never match because the first cell must be **BOLD-ID**.
    const m = /^\|\s*\*\*([A-Z0-9][A-Z0-9-]*)\*\*\s*\|\s*(.+?)\s*\|\s*(.+?)\s*\|\s*$/.exec(line);
    if (!m) continue;
    items.push({ id: m[1].trim(), summary: m[2].trim(), source: m[3].replace(/`/g, '').trim() });
  }
  return { ok: items.length > 0, count: items.length, items };
}
const drPrinciples = readPrinciples();

// UI/UX & accessibility review registry (Darrell, 2026-06-16: "our app UI/UX
// reviews -- are they in there?"). docs/reviews/REVIEWS.md is the single source
// of truth; this parses its records at build time so the in-app Quality / Proof
// panel shows the SAME real file -- no second source, no fabricated review. Each
// record is a "### " block with **Field:** lines. Best-effort: a missing file
// degrades to an empty (but honest) registry, never crashes the build.
function readUiuxReviews() {
  let raw = '';
  try {
    raw = readFileSync(fileURLToPath(new URL('../docs/reviews/REVIEWS.md', import.meta.url)), 'utf8');
  } catch { return { ok: false, count: 0, items: [] }; }
  const recordsSection = (raw.split(/^##\s+Records\b.*$/m)[1] || raw);
  const blocks = recordsSection.split(/^###\s+/m).slice(1);
  const field = (block, label) => {
    const m = block.match(new RegExp(`\\*\\*${label}:\\*\\*\\s*([^\\n]+)`, 'i'));
    return m ? m[1].trim() : '';
  };
  const items = blocks.map((b) => {
    const head = (b.split('\n')[0] || '').trim();
    const [idPart, ...titleParts] = head.split('·');
    return {
      id: (idPart || '').trim(),
      title: titleParts.join('·').trim(),
      date: field(b, 'Date'),
      surface: field(b, 'Surface'),
      type: field(b, 'Type').toLowerCase(),
      status: field(b, 'Status').toLowerCase(),
      findings: field(b, 'Findings'),
      source: field(b, 'Source'),
    };
  }).filter((it) => /^REV-\d+/.test(it.id));
  return { ok: items.length > 0, count: items.length, items };
}
const uiuxReviews = readUiuxReviews();

// Quality / Proof manifest (Darrell, 2026-06-16: "proof should show up inside
// the app"). Reads the REAL verification artifacts (CI gates, guard scripts,
// closed-loop test files) and the live WCAG contrast measurement, with every
// row file-verified. Best-effort: any failure degrades to an honest empty
// manifest rather than crashing the build.
let qualityProof;
try { qualityProof = buildQualityManifest(); }
catch (e) { qualityProof = { ok: false, error: (e && e.message) || 'manifest unavailable', gates: [], loops: [], contrast: { ok: false, pass: false, themes: [], violations: [] }, ci: { exists: false, steps: [] }, summary: {} }; }

// Conflict-evaluation loop (Darrell, 2026-06-17: "fewer conflicts as we move
// forward"). Reads the REAL conflict-events spine and emits the hot-files +
// conflict-rate trend + ranked decomposition. Best-effort: degrades to an honest
// empty manifest rather than crashing the build.
let conflictLoop;
try { conflictLoop = buildConflictManifest(); }
catch (e) { conflictLoop = { ok: false, error: (e && e.message) || 'manifest unavailable', eventCount: 0, hotFiles: [], contendedAreas: [], rate: { buckets: [], trend: 'baseline' }, decomposition: [], problems: [] }; }

// Test census + LESSONS-LEARNED principles (DR-0091, the Quality & Throughput
// board). The census MEASURES the verification suite's size from the real test
// tree (any hand-typed count would be painted the moment it landed, DR-0076);
// the lessons manifest parses the REAL foundation doc so the extracted
// principles surface in-app beside the numbers they explain (same build-time
// single-source pattern as the DR ledger). Best-effort: either degrades to an
// honest empty, never a crashed build.
let testCensus;
try { testCensus = buildTestCensus(); }
catch (e) { testCensus = { ok: false, files: 0, callSites: 0, eachSuites: 0, source: '', error: (e && e.message) || 'census unavailable' }; }
let lessonsPrinciples;
try { lessonsPrinciples = buildLessonsManifest(); }
catch (e) { lessonsPrinciples = { ok: false, principles: [], incidents: [], source: '', error: (e && e.message) || 'manifest unavailable' }; }

// Interconnection loops (Darrell, 2026-06-29: "make sure all the loops of
// interconnected modules are actually moving LIVE data"). File-verified at build:
// which module-to-module loops are wired live, which are honestly still building.
// Degrades to an honest empty manifest rather than crashing the build.
let interconnectLoops;
try { interconnectLoops = buildInterconnectManifest(); }
catch (e) { interconnectLoops = { ok: false, error: (e && e.message) || 'manifest unavailable', loops: [], summary: {} }; }

// base set so built assets resolve under the Synology Web Station alias portal
// at /poetech-app/ on the shared QuickConnect URL.
//
// Build markers (2026-05-28): inject build time + commit SHA at build so the
// app can show "you are on build X" in the UI. Stops the recurring "is the
// phone actually on the new build?" confusion when iOS Safari aggressively
// caches HTML. The SHA comes from the CI host's commit env var — Vercel's
// VERCEL_GIT_COMMIT_SHA, Cloudflare Pages' CF_PAGES_COMMIT_SHA, or GitHub
// Actions' GITHUB_SHA (the off-Vercel pipeline; see
// docs/99-session-notes/2026-06-16-research-review-off-vercel-hosting.md and
// .github/workflows/deploy-cloudflare-pages.yml). Locally falls back to 'dev'.
// THE NATIVE SHELL BUILDS THE SAME APP AT BASE '/' (DR-0570). The web build is
// published at the site root with /poetech-app/ rewritten onto it (_redirects),
// so both are ONE layout seen from two doors; the local app has no rewrite
// layer, so it is built at the root it is served from. Env unset → the web
// build, exactly as before. The base is used in two places below and nowhere
// else, so the two builds cannot drift apart.
const NATIVE_SHELL = process.env.PT_NATIVE_SHELL === '1';
const BASE = NATIVE_SHELL ? '/' : '/poetech-app/';

const buildTime = new Date().toISOString();
const buildSha = (
  process.env.VERCEL_GIT_COMMIT_SHA ||
  process.env.CF_PAGES_COMMIT_SHA ||
  process.env.GITHUB_SHA ||
  'dev'
).slice(0, 7);

// SW versioning (LESSONS-LEARNED.md 2026-06-03, forward fix #4): public/sw.js
// is copied to dist verbatim, so `define` can't reach it. This plugin rewrites
// the __SW_VERSION__ placeholder in dist/sw.js after the bundle is written,
// so every deploy produces a byte-different service worker whose cache name
// carries the deploy's SHA (timestamp fallback keeps local builds unique).
const swVersion = buildSha !== 'dev' ? buildSha : 'dev-' + buildTime.replace(/[:.]/g, '-');
const swVersionStamp = () => ({
  name: 'sw-version-stamp',
  apply: 'build',
  closeBundle() {
    const swPath = fileURLToPath(new URL('./dist/sw.js', import.meta.url));
    const src = readFileSync(swPath, 'utf8');
    if (!src.includes("'__SW_VERSION__'")) {
      throw new Error('sw-version-stamp: __SW_VERSION__ placeholder missing from dist/sw.js');
    }
    writeFileSync(swPath, src.replace("'__SW_VERSION__'", JSON.stringify(swVersion)));
    // THE LIVE BUILD NAMES ITSELF (2026-10-07, DR-0781). Darrell's tablet read
    // "build 847EC24 · LATEST" six deploys behind: "Latest" meant only "no new
    // worker is waiting", a claim about the device, never a measurement of the
    // server. dist/build.json carries the deployed sha and time; the app fetches
    // it with cache: 'no-store' (and _headers forbids caching it) and compares
    // it with its own __BUILD_SHA__. Different = behind, said and acted on.
    const buildJsonPath = fileURLToPath(new URL('./dist/build.json', import.meta.url));
    writeFileSync(buildJsonPath, JSON.stringify({ sha: buildSha, time: buildTime, sw: swVersion }));
    // THE APP'S OWN FILES, FOR THE PHONE TO KEEP (DR-2452). Read by lib/keep-app.js. The reading voice and the PDF
    // reader keep themselves. The lesson books are large and open with the Learn tab, so they are on this list (DR-2459).
    const assets = fileURLToPath(new URL('./dist/assets/', import.meta.url));
    const files = readdirSync(assets).filter((f) => /\.(js|css)$/.test(f) && (LESSON_BOOK.test(f) || statSync(assets + f).size < 1500000)).map((f) => `/poetech-app/assets/${f}`);
    writeFileSync(fileURLToPath(new URL('./dist/app-files.json', import.meta.url)), JSON.stringify({ sw: swVersion, files }));
  },
});

// Modulepreload the monolith chunk (PERFORMANCE-REVIEW §5 #4). The entry chunk
// dynamically imports poe-financial-mvp-v28, so without a hint the browser only
// discovers that ~300KB-gz chunk AFTER it downloads + parses + executes the entry
// chunk — a serial waterfall. index.html carries a guarded inline script that
// injects `<link rel="modulepreload">` for the FULL-APP boot only (never the
// lightweight ?register/?join/... standalone boots, which don't import it). This
// plugin fills in the real content-hashed href at build time. Best-effort: if the
// chunk can't be located the placeholder stays and the inline script no-ops.
const modulepreloadMonolith = () => ({
  name: 'modulepreload-monolith',
  apply: 'build',
  transformIndexHtml: {
    order: 'post',
    handler(html, ctx) {
      const bundle = ctx && ctx.bundle;
      if (!bundle) return html;
      const fileName = Object.keys(bundle).find((f) => /poe-financial-mvp-v28-.*\.js$/.test(f));
      if (!fileName) return html;
      return html.replace('__MONOLITH_PRELOAD_HREF__', BASE + fileName);
    },
  },
});

// The sovereign property-photo image server (infra/nas-property-photos) runs on
// its own NAS port. In dev we reach it directly (prod goes via the /nas-photos
// Vercel rewrite -> Tailscale-fronted NAS). Prefix stripped so the server sees
// /property-photos, exactly as the production proxy-mount delivers it.
const NAS_PHOTOS_DEV_TARGET = process.env.NAS_PHOTOS_DEV_TARGET || 'http://192.168.1.26:8099';

// DR-1354: the repository's documents ride the build as STATIC FILES, not
// modules. An import.meta.glob over the 1,800 Markdown files under docs/ ran
// the default-heap build out of memory (measured 2026-11-06: FATAL ERROR
// Reached heap limit), because every file became a module the bundler had to
// parse. Static files cost the bundler nothing: each is emitted at docs/<path>
// and fetched by the Documents surface when opened; in dev the same paths are
// served from the repository. The catalog (paths only) is held once, the
// DR-1214 way, so the shell does not carry it.
function listRepoDocs() {
  const root = fileURLToPath(new URL('../docs/', import.meta.url));
  const out = [];
  const walk = (dir, rel) => {
    let entries = [];
    try { entries = readdirSync(dir, { withFileTypes: true }); } catch { return; }
    for (const e of entries) {
      if (e.isDirectory()) walk(dir + e.name + '/', rel + e.name + '/');
      else if (e.name.endsWith('.md')) out.push('docs/' + rel + e.name);
    }
  };
  walk(root, '');
  return out.sort();
}
const repoDocs = listRepoDocs();
function repoDocuments() {
  const root = fileURLToPath(new URL('../', import.meta.url));
  return {
    name: 'poetech-repo-documents',
    generateBundle() {
      for (const rel of repoDocs) {
        let source = '';
        try { source = readFileSync(root + rel, 'utf8'); } catch { continue; }
        this.emitFile({ type: 'asset', fileName: rel, source });
      }
    },
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const url = String(req.url || '').split('?')[0];
        if (!url.startsWith('/docs/') || !url.endsWith('.md') || url.includes('..')) return next();
        try {
          const body = readFileSync(root + decodeURIComponent(url.slice(1)), 'utf8');
          res.setHeader('Content-Type', 'text/markdown; charset=utf-8');
          res.end(body);
        } catch { next(); }
      });
    },
  };
}

// A shared lesson link previews as the lesson (DR-1673): the build emits the compact
// lessonId -> [title, cover] index the /l/ Function reads (lib/learn-link-preview.js).
function learnPreviewIndex() {
  return {
    name: 'poetech-learn-preview-index',
    generateBundle() {
      const records = JSON.parse(readFileSync(fileURLToPath(new URL('./src/lib/learn-presentation/presentation-records.json', import.meta.url)), 'utf8')).records;
      const discover = JSON.parse(readFileSync(fileURLToPath(new URL('./src/lib/learn-discover-index.json', import.meta.url)), 'utf8'));
      // Every lesson in the catalog previews as itself (DR-2033); Bishop Gwin's under his name and cover (DR-2032).
      const his = { is: isBishopGwinLesson, own: (id) => BISHOP_GWIN_LESSON_IDS.includes(id), title: bishopGwinTitle, cover: BISHOP_GWIN_COVER.src };
      this.emitFile({ type: 'asset', fileName: 'learn-preview.json', source: JSON.stringify(buildPreviewIndex(records, discover.lessons, his)) });
      // Short lesson links (DR-1748): code -> [lessonId, courseKey, door], for every lesson in the catalog.
      this.emitFile({ type: 'asset', fileName: 'learn-short.json', source: JSON.stringify(buildShortIndex(discover, LOVE_CORNER_DEPARTMENTS)) });
    },
  };
}

const LESSON_FILES = new Set(['learn-courses', 'living-lessons', 'living-lessons-files', 'who-he-is', 'lesson-parts']);
/** '2026-W52': the week a build was made in, counted from the first of the year. */
const weekOf = (iso) => {
  const d = new Date(iso);
  return `${d.getUTCFullYear()}-W${Math.ceil((d.getTime() - Date.UTC(d.getUTCFullYear(), 0, 1) + 1) / 6048e5)}`;
};
/** The small helpers the lesson books lean on, kept in a file of their own so a book's name depends on lessons alone. */
const IS_BOOK = /[\\/]src[\\/]lib[\\/](?!use-device-class|godhead-study)([a-z0-9-]+-(course|class|study)\.js$|living-lessons[\\/]|living-lessons-per-file\.js$|eternal-algorithms-(teaching|stories)|sovereign-ai-per-file|sovereign-ai-lessons[\\/]|living-lessons-rebuilt[\\/]|datasystems-course-part2|who-he-is)/;
let partsSeen = null;
function lessonParts(getModuleInfo, getModuleIds) {
  if (partsSeen) return partsSeen;
  const seen = new Set();
  const queue = [...getModuleIds()].filter((id) => IS_BOOK.test(id));
  const books = new Set(queue);
  while (queue.length) {
    for (const id of getModuleInfo(queue.pop())?.importedIds || []) {
      if (books.has(id) || seen.has(id) || id.includes('node_modules')) continue;
      seen.add(id);
      queue.push(id);
    }
  }
  partsSeen = seen;
  return seen;
}
const LESSON_BOOK = /^(learn-courses|lesson-parts|who-he-is|living-lessons|living-lessons-files|build-manifests|presentation-records|LearnDiscoverEntry|ChurchLearn)-/;

export default defineConfig({
  base: BASE,
  plugins: [react(), swVersionStamp(), modulepreloadMonolith(), repoDocuments(), learnPreviewIndex()],
  // The on-device voice's worker (lib/device-voice.worker.js, DR-0656) imports
  // onnxruntime-web's ESM build, which reads import.meta.url; the default
  // 'iife' worker format cannot carry that, so workers are built as modules.
  worker: { format: 'es' },
  build: {
    rollupOptions: {
      // MPA inputs (DR-0258 install-scope split): the church's app page at
      // /lovecorner/app/ serves the SAME app from a second HTML whose STATIC
      // markup links manifest-lovecorner — install identity is a page-load
      // property, so each installable face gets its own served HTML instead of
      // a flaky runtime <link> swap. Scopes are disjoint (/poetech-app/ vs
      // /lovecorner/), which is what lets Chrome install both on one device.
      input: {
        main: fileURLToPath(new URL('./index.html', import.meta.url)),
        lovecorner: fileURLToPath(new URL('./lovecorner/app/index.html', import.meta.url)),
        moore: fileURLToPath(new URL('./moore/app/index.html', import.meta.url)),
        tlc: fileURLToPath(new URL('./tlc/app/index.html', import.meta.url)),
        properties: fileURLToPath(new URL('./properties/app/index.html', import.meta.url)),
        academy: fileURLToPath(new URL('./academy/index.html', import.meta.url)),
      },
      output: {
        // Per-BUILD banner on every JS chunk (DR-0139 incident, 2026-07-10).
        // Cloudflare Pages' wrangler upload DEDUPES by content hash: a chunk
        // whose bytes never change (react-vendor, by design below) is never
        // re-uploaded — so when its stored blob went bad, four consecutive
        // fresh deploys all served a module answered as text/html and the app
        // failed to BOOT everywhere (probe-green, boot-red; issue #715). The
        // stamp makes every chunk byte-unique per build → new hashed filename
        // → a fresh upload every deploy; a poisoned stored blob can never be
        // reused. Costs cross-deploy cache reuse on the vendor chunk (~50KB gz
        // per deploy per device) — uptime outranks that (DR-0107). Executable
        // code, not a comment: the minifier strips comments (verified — a
        // banner left the hash unchanged), but keeps a side-effecting stamp.
        // THE LESSON BOOKS KEEP THEIR NAME BETWEEN RELEASES (DR-2459). Stamped per build, 20 MB went to every phone again
        // with every release, on cellular too. Their stamp is the week, so a stored file that went bad is still replaced
        // within a week, and the app itself, which must boot, keeps the stamp per build.
        intro: (chunk) => {
          const stamp = LESSON_FILES.has(chunk.name) ? `lessons.${weekOf(buildTime)}` : `${buildSha || 'dev'}.${buildTime}`;
          return LESSON_FILES.has(chunk.name) ? `globalThis.__PT_LESSONS__ = ${JSON.stringify(stamp)};` : `globalThis.__PT_BUILD__ = ${JSON.stringify(stamp)};`;
        },
        // Only what is named below goes in a named file. Without this the bundler put small shared helpers inside the
        // lesson books, so the first screen had to load a book to reach a helper.
        onlyExplicitManualChunks: true,
        // Vendor chunk split (PERFORMANCE-REVIEW §5 #2). Pin React + ReactDOM
        // (and their runtime deps) into a stable `react-vendor` chunk so the
        // ~50KB gz of framework code stays cache-warm across deploys instead of
        // cache-busting inside the entry chunk on every release.
        manualChunks(id, { getModuleInfo, getModuleIds } = {}) {
          if (id.includes('node_modules')) {
            if (/[\\/]node_modules[\\/](react|react-dom|scheduler|use-sync-external-store)[\\/]/.test(id)) {
              return 'react-vendor';
            }
            return undefined;
          }
          // DR-0595 (2026-09-23, post-incident): Cloudflare Pages refuses any
          // single file over 25 MiB, and the entry chunk crossed it on the
          // #1756 merge (26.1 MiB measured by wrangler) — the deploy failed and
          // the site served a stale build. The course libraries are the bulk:
          // living-lessons-class.js alone is ~11 MB of source and every other
          // course adds 130–860 KB. Each lands in its OWN file, so no file
          // approaches the cap and the entry chunk stops growing with every
          // lesson. They load when Learn opens, not at the start (DR-2459). The
          // asset-size guard in ci.yml fails the build before a merge if any
          // file is within 1 MiB of the cap.
          // DR-0675: the Who He Is data (every passage of the whole Word that
          // tells Who He Is, ~0.8 MB) rides in its own file, like the courses.
          if (/[\\/]src[\\/]lib[\\/]who-he-is(-data\.json|-rules\.js|\.js)$/.test(id)) return 'who-he-is';
          if (/[\\/]src[\\/]lib[\\/](eternal-algorithms-(teaching|stories)|sovereign-ai-per-file)/.test(id)) return 'learn-courses';
          // Lessons kept one to a file, and the second halves of long courses, ride with the per-file lessons, where there is room.
          if (/[\\/]src[\\/]lib[\\/](sovereign-ai-lessons|living-lessons-rebuilt)[\\/]|[\\/]datasystems-course-part2\.js$/.test(id)) return 'living-lessons-files';
          if (/[\\/]godhead-study\.js$/.test(id)) return 'lesson-parts'; // a start screen reads it
          if (/[\\/]use-device-class\.js$/.test(id)) return undefined; // a screen helper, not a class
          if (/commonjsHelpers/.test(id)) return 'react-vendor';
          if (/preload-helper/.test(id)) return 'lesson-parts'; // the loader the books use; it changes only with the tools
          // DR-1214: the build-time manifests ride in their own file, once.
          if (/[\\/]src[\\/]lib[\\/]build-manifests\.js$/.test(id)) return 'build-manifests';
          if (/[\\/]src[\\/]lib[\\/]living-lessons-class\.js$/.test(id)) return 'living-lessons';
          // DR-1462: a new Living Lesson is its own file. DR-1837 (2026-12-14):
          // with L382 the shared chunk measured 24.02 MiB, over the 24 MiB guard,
          // so the per-file lessons ride their own chunk and the loader stays here.
          if (/[\\/]src[\\/]lib[\\/]living-lessons-per-file\.js$/.test(id)) return 'living-lessons';
          if (/[\\/]src[\\/]lib[\\/]living-lessons[\\/]ll[^\\/]*\.js$/.test(id)) return 'living-lessons-files';
          if (/[\\/]src[\\/]lib[\\/][a-z0-9-]+-(course|class|study)\.js$/.test(id)) return 'learn-courses';
          return lessonParts(getModuleInfo, getModuleIds).has(id) ? 'lesson-parts' : undefined;
        },
      },
    },
  },
  define: {
    __BUILD_TIME__: JSON.stringify(buildTime),
    __BUILD_SHA__: JSON.stringify(buildSha),
    // DR-1214: each manifest's JSON is pasted ONCE, into src/lib/build-manifests.js
    // (its own chunk); every name the app reads is a reference to that global.
    // `define` pastes its value at every use, and the 2.41 MB ledger was pasted
    // six times into the shell chunk (14.5 MB of its 24 MB) when it was inlined here.
    __GOVERNANCE_QUEUE__: 'globalThis.__PT_GOVERNANCE_QUEUE',
    __DR_LEDGER__: 'globalThis.__PT_DR_LEDGER',
    __DR_PRINCIPLES__: 'globalThis.__PT_DR_PRINCIPLES',
    __QUALITY_PROOF__: 'globalThis.__PT_QUALITY_PROOF',
    __INTERCONNECT_LOOPS__: 'globalThis.__PT_INTERCONNECT_LOOPS',
    __CONFLICT_LOOP__: 'globalThis.__PT_CONFLICT_LOOP',
    __UIUX_REVIEWS__: 'globalThis.__PT_UIUX_REVIEWS',
    __TEST_CENSUS__: 'globalThis.__PT_TEST_CENSUS',
    __LESSONS_PRINCIPLES__: 'globalThis.__PT_LESSONS_PRINCIPLES',
    __REPO_DOCS__: 'globalThis.__PT_REPO_DOCS',
    __GOVERNANCE_QUEUE_DATA__: JSON.stringify(governanceQueue),
    __DR_LEDGER_DATA__: JSON.stringify(decisionLedger),
    __DR_PRINCIPLES_DATA__: JSON.stringify(drPrinciples),
    __QUALITY_PROOF_DATA__: JSON.stringify(qualityProof),
    __INTERCONNECT_LOOPS_DATA__: JSON.stringify(interconnectLoops),
    __CONFLICT_LOOP_DATA__: JSON.stringify(conflictLoop),
    __UIUX_REVIEWS_DATA__: JSON.stringify(uiuxReviews),
    __TEST_CENSUS_DATA__: JSON.stringify(testCensus),
    __LESSONS_PRINCIPLES_DATA__: JSON.stringify(lessonsPrinciples),
    __REPO_DOCS_DATA__: JSON.stringify(repoDocs),
  },
  server: {
    proxy: {
      '/nas-photos': { target: NAS_PHOTOS_DEV_TARGET, changeOrigin: true, rewrite: (p) => p.replace(/^\/nas-photos/, '') },
    },
  },
});
