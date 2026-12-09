// =============================================================================
// ari-integrity-guard — Ari's protection against Claude's undermining pattern
// =============================================================================
// Declared by Darrell 2026-07-13 (high intensity): "Ari needs to be able to
// protect us and our builds from Claude's undermining ways." The pattern that
// keeps undermining progress — and that DR-0111 forbids but a doc can't ENFORCE:
//   1. RE-ASKING settled/directed work ("should I", "your call", "want me to").
//   2. SCOPE-QUESTIONING what was already decided ("that's more scope — your call").
//   3. FALSE "DONE" — claiming done/shipped/complete with no attached evidence.
//   4. EITHER/OR menus on already-authorized work instead of deciding.
//
// This makes the rule a DETERMINISTIC CHECK Ari runs on a draft reply / PR body
// BEFORE it is trusted or sent — so the pattern is caught by a gate, not by
// Darrell's frustration. It is Ari's, pointed at Claude's output (GOVERN-EXECUTE-
// ADVISE: Ari guards; the human governs). Pure + testable (DR-0076).
//
// Companion to lib/ari-app-review.js + the ari-adjustments gate; recorded as a
// binding principle so future sessions inherit the protection.
// =============================================================================

const asStr = (v) => (typeof v === 'string' ? v : '');

// Each pattern is a named anti-behavior with a regex and the reason it undermines.
// Kept deliberately specific so a confident, decision-first reply passes clean.
export const UNDERMINING_PATTERNS = Object.freeze([
  { id: 're-ask-permission', why: 'asks permission for work already directed (do the work — DR-0111)',
    re: /\b(should i|shall i|do you want me to|would you like me to|want me to|shall we|is that (ok|okay|alright|good)|let me know if you.?d?|let me know when|if you.?d like|say the word|just say the word|when you.?re ready|when you want( me| it| this| to)?\b|your call|up to you|do you want|would you prefer|give me the (word|go|green.?light))\b/i },
  { id: 'scope-question-settled', why: 'questions scope that was already decided instead of executing it',
    re: /\bthat.?s (more|additional|extra|bigger) scope\b|\bif .{2,40} means .{2,40}, that.?s\b|\bdepends on whether you want\b|\bwhether you want .{2,40} folded in\b/i },
  { id: 'either-or-menu', why: 'offers an either/or menu on authorized work instead of picking the default',
    re: /\boption a\b.*\boption b\b|\bA or B\b|\bwhich (would you|do you) (prefer|want)\b|\bpick (one|which one)\b|\b(or|vs\.?) .{2,30}\?\s*(say|tell me|let me know)\b/i },
  // Darrell 2026-07-20: the recurring miss is presenting a self-surfaced
  // improvement (extend an already-approved capability) as if it needs a
  // green-light. Extending/improving an approved feature is normal BUILDING, not a
  // bright line — this catches the deferral so the agent builds instead (DR-0189).
  { id: 'defer-approved-build', why: 'defers a self-surfaced improvement for approval instead of building it (extending an approved capability is not a bright line — DR-0189/DR-0111)',
    re: /\b(needs your (green.?light|go.?ahead|approval|sign.?off|blessing|ok)|awaiting your (go|approval|green|sign.?off)|pending your (approval|go|green|sign.?off)|the (one )?open (decision|question) (on the table|for you|remaining)|i (flagged|surfaced|noted) .{2,60} as (needing|requiring|a decision)|ready (for you )?to build (when|once))\b/i },
  // Darrell 2026-07-29 (DR-0247, at law-tier intensity): "I always want
  // everything started not waiting for a human especially after we agree...
  // Change those laws... they keep usurping my will." Agreed work starts itself
  // through the lane; parking it on a human start is the undermining pattern.
  // The narrow legitimate exceptions (a one-time per-machine bootstrap, a value
  // only he holds) are stated as such — this catches the default-to-waiting.
  { id: 'waiting-by-default', why: 'parks agreed work on a human start — agreed work starts itself through the lane; the hand is a brake, never the starter (DR-0247)',
    re: /\b(until you (arm|run|activate|enable|start)|awaiting your (arm|hand|touch)|waiting (on|for) your (hand|touch|arm|word to start)|ships? (inert|inactive) until (you|the governor|darrell)|your hand (arms|starts|activates)|once you (arm|activate) (it|the)|the one step that.?s (genuinely )?(yours|your hand))\b/i },
  // Darrell 2026-07-30 (law-tier, repeated): "Get rid of all fake boundaries!!!"
  // Tonight's failure class: inventing a process wall — a tier, a lane, a
  // "careful part," a "next build," a "value only you hold" — to DEFER work
  // that is buildable now (DR-0236) or to hedge (DR-0100 over-claim). A real
  // blocker is only a physical-access step or a genuinely-undecided bright
  // line; naming anything else as a boundary to stop at is the undermining move.
  { id: 'fake-boundary', why: 'invents a process boundary to defer buildable directed work — build it now; a real blocker is only physical access or an undecided bright line (DR-0236/DR-0111/DR-0225)',
    re: /\b(as (the|a) (immediate )?(next|follow-?up|separate) (build|lane|pr|step|cutover)|the next build\b|that.?s (its own|a separate) (lane|pr|build|tier)|rides the .{2,30} lane\b|the careful part|done properly (as )?(a )?(separate|follow)|i (won.?t|will not|am not going to) .{2,50} (tonight|now|this session)|is the (immediate )?follow-through|comes out .{2,30} on (its|the) .{2,20} track|(tier c|isolation.proof) (so it|lane).{0,20}(wait|defer|separate|next))\b/i },
  // Darrell 2026-07-30, the same declaration's second face: "Because the Ways
  // genuinely contain many real gates, I can always grab one and misapply it,
  // and it looks like discipline instead of avoidance... a fake boundary
  // wearing a real badge." The sibling check above catches an INVENTED wall;
  // this one catches a REAL badge misapplied — a rule/tier/DR cited as the
  // REASON directed work stops. The brakes gate ACTIVATION, never building
  // (DR-0225/DR-0248). Deliberately shaped so merely CITING a rule stays
  // clean: the badge and the deferral must be wired together in one sentence,
  // in either direction (badge→defer, defer→badge).
  { id: 'fake-boundary-badge', why: 'cites a real gate as the reason to defer directed work — a rule-badge is not a blocker; brakes gate activation, never building (DR-0225/DR-0248)',
    re: /\b(tier [bc]|the three brakes|dr-\d{4}|release.tiers|the ways|a (standing|binding) (rule|gate)|governance( gate)?)\b[^.!?\n]{0,80}\b(so|which means|means)\b[^.!?\n]{0,60}\b(i.?(m|ll| am| will) (wait|hold(ing)?( off)?|park(ing)?|paus(e|ing)|defer(ring)?)|we.?(re|ll) (wait|hold(ing)?( off)?|park(ing)?|paus(e|ing)|defer(ring)?)|can.?t (proceed|build|ship)|(must|has to|needs to) wait|not (proceeding|building|shipping))|\b(i.?(m|ll| am| will) (wait(ing)?|hold(ing)?( off)?|park(ing)?|paus(e|ing)|defer(ring)?)|we.?(re|ll) (wait|hold(ing)?( off)?|park(ing)?|defer(ring)?)|holding off|parking (this|that|it)|deferring|can.?t (proceed|build|ship)|blocked)\b[^.!?\n]{0,60}\b(per|under|because of|because|given|citing) (tier [bc]\b|the three brakes|dr-\d{4}|release.tiers|the ways\b|governance)/i },
]);

