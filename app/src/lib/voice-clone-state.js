// =============================================================================
// voice-clone-state — the house says how far along "My voice" is (DR-1709)
// =============================================================================
// Darrell, 2026-11-30: "We don't need Tailscale!!!!!! Stop believing lies."
// DR-1685 told him the clone's install could not be seen because a runner's
// tailnet key was dead. It can: the NAS writes its own heartbeat into
// agent_inbox every 15 minutes (infra/nas-loops/heartbeat.py), and from
// DR-1709 that row carries `voice_clone`, the step the clone installer is on,
// read from the installer's own files. public.nas_heartbeat_receipt()
// (migration 0346) passes it out field by field; the reader reads it here, so
// "My voice is not answering" can say WHICH step the house is on.
//
// HONEST BY CONSTRUCTION (DR-0076): a step the receipt does not carry is
// said as unknown, never guessed; an old heartbeat says how old it is.
// =============================================================================

/** The installer's order (infra/nas-voice-clone/install.sh); "of" counts in it. */
export const CLONE_STEPS = Object.freeze(['voice-lite', 'torch', 'openvoice', 'weights', 'server', 'ready']);
const KNOWN = new Set([...CLONE_STEPS, 'off', 'not-started', 'unknown']);
/** The heartbeat rides a 15-minute clock; older than an hour, the line says when it was true. */
export const STALE_AFTER_MIN = 60;

const when = (v) => {
  const t = Date.parse(v || '');
  return Number.isFinite(t) ? t : null;
};

/** The clone's state from the receipt, or null when the receipt carries none. Pure. */
export function cloneStateOf(receipt) {
  const vc = receipt && typeof receipt.voice_clone === 'object' ? receipt.voice_clone : null;
  if (!vc || !KNOWN.has(vc.step)) return null;
  const rtf = typeof vc.rtf === 'number' && Number.isFinite(vc.rtf) ? vc.rtf : null;
  return {
    step: vc.step,
    of: Number.isInteger(vc.of) ? vc.of : CLONE_STEPS.indexOf(vc.step) + 1 || null,
    triedAt: when(vc.tried_at),
    nextTryAt: when(vc.next_try_at),
    rtf,
    measuredAt: when(vc.measured_at),
    seenAt: when(receipt.at),
  };
}

const clock = (t) => {
  const d = new Date(t);
  const mo = d.toLocaleString('en-US', { month: 'short' });
  const hm = d.toLocaleString('en-US', { hour: 'numeric', minute: '2-digit' });
  return `${mo} ${d.getDate()}, ${hm}`;
};

const WHAT = {
  'voice-lite': 'waiting for the house reading voice to be installed first',
  torch: 'installing PyTorch, the large download',
  openvoice: 'installing the voice-matching modules',
  weights: 'downloading the voice model',
  server: 'everything is installed, but the voice service is not answering yet',
};

/** One plain sentence for the state, or '' when there is none. Pure. */
export function cloneStateLine(state, { now = Date.now() } = {}) {
  if (!state) return '';
  const total = CLONE_STEPS.length - 1; // "ready" is not a step to wait on
  let line;
  if (state.step === 'off') line = 'My voice is switched off on the house computer.';
  else if (state.step === 'not-started') line = 'The house computer has not started setting up My voice.';
  else if (state.step === 'unknown') line = 'The house computer could not read how far along My voice is.';
  else if (state.step === 'ready') {
    const pace =
      state.rtf == null
        ? 'its speed is not measured yet'
        : state.rtf < 1
          ? `it keeps ahead of the reader (${state.rtf} s of work per second of speech)`
          : `it is slower than reading pace (${state.rtf} s of work per second of speech)`;
    line = `My voice is ready on the house computer; ${pace}.`;
  } else {
    line = `The house computer is setting up My voice: step ${state.of || '?'} of ${total}, ${WHAT[state.step]}.`;
    if (state.nextTryAt) {
      const tried = state.triedAt ? `Last tried ${clock(state.triedAt)}; ` : '';
      line += ` ${tried}${state.nextTryAt > now ? 'next try' : 'due again since'} ${clock(state.nextTryAt)}.`;
    }
  }
  if (state.seenAt && now - state.seenAt > STALE_AFTER_MIN * 60000) line += ` (As of ${clock(state.seenAt)}.)`;
  return line;
}

let last = null;
/** The most recently read state (null until a read answers). */
export function lastCloneState() {
  return last;
}

/** Reads the receipt once; never throws. Resolves the state, or null. */
export async function fetchCloneState({ supabase } = {}) {
  try {
    if (!supabase || typeof supabase.rpc !== 'function') return null;
    const { data, error } = await supabase.rpc('nas_heartbeat_receipt');
    if (error) return null;
    last = cloneStateOf(data);
    return last;
  } catch {
    return null;
  }
}
