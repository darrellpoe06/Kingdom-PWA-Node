// The one switch for the public launch. While false: only the two stewards see the pages, nobody else can
// create a student account, and the preview wording shows. It is turned on only at the launch Darrell
// approves, together with ACADEMY_CHECKOUT=on on the site.
export const LAUNCHED = false;
// The terms, refund and privacy wording. True only once Darrell has approved them; launch needs it true.
export const POLICIES_APPROVED = false;
// The Meta pixel's number from Events Manager (not a secret). Empty means nothing is sent to Meta.
export const META_PIXEL_ID = '';
