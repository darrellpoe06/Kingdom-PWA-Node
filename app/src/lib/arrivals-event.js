// The one word the bell and its listeners share. Alone in its file on purpose: a screen that
// only listens (RentalsWaiting, in the Properties app) must not load the lesson library behind
// lib/arrivals.js to learn it (DR-2278).
export const ARRIVALS_EVENT = 'poetech:arrivals';
