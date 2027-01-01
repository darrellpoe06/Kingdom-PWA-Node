// =============================================================================
// consistency-guard — deterministic shared-primitive drift gate (DR-0076 / DR-0079)
// =============================================================================
// Darrell, 2026-06-25: "we need consistency." Every same-day bug shared ONE root
// — no ENFORCED shared standard, so each surface drifted: device-font emoji that
// rendered as a tofu box on a phone (UiIcon exists to fix this), fixed-px text
// that ignored the global large-print control, per-tab width drift. The fix is
// not a slogan; it is a CHECK that fails the build. This is the consistency half
// of CONSISTENCY-STANDARD.md (color is already owned by contrast-guard.mjs; this
// guard never re-checks color — clean separation, no double-counting).
//
// It enforces two of the standard's shared primitives as machine checks, plus a
// tracked third:
//   1. ICONS — bundled inline SVG only (components/UiIcon.jsx). A device-font
//      EMOJI used as a UI glyph is the tofu mechanism: it renders only if the
//      VIEWER'S OS ships that glyph. HARD FAIL on any NEW emoji.
//   2. TEXT-SIZE — one global rem-based control (lib/text-size.js). A fixed-px
//      font size (text-[10px]) is absolute and does NOT scale with the large-
//      print primitive, so it stays tiny at A+++. HARD FAIL on any NEW text-[Npx].
//   3. LAYOUT — one full-width container; a per-surface max-w cap is drift. This
//      lane is owned by the full-width-layout conversion, so this is WARN-only
//      (tracked, never fails the build) until that primitive lands.
//
// THE RATCHET (why this can ship today against a huge legacy surface). A full
// sweep is impossible in one PR — main carries ~370 emoji + ~1200 fixed-px uses
// mid-conversion across many sibling sessions. So the gate FREEZES a per-file
// baseline (consistency-baseline.json): existing offenders are grandfathered and
// the count may only go DOWN; any file whose count EXCEEDS its baseline — and any
// NEW file (baseline 0) that introduces ANY — HARD FAILS. New drift fails fast;
// the standard is enforced going forward without boiling the ocean. As sibling
// lanes convert surfaces the live count falls below baseline (still green); the
// baseline is re-frozen lower over time so it can never silently regrow.
//
// $0, no browser, no LLM. Importable for vitest (proven-to-catch); also a CLI:
//   node scripts/consistency-guard.mjs                 # report + gate
//   node scripts/consistency-guard.mjs --generate      # re-freeze the baseline
// =============================================================================
import { readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { stripCommentLines } from './large-print-guard.mjs';

const ROOT = join(dirname(fileURLToPath(import.meta.url)), '..');
const SRC = join(ROOT, 'app/src');
const COMPONENTS_DIR = join(SRC, 'components');
const MONOLITH_REL = 'poe-financial-mvp-v28.jsx';
const BASELINE_PATH = join(ROOT, 'scripts/consistency-baseline.json');

// UiIcon.jsx is the canonical SVG primitive; its header comment legitimately
// NAMES the emoji it replaced (📓 → book, 🕊 → dove, ...). Scanning it would
// count documentation as drift, so it is exempt from the emoji check.
const EMOJI_EXEMPT = new Set(['UiIcon.jsx']);

// Pictographic emoji blocks ONLY — the device-font glyphs that fall back to tofu.
// Deliberately EXCLUDES arrows (U+2190–21FF), geometric shapes (U+25A0–25FF), and
// Dingbats (U+2700–27BF): "→", "○/◐", and "✓/✦" are typographic and render
// reliably cross-device, so banning them would punish legitimate copy and status
// glyphs. We target the blocks the tofu actually came from: Misc Symbols
// (⚠/⛪/☀, U+2600–26FF), Misc Symbols & Arrows stars (U+2B00–2BFF), the VS16
// emoji-presentation selector, and the astral pictograph planes (U+1F000–1FAFF)
// where every nav icon that boxed out on Darrell's phone (📓 🕊 🎛 🔒 📺) lives.
const EMOJI_RE = /[\u{2600}-\u{26FF}\u{2B00}-\u{2BFF}\u{FE0F}\u{1F000}-\u{1FAFF}]/gu;
// Tailwind fixed-PX font size: text-[10px], text-[13px], ... (NOT text-[0.8rem]).
const FIXED_PX_RE = /text-\[\d+(?:\.\d+)?px\]/g;
// Per-surface width cap: max-w-md, max-w-[640px], max-w-screen-lg, ...
const WIDTH_CAP_RE = /\bmax-w-(?:\[[^\]]+\]|[a-z0-9-]+)/g;
// Any quoted span — the shape a className always takes.
const CLASS_SPAN_RE = /"[^"]*"|'[^']*'|`[^`]*`/g;

