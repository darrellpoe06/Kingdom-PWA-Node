// After a form is saved, ask the site to ring the owners' and managers' phones
// (DR-2278). It never holds up the person who applied and never fails their form:
// the application is already in, and both apps show it whether or not a phone rings.
export function tellTheLandlord(kind, key, send = typeof fetch === 'function' ? fetch : null) {
  if (!key || !send) return Promise.resolve(false);
  return Promise.resolve()
    .then(() =>
      send('/api/rental-alert', { method: 'POST', keepalive: true, headers: { 'content-type': 'application/json' }, body: JSON.stringify({ kind, key }) })
    )
    .then(
      (r) => Boolean(r?.ok),
      () => false
    );
}

/** A message was just saved at this home, or across this landlord's homes: the phones it is for ring (DR-2400). It never holds up the one who wrote it. */
export const ringForMessages = (homeOrLandlord, send) => tellTheLandlord('message', homeOrLandlord, send);

/** The applicant's own phone, if they asked for it (DR-2319). The database checks that it really moved. */
export const tellTheApplicant = (id, send) => tellTheLandlord('application-moved', id, send);

/** An applicant wrote to us, or we answered: whichever side it is for is rung (DR-2578). */
export const ringForAnApplicant = (id, send) => tellTheLandlord('application-message', id, send);

/** Somebody asked about a home before applying, or we answered: whichever side it is for is rung (DR-2582). */
export const ringForAQuestion = (id, send) => tellTheLandlord('home-question', id, send);

/** A ride was just asked for at this church, or one moved: the coordinator's phone rings, or the rider's (0414). */
export const ringForARide = (church, send) => tellTheLandlord('ride', church, send);
