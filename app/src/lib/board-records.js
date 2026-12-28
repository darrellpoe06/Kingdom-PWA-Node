// The build's own records (the decision ledger, the reviews, the quality proof), asked for when a board that shows them is
// opened (DR-2461). They rode in the first screen for everyone: 5.9 MB read by every phone, for boards few people open.
import { useEffect, useState } from 'react';

const NONE = Object.freeze({ ok: false, count: 0, items: [] });
let asked = null;

export function loadBoardRecords() {
  asked =
    asked ||
    import('./build-manifests.js').catch((e) => {
      asked = null; // no signal: ask again next time
      throw e;
    });
  return asked;
}

/** The decision ledger if it is here, else an empty one. Read when it is needed, never held from the start. */
export function decisionLedger() {
  return typeof __DR_LEDGER__ !== 'undefined' && __DR_LEDGER__ ? __DR_LEDGER__ : NONE;
}

/** The ledger for a screen: what is here now, then the whole of it as soon as it has loaded. */
export function useDecisionLedger(given = null) {
  const [ledger, setLedger] = useState(decisionLedger);
  const need = !given && ledger === NONE;
  useEffect(() => {
    if (!need) return undefined;
    let here = true;
    loadBoardRecords().then(
      () => here && setLedger(decisionLedger()),
      () => undefined
    );
    return () => {
      here = false;
    };
  }, [need]);
  return given || ledger;
}