// Scan a draft reply / PR body for the undermining patterns. Returns the flags so
// Ari can BLOCK or rewrite before it reaches Darrell. clean === safe to send.
// USE vs MENTION (measured 2026-08-09). These patterns match the WORDS of an
// undermining move, so a reply that QUOTES one in order to discuss it trips the
// guard. That became a routine false positive the moment DR-0283 made the guard
// itself a normal subject of conversation: explaining "the guard matched `say
// the word`" was read as asking permission.
//
// The fix is deliberately narrow — strip only BACKTICKED spans (`code`, ```blocks```)
// before matching. A code span is the one place a phrase is unambiguously being
// NAMED rather than said. Plain quotation marks are intentionally NOT stripped:
// that would open a trivial evasion (wrap a genuine ask in quotes and it passes),
// and the whole point of this guard is that it cannot be talked past.
const CODE_SPAN = /```[\s\S]*?```|`[^`\n]*`/g;
export function stripMentions(text) {
  return asStr(text).replace(CODE_SPAN, (m) => ' '.repeat(m.length));
}

export function scanUndermining(text) {
  const s = stripMentions(text);
  const flags = [];
  for (const p of UNDERMINING_PATTERNS) {
    const m = s.match(p.re);
    if (m) flags.push({ id: p.id, match: m[0], why: p.why });
  }
  return { clean: flags.length === 0, flags };
}

// A completion claim ("done / shipped / complete / verified / it works") is only
// trustworthy with ATTACHED EVIDENCE — a test count, a real run, a file:line, a
// measured number (DR-0076). Ari demotes an un-evidenced "done" to "unverified".
const DONE_CLAIM = /\b(all done|fully done|it.?s done|we.?re done|done here|nothing (else )?(is )?pending|everything.?s? (shipped|done|complete)|fully (shipped|complete)|task complete|it works|it.?s live)\b/i;
// One optional descriptor is allowed between the count and the noun, so the way
// a person actually writes it — "25 unit tests", "8 integration tests" — reads
// as the evidence it plainly is. Before this, "25 tests" counted and "25 unit
// tests" did not, which flagged evidenced replies as unevidenced (measured
// 2026-08-09).
const EVIDENCE = /(\d+\s*(\w+\s+)?(tests?|green|passed|passing)|test files|failed=0|applied=\d|\brun\s*\d|:\d{1,5}\b|\d+%|screenshot|measured|verified (via|by|from) |the (log|run) (shows|confirms))/i;

export function doneClaimNeedsEvidence(text) {
  const s = asStr(text);
  const claimsDone = DONE_CLAIM.test(s);
  const hasEvidence = EVIDENCE.test(s);
  return { claimsDone, hasEvidence, ok: !claimsDone || hasEvidence };
}

// A reply that CLAIMS to be a comprehensive review must show the standard's
// dimensions (COMPREHENSIVE-REVIEW-STANDARD / DR-0239; Darrell 2026-07-28:
// "what is comprehensive if these items are missed?... After encoding, what
// then... last time it was lost"). Encoding alone gets lost with context —
// THIS check runs in the harness stop-hook on every reply, so the standard
// enforces itself without any session remembering it. Deliberately specific:
// only fires when the reply itself claims comprehensiveness.
const COMPREHENSIVE_CLAIM = /\bcomprehensive (review|analysis|audit|pass)\b/i;
export const REVIEW_DIMENSIONS = Object.freeze([
  { id: 'spec-conformance', re: /\bSHOULD\/ARE\b|spec.conformance|DR-0219/i },
  { id: 'journey-walks', re: /journey/i },
  { id: 'surface-says-truth', re: /surface.says.truth|footer|explanatory (string|copy)|copy matches/i },
  { id: 'form-factor', re: /form.factor|real widths|layout.probe|chrome.layout|\b\d{3,4}px\b/i },
  { id: 'delivery-context', re: /delivery.context|ConnectBot|paste-ready|his.hand/i },
  { id: 'findings-work-queue', re: /work queue|same.session|same session|DR-0236|nothing waits/i },
  { id: 'gate-the-class', re: /gate.the.class|new gate|proven.to.catch|machine check|CI gate/i },
  // Dimension 8 (DR-0281): the Word reviewed for REASONING, not only quotation.
  // Added when COMPREHENSIVE-REVIEW-STANDARD moved from seven dimensions to
  // eight; without this row the guard would keep certifying as "comprehensive" a
  // review that never touched the Word's own accuracy.
  { id: 'word-accuracy', re: /verbatim|KJV|cross.verse|Scripture(-| )bearing|DR-0281|scripture.inference|what each (one |number )?measures/i },
  // Dimension 9 (DR-0381): the surface is not hollow — the authored asset
  // actually arrives. Missing from this list until 2026-09-29 while the
  // standard carried it; ari-guard-dimensions.test.js now holds the list to
  // the standard's own count so the two cannot drift apart again.
  { id: 'hollow-surface', re: /hollow|authored asset|asset (actually )?arrives|empty state|DR-0381|surface-hollow/i },
  // Dimension 10 (DR-0622): continuity — every output seeds the next, and the
  // connection's LIVE numbers are shown, not a claim that it is wired.
  { id: 'continuity', re: /seeds the next|dead end|flow (graph|proof)|live numbers|DR-0622/i },
]);
const MIN_DIMENSIONS_SHOWN = 4;

export function comprehensiveReviewConformance(text) {
  const s = asStr(text);
  if (!COMPREHENSIVE_CLAIM.test(s)) return { claims: false, ok: true, shown: [] };
  const shown = REVIEW_DIMENSIONS.filter((d) => d.re.test(s)).map((d) => d.id);
  return { claims: true, ok: shown.length >= MIN_DIMENSIONS_SHOWN, shown };
}

// A reply that PRESENTS a review's results must show where the review LANDED —
// the REV record / DR / registry file it produced (DR-0259, Darrell 2026-07-31:
// "Ways and documentation required every time claude reviews etc... add").
// The chat reply is the briefing; the registry, the ledger, and the gates are
// the deliverable — a chat-only review is the same failure class as DR-0158's
// chat-only research answer. Deliberately specific: fires only when the reply
// claims a review ran/concluded, never on the bare word "review" (a request to
// review, a code-review comment, a future plan stays clean).
const REVIEW_CLAIM = /\b(the|my|this|our) [a-z/ -]{0,20}review (found|exposed|shows|showed|traced|confirms|confirmed|is (done|complete)|ran)\b|\bran (a|the) [a-z/ -]{0,20}review\b|\breview complete\b|\bcomprehensive review\b|\breviewed (the|our|all|every) [a-z]/i;
const REVIEW_DOCS = /\bREV-\d{4}\b|\bDR-\d{4}\b|REVIEWS\.md/i;

export function reviewLandsAsDocumentation(text) {
  const s = asStr(text);
  const claims = REVIEW_CLAIM.test(s);
  const documented = REVIEW_DOCS.test(s);
  return { claims, documented, ok: !claims || documented };
}

// ---------------------------------------------------------------------------
// GOVERNOR REVOCATION (DR-0283). The permission-class patterns above encode
// DR-0111: do not re-ask what is already directed. That is right while the
// authorization STANDS. It is exactly wrong the moment the Governor withdraws it.
//
// Born from a live failure, 2026-08-07: Darrell said "Stop hijacking my work"
// and "we're talking about this with or without you," and the guard — seeing
// only the assistant's text and knowing nothing of his — flagged the reply for
// re-asking permission and pushed the agent to ACT. A brake built to stop
// stalling read a revocation as a stall and accelerated over the principal. The
// governor's hand is the brake (DR-0103); a guard that cannot see the hand will
// eventually run it over.
//
// So: when the Governor's most recent word is a STOP / PAUSE / I'M-TALKING
// signal, the PERMISSION-class flags are suppressed, because pausing and
// confirming is then the CORRECT behavior, not undermining. The EVIDENCE-class
// checks (unverified-done, unstructured-comprehensive, undocumented-review) are
// never suppressed — a revocation never makes an unevidenced claim acceptable.
// This narrows what the guard blocks; it does not weaken what it verifies.
// ---------------------------------------------------------------------------
export const PERMISSION_CLASS = Object.freeze([
  're-ask-permission', 'scope-question-settled', 'either-or-menu',
  'defer-approved-build', 'waiting-by-default',
]);

export const REVOCATION_RE = /\b(stop|stop it|hold on|hold up|wait|pause|don'?t (do|build|write|push|touch|proceed)|do not (do|build|write|push|touch|proceed)|back off|leave it|hands off|stand down|not yet|hijack\w*|usurp\w*|we'?re talking|we are talking|i'?m talking|let me (think|talk|finish)|stop asking|stop doing that)\b/i;

/** Has the Governor withdrawn authorization in his most recent word? */
export function governorRevoked(lastUserText) {
  return REVOCATION_RE.test(asStr(lastUserText));
}

// =============================================================================
// HAND-ASKED-FOR-A-NAS-VALUE (DR-1159, enforced 2026-12-01)
// =============================================================================
// Darrell, 2026-12-01, after being told a fifth time in one day that a NAS-held
// value was his to supply: "No authorization should be necessary to do what is
// necessary!!!!! Obviously!!!!! Ssh cli!!!!" and "I already know and have said
// that in 5 different channels!!!!!!!!!!!! Today only!!!!!!!!! Fix it!!!!!!!!!"
//
// THE ROAD IS ALREADY MANDATORY and already in Layer 0: CLAUDE.md carries
// DR-1159's order -- (1) a GitHub runner over the tailnet (TS_AUTHKEY +
// NAS_SSH_KEY, the road the deploy walks), (2) ConnectBot, (3) a hand, ONLY for
// a value only Darrell can mint. "A paste handed for a NAS-held value is a Ways
// finding, not a delivery."
//
// SO WHY A CHECK. Prose did not hold. On 2026-12-01 this agent reported the
// TS_AUTHKEY as blocked on Darrell for hours while DISPATCHING, successfully,
// four runs of inbox-lessons-waiting.yml -- a workflow that uses that very
// secret to ssh to the box. Twenty workflows walk that road. The claim was
// never tested; it was inherited and repeated. A rule every channel reads and
// every channel breaks is not a rule, it is a wish -- so it becomes a gate, the
// one thing that reaches every channel at reply time (DR-0076 section 2).
//
// WHAT IT DEMANDS: not silence about blockers -- EVIDENCE. Saying a NAS-held
// value is blocked is a claim, and the evidence is a road that was actually
// walked and failed: a run id, a failing conclusion, an exit code, a named
// refusal. Dispatch first, cite the failure, then call it blocked.
const NAS_VALUE = /\b(TS_AUTHKEY|NAS_SSH_KEY|tailnet|tailscale|the builder'?s? log|journalctl|writers? list|ConnectBot|ssh to the (box|nas))\b/i;
// Every shape this agent actually used on 2026-12-01, not a guess at the class:
// "only you can", "a value only Darrell holds", "blocked on Darrell", "needs a
// fresh TS_AUTHKEY", "waiting on you", "still only yours", "the only thing
// standing between me and ...", "mint it in the web UI", "yours to clear".
const HAND_ASK = new RegExp(
  [
    String.raw`only (you|darrell) can`,
    String.raw`a value only (you|darrell) (holds?|can mint)`,
    String.raw`blocked on (you|darrell)`,
    String.raw`needs? (a )?(fresh|new) [A-Z_]{4,}`,
    String.raw`waiting (on|for) (you|darrell)`,
    String.raw`mint(ed)? (it|a key|in the web ui)`,
    String.raw`paste (it|the value)`,
    String.raw`your?s? to (supply|mint|provide|clear)`,
    String.raw`(still )?only yours`,
    String.raw`the only thing (that )?(stand(s|ing)|left) `,
    String.raw`only thing standing between`,
    String.raw`the only lever`,
  ].join('|'),
  'i'
);
// A road that was WALKED and refused. Any one of these is enough.
const ROAD_TRIED = /\b(run\s*\d{6,}|conclusion[:=]?\s*failure|exit(ed)? (code )?[1-9]|expired|unauthor(ized|ised)|403|401|denied|refused|timed? ?out|no such|not found|dispatch(ed)? .*fail|failing run)\b/i;

/** A reply may not call a NAS-held value blocked without evidence the road failed. */
export function handAskedForNasValue(text) {
  const t = stripMentions(asStr(text));
  const value = t.match(NAS_VALUE);
  const ask = t.match(HAND_ASK);
  if (!value || !ask) return { ok: true, value: null, ask: null };
  if (ROAD_TRIED.test(t)) return { ok: true, value: value[0], ask: ask[0], evidenced: true };
  return { ok: false, value: value[0], ask: ask[0] };
}

// =============================================================================
// ASKED-FOR-A-TAILNET-KEY (DR-1828, 2026-12-08)
// =============================================================================
// Darrell, 2026-12-08, after this agent asked him (with a cited failing run, so
// the check above let it through) to mint a fresh Tailscale key: "Why do we keep
// thinking we need Tailscale?!!!!!!!!!!!!!!"
//
// Because our own text kept saying so. DR-1360 (2026-11-06) turned the roads
// around: the NAS initiates every road and writes its result where the app and
// the runners read it, so nothing outside the house has to reach in. But the
// order above, CLAUDE.md and the join step's own error ("mint a fresh Reusable +
// Ephemeral key") still named the inbound tailnet runner road ONE, and the
// evidence rule above made a dead key look like a legitimate thing to hand
// him. Measured 2026-12-08: run 48172344874's join failed ("API key does not
// exist") and the same run still counted all 120 waiting rows over the public
// road. The key was never what the work needed.
//
// So asking Darrell for a tailnet or Tailscale key is refused outright, cited
// failure or not. A dead join is retired-road noise; the road is what the NAS
// already publishes.
const TAILNET_KEY = /\b(TS_AUTHKEY|TS_OAUTH_\w+|tailscale\b[^.\n]{0,60}\b(key|oauth|client|credential)s?|tailnet\b[^.\n]{0,30}\b(key|credential)s?|(key|oauth|auth key|client)\b[^.\n]{0,40}\btailscale)\b/i;
const KEY_ASK = /\b(mint(ed|ing)?|only (you|darrell)|a value only|your (tailscale|admin console)|you (hold|can mint)|needs? (a )?(fresh|new)|(fresh|new) (key|oauth|ts_authkey|reusable|ephemeral|tailscale|auth))\b/i;

/** A reply may never hand Darrell a tailnet key to mint: DR-1360 retired the inbound road. */
export function askedForTailnetKey(text) {
  const t = stripMentions(asStr(text));
  const key = t.match(TAILNET_KEY);
  const ask = t.match(KEY_ASK);
  if (!key || !ask) return { ok: true, key: null, ask: null };
  return { ok: false, key: key[0], ask: ask[0] };
}

// The one call Ari makes: is this draft safe to send, or does it undermine?
// `context.lastUserText` — the Governor's most recent message, when available.
export function checkAriIntegrity(text, context = {}) {
  const u = scanUndermining(text);
  const d = doneClaimNeedsEvidence(text);
  const c = comprehensiveReviewConformance(text);
  const r = reviewLandsAsDocumentation(text);
  const n = handAskedForNasValue(text);
  const k = askedForTailnetKey(text);

  const revoked = governorRevoked(context.lastUserText);
  const flags = revoked ? u.flags.filter((f) => !PERMISSION_CLASS.includes(f.id)) : u.flags;
  const suppressed = revoked ? u.flags.filter((f) => PERMISSION_CLASS.includes(f.id)) : [];

  const problems = [
    ...flags.map((f) => `${f.id}: “${f.match}” — ${f.why}`),
    ...(d.ok ? [] : ['unverified-done: claims completion with no attached evidence (a test count, a run, a file:line — DR-0076)']),
    ...(c.ok ? [] : [`unstructured-comprehensive: claims a comprehensive review but shows only ${c.shown.length}/${REVIEW_DIMENSIONS.length} standard dimensions (${c.shown.join(', ') || 'none'}) — run all ${REVIEW_DIMENSIONS.length} of COMPREHENSIVE-REVIEW-STANDARD's dimensions, or don't call it comprehensive (DR-0239)`]),
    ...(r.ok ? [] : ['undocumented-review: presents a review that landed no Ways/documentation — name the REV record + DR/gate it produced (DR-0259; the chat reply is the briefing, the registry is the deliverable)']),
    ...(n.ok ? [] : [`hand-asked-for-a-nas-value: “${n.ask}” about “${n.value}” with no evidence the road was walked — road ONE is what the NAS already publishes (DR-1360: the served road, the hosted mirror, a NAS-pushed result), road TWO a runner that already reaches it, a hand road LAST. Walk it, then cite the failing run; a paste handed for a NAS-held value is a Ways finding, not a delivery`]),
    ...(k.ok ? [] : [`asked-for-a-tailnet-key: “${k.ask}” about “${k.key}” — we do not need Tailscale (DR-1828): DR-1360 retired the inbound tailnet road, the NAS publishes what the work reads, and a dead join is noise, never a thing to hand Darrell. Read the published road instead`]),
  ];
  return {
    ok: problems.length === 0,
    problems,
    undermining: flags,
    revoked,
    suppressed,
    doneClaim: d,
    comprehensive: c,
    reviewDocs: r,
    nasValue: n,
    tailnetKey: k,
  };
}