function countMatches(src, re) {
  const m = src.match(re);
  return m ? m.length : 0;
}

// A width cap on a FIXED-POSITION OVERLAY is not the drift this rule exists to
// stop, and counting it was a blind spot rather than a standard.
//
// DR-0246's target is named exactly in the violation's own fix text: "tab
// content stretches the full width... prose measure and modals live INSIDE the
// full-width container, NEVER AS THE TAB WRAPPER." A `fixed` element is by
// definition not a tab wrapper — it is lifted out of the tab's flow entirely
// and painted over the app. It is the modal/toast class the rule already
// allows, and it MUST carry a cap: a banner stretched edge-to-edge on a 27"
// monitor is the defect, not the standard.
//
// The house already writes them this way — PwaPrompts' UpdatePrompt
// (`fixed bottom-4 left-1/2 -translate-x-1/2 z-50 max-w-sm`) and InstallPrompt
// (`fixed bottom-4 left-4 right-20 ... max-w-xs`) are both grandfathered in the
// baseline for exactly this, which is the tell that the count, not the code,
// was wrong. Found 2026-09-17 when the app-wide alert layer (AppAlerts.jsx, a
// `fixed` toast) was refused by a rule that was never about it.
//
// Narrow on purpose: the exemption is per CLASS SPAN and requires `fixed` in
// that same span, so a tab wrapper one line away is still counted. Comment
// lines are stripped first, for the same reason fixedPx strips them — a header
// that names `max-w-md` while explaining the rule is documentation, not drift.
//
// The same class, handed to the shared dialog shell by name: `<Modal
// maxWidthClass="max-w-4xl">`. Modal.jsx paints that value on the panel inside
// its own `fixed inset-0` overlay, so the cap IS an overlay cap; it only reads
// as a bare span because it travels as a prop. Found 2026-09-25 (DR-0658) when
// the sign-in dialog gained a TV width so it fits a 960x540 Fire TV: the rule
// allows modals and this is one. Only the prop value is exempt; a max-w
// anywhere else in the same file still counts.
export const MODAL_WIDTH_PROP_RE = /\bmaxWidthClass=(?:"[^"]*"|'[^']*'|\{\s*(?:"[^"]*"|'[^']*')\s*\})/g;
export function countWidthCaps(src) {
  const code = stripCommentLines(src).replace(MODAL_WIDTH_PROP_RE, ' ');
  let total = 0;
  for (const span of code.match(CLASS_SPAN_RE) || []) {
    const caps = countMatches(span, WIDTH_CAP_RE);
    if (!caps) continue;
    if (/\bfixed\b/.test(span)) continue;
    total += caps;
  }
  // A cap written outside any quoted span still counts — the exemption is for
  // overlays, not for anything that dodges the string form.
  return total + countMatches(code.replace(CLASS_SPAN_RE, ' '), WIDTH_CAP_RE);
}

// Per-file counts for the three drift classes. emoji is 0 for exempt files.
// fixedPx counts CODE only: comment lines are stripped first (via the
// large-print guard's helper) so documentation that names the bug pattern
// (text-[10px] -> text-[0.625rem]) is never counted as drift — the same
// reasoning as the UiIcon emoji exemption, made general.
// WORDS STAY WHOLE (DR-0838; Darrell 2026-10-09, Christyn's roster row on his
// phone one letter per line): `break-all` belongs to URLs, codes, keys and log
// lines, where breaking inside the string is the point. On a line that renders
// a PERSON'S NAME it is drift: the name should keep a real width and break
// between words (`break-words`), and the row's controls should wrap under it.
// Counted on code lines only; a comment that names the rule is documentation.
export const NAME_EXPR_RE = /\b(?:displayName|who\.shown|tenant_name|nickname|fullName|firstName|lastName|[A-Za-z_]+\.name)\b/;
// JSX puts the class on one line and the name on the next, so the element is
// read as its opening line plus the two that follow it (the roster row that
// bit had the name one line under its `break-all`).
export const NAME_BREAK_WINDOW = 3;
export function countNameBreaks(src) {
  const lines = stripCommentLines(src).split('\n');
  let n = 0;
  for (let i = 0; i < lines.length; i += 1) {
    if (!/\bbreak-all\b/.test(lines[i])) continue;
    if (NAME_EXPR_RE.test(lines.slice(i, i + NAME_BREAK_WINDOW).join('\n'))) n += 1;
  }
  return n;
}

