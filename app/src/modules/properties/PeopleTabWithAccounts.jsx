// The People tab with the accounts people already have (DR-2473). Darrell, 2026-12-28: making someone a manager is done here, in
// Poe Properties, and nowhere else.
import React, { useCallback, useEffect, useState } from 'react';
import PeopleTab from './PeopleTab.jsx';
import { loadPeopleToPlace, makeOne } from './people-cloud.js';

const WHY = {
  'two-vaults': 'both have a sealed password vault, and one cannot open the other',
  'already-joined': 'one of these was already joined to another account',
  yours: 'your own two are joined in My profile, with your PIN',
};

export default function PeopleTabWithAccounts({ owner, instanceId, say, refresh, ...rest }) {
  const [seen, setSeen] = useState({ known: [], same: [] });
  const load = useCallback(async () => {
    if (owner && instanceId) setSeen(await loadPeopleToPlace(instanceId));
  }, [owner, instanceId]);
  useEffect(() => {
    load();
  }, [load]);
  const same = async ({ one, two }) => {
    const r = await makeOne(one.user_id, two.user_id);
    say(
      r.ok
        ? `${one.name || two.name || 'They'} has one account now. Either way of signing in opens it.`
        : `Nothing was changed: ${WHY[r.reason] || 'it did not go through, so try again'}.`
    );
    if (r.ok) {
      refresh();
      load();
    }
  };
  return <PeopleTab {...rest} known={seen.known} same={seen.same} onSame={owner ? same : null} />;
}