export function fileCounts(src, basename) {
  return {
    emoji: EMOJI_EXEMPT.has(basename) ? 0 : countMatches(src, EMOJI_RE),
    fixedPx: countMatches(stripCommentLines(src), FIXED_PX_RE),
    widthCap: countWidthCaps(src),
    nameBreak: countNameBreaks(src),
  };
}

// THE STYLESHEETS ARE READ TOO (DR-2613). Learn sat in a 1,320 pixel column on the church's iMac on 2026-12-31 with this guard green:
// the cap was in learn-studio.css, and only the class names in components/*.jsx were counted. A cap written in CSS, in a .css file or
// in a style string in code, is allowed only for the selectors below, each one a thing that is meant to be small.
export const CSS_CAP_OK = new Map([
  ['.lc-band .lc-p,.lc-band-p', 'words beside a drawing in one card'],
  ['.lc-band-institute .lc-band-p', 'words beside a drawing in one card'],
  ['.lc-feat', 'one card in a sliding row'],
  ['.lc-q', 'one button in a sliding row'],
  ['.lc-cta .lc-btn-gold', 'a button'],
  ['.yz-blank', 'a blank to type one word in'],
  ['.acct-name', 'a name in the header button'],
  ['.is-lede', 'words beside a picture in a banner'],
  ['.is-leader', 'the leader’s card beside the words'],
  ['.kz-interim .kz-interim-narrator', 'a round picture'],
  ['.kz-emblem svg', 'a badge'],
  ['.le-listen-art', 'a square cover picture'],
  ['.pa-formbox', 'a sign-in box'],
  ['.pa-cover-art', 'a book cover'],
  ['.pp-tight select', 'a one-number choice'],
  ['.book', 'a book file that is downloaded, not a page of the app'],
]);
const CSS_CAP_RE = /([^{}]*)\{([^{}]*)\}/g;
export function cssWidthCaps(css) {
  const found = [];
  for (const [, before, body] of css.replace(/\/\*[\s\S]*?\*\//g, '').matchAll(CSS_CAP_RE)) {
    const cap = /(?:^|[;\s])max-(?:width|inline-size):\s*(?:(?:min|clamp)\()?\s*\d[\d.]*(?:px|rem|em|ch)/.exec(body);
    if (!cap) continue;
    const selector = before.trim().split(/[\n`']/).pop().trim();
    if (!CSS_CAP_OK.has(selector)) found.push(selector || '(no selector)');
  }
  return found;
}
const walk = (dir) =>
  readdirSync(dir, { withFileTypes: true }).flatMap((e) =>
    e.isDirectory() ? (e.name === '__tests__' ? [] : walk(join(dir, e.name))) : [join(dir, e.name)]
  );
export function scanCssCaps(files = walk(SRC)) {
  return files
    .filter((f) => /\.(css|jsx|js)$/.test(f))
    .flatMap((f) => {
      const src = readFileSync(f, 'utf8');
      if (!/max-(width|inline-size):/.test(src)) return [];
      return cssWidthCaps(src).map((selector) => ({
        file: f.slice(SRC.length + 1).replace(/\\/g, '/'),
        kind: `css-width-cap ${selector}`,
        live: 1,
        baseline: 0,
        fix: 'a page and its words take the whole width of any screen (DR-2526, DR-2613); a small thing that is meant to be small is named in CSS_CAP_OK with why',
      }));
    });
}

// Pure ratchet: given live per-file counts and the frozen baseline, return the
// HARD violations — emoji, fixedPx, AND widthCap over baseline (or any in a new
// file). widthCap graduated from WARN to HARD on 2026-07-29 (DR-0246): the
// full-width sweep converted every app-tab container, so a NEW per-surface
// max-w is no longer "tracked drift" — it is the exact regression Darrell had
// to ask about twice (2026-07-24 ThinkingSpace, 2026-07-29 every tab), and the
// gate is what makes saying it once enough. Importable so a vitest can prove
// the ratchet catches a synthetic NEW offender with no FS.
export function ratchet(liveCounts, baseline) {
  const violations = [];
  const warnings = [];
  for (const [rel, live] of Object.entries(liveCounts)) {
    const base = baseline[rel] || { emoji: 0, fixedPx: 0, widthCap: 0, nameBreak: 0 };
    if (live.emoji > base.emoji) {
      violations.push({ file: rel, kind: 'emoji-as-icon', live: live.emoji, baseline: base.emoji,
        fix: 'replace the device-font emoji with <UiIcon name="..."/> (components/UiIcon.jsx)' });
    }
    if (live.fixedPx > base.fixedPx) {
      violations.push({ file: rel, kind: 'fixed-px-font', live: live.fixedPx, baseline: base.fixedPx,
        fix: 'author the size in rem at the 16px baseline (text-[10px] -> text-[0.625rem]) so the global text-size control scales it' });
    }
    if (live.widthCap > base.widthCap) {
      violations.push({ file: rel, kind: 'width-cap', live: live.widthCap, baseline: base.widthCap,
        fix: 'tab content stretches the full width (CONSISTENCY-STANDARD rule 1, DR-0246); prose measure and modals live INSIDE the full-width container, never as the tab wrapper' });
    }
    if ((live.nameBreak || 0) > (base.nameBreak || 0)) {
      violations.push({ file: rel, kind: 'name-break-all', live: live.nameBreak, baseline: base.nameBreak || 0,
        fix: 'a person\'s name breaks between words, never inside one: break-words (and flex-wrap on the row so the controls go under the name) — break-all is for URLs, codes and log lines (DR-0838)' });
    }
  }
  return { violations, warnings };
}

// Collect live per-file counts across the monolith + every component .jsx.
export function collectLiveCounts() {
  const counts = {};
  const monoPath = join(SRC, MONOLITH_REL);
  if (existsSync(monoPath)) counts[MONOLITH_REL] = fileCounts(readFileSync(monoPath, 'utf8'), MONOLITH_REL);
  let files = [];
  try { files = readdirSync(COMPONENTS_DIR).filter((f) => f.endsWith('.jsx')); } catch { /* no dir in some test envs */ }
  for (const f of files) {
    let src; try { src = readFileSync(join(COMPONENTS_DIR, f), 'utf8'); } catch { continue; }
    counts[`components/${f}`] = fileCounts(src, f);
  }
  return counts;
}

export function loadBaseline() {
  try { return JSON.parse(readFileSync(BASELINE_PATH, 'utf8')); } catch { return {}; }
}

export function scanConsistency() {
  const live = collectLiveCounts();
  const baseline = loadBaseline();
  const { violations, warnings } = ratchet(live, baseline);
  return { live, baseline, violations: [...violations, ...scanCssCaps()], warnings };
}

// --- CLI -------------------------------------------------------------------
if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  if (process.argv.includes('--generate')) {
    const live = collectLiveCounts();
    // Freeze ONLY files that currently carry drift — keep the baseline small and
    // readable; a file absent from the baseline defaults to {0,0,0} (new-file rule).
    const frozen = {};
    for (const [rel, c] of Object.entries(live)) {
      if (c.emoji || c.fixedPx || c.widthCap || c.nameBreak) frozen[rel] = c;
    }
    writeFileSync(BASELINE_PATH, JSON.stringify(frozen, null, 2) + '\n');
    const totals = Object.values(live).reduce((a, c) => ({ emoji: a.emoji + c.emoji, fixedPx: a.fixedPx + c.fixedPx, widthCap: a.widthCap + c.widthCap }), { emoji: 0, fixedPx: 0, widthCap: 0 });
    console.log(`consistency-guard: froze baseline for ${Object.keys(frozen).length} file(s) — ${totals.emoji} emoji, ${totals.fixedPx} fixed-px, ${totals.widthCap} width-cap grandfathered.`);
    process.exit(0);
  }
  const { violations, warnings } = scanConsistency();
  if (warnings.length) {
    console.log(`consistency-guard: ${warnings.length} width-cap WARNING(s) (tracked, not failing — full-width-layout lane):`);
    for (const w of warnings) console.log(`  ~ ${w.file}: ${w.kind} ${w.live} > baseline ${w.baseline}`);
    console.log('');
  }
  if (!violations.length) {
    console.log('consistency-guard: OK — no NEW emoji-as-icon and no NEW fixed-px font over the frozen baseline. Shared primitives hold.');
    process.exit(0);
  }
  console.error(`consistency-guard: ${violations.length} CONSISTENCY VIOLATION(S) (new drift over baseline):`);
  for (const v of violations) {
    console.error(`  - ${v.file}: ${v.kind} ${v.live} > baseline ${v.baseline}`);
    console.error(`      fix: ${v.fix}`);
  }
  process.exit(1);
}
