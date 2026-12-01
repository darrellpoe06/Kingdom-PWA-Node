# DR-1714: The Google door asks Google before it writes, and the record of why Google is off is corrected

**Date:** 2026-11-30
**Status:** Accepted
**Tier:** A (one NAS-side check ahead of an existing hand-run script; no schema, no new door, nothing activated)
**Type:** fix + ways
**Area:** `infra/nas-supabase/google_redirect_check.sh` (new), `infra/nas-supabase/enable_google_oauth.sh`, `infra/nas-supabase/GOOGLE-SIGN-IN.md`, `app/src/__tests__/google-door-asks-google-first.test.js` (new)
**Sent in by:** Darrell, 2026-11-30, on a screenshot of the sign-in sheet reading "Google sign-in isn't switched on at the family server yet": "Fix it.... why don't Google login work?,!!!!!!!!"
**Pairs with:** DR-0361 (a provider switched off is never offered), DR-0900 (the door says when it is off; its re-review of 2026-10-17 is answered here), DR-1360 (the NAS initiates every road), DR-1159 (the order of roads to a NAS value), DR-0108 (review our Ways), DR-0076

## Context

**SHOULD.** A family member taps Google and is signed in (DR-0361, `infra/nas-supabase/GOOGLE-SIGN-IN.md`).

**ARE.** The sheet says Google is off, and it is right. `install.sh:84-86` seeds `GOOGLE_ENABLED=false` with an empty client ID and secret, and `enable_google_oauth.sh` is the only thing that fills them. It has never been run to success.

## What was measured (2026-11-30)

- **The family server holds no Google credential.** The seed above is the only writer besides the hand-run script.
- **The hosted project holds no Google sign-in to carry over.** `auth.identities` on the hosted project: 23 rows, every one `provider = email`, none `google`. DR-0361 and DR-0900 both say the cutover "dropped" Google. No one ever signed in with Google on hosted, so there was no working door to drop, and no proof a client with a sign-in callback exists at all.
- **This repository holds no Google client secret and no way to read one.** `SUPABASE_ACCESS_TOKEN` is referenced by two workflows and was measured unset on 2026-09-23 (`nas-storage-sync.yml:80`); `enable-auth-hook.yml` has no run on record.
- **The runner's road into the NAS is shut.** `nas-health.yml` run 46384183632 (2026-11-30) and `nas-signin-heal.yml` run 45548724272 (2026-11-25) both fail at "Join the tailnet". DR-1360 already retires that road, so nothing here is built on it.
- **Google answers a bad request with its reason.** From this session, an unknown client ID sent to Google's authorize endpoint returned a 302 whose `authError` decodes to `invalid_client ... The OAuth client was not found.`
- **The page had drifted.** `GOOGLE-SIGN-IN.md` named the runner as an observation road, told members to use an emailed link, and said email sending was wired. DR-0900 measured the opposite on the last two.

## Impact

No family member can sign in with Google today. Three gaps stand between SHOULD and ARE:

1. Google sign-in is off. Closing it needs an OAuth client ID and secret with the callback `https://poetech.us/sb/auth/v1/callback` on it. Google mints those in its console, signed in as the account owner. No road of ours reaches that: a value only Darrell holds (DR-0111 carve-out 2).
2. The two ways that console step goes wrong (a mistyped client ID; the callback line not added) surfaced only after the switch was on, as Google's error page in front of a family member.
3. The record blamed the cutover for something that never worked.

## Decision

1. **The script asks Google first.** `google_redirect_check.sh` sends the client ID and the callback to Google's authorize endpoint and prints one word: `ok`, `invalid_client`, `redirect_uri_mismatch` or `unknown`. `enable_google_oauth.sh` runs it before it asks for the secret. On `invalid_client` or `redirect_uri_mismatch` it stops, names the exact line to add, and writes nothing. `unknown` (Google could not be asked) is neither a pass nor a refusal: the write goes ahead and GoTrue's own `"google":true` receipt still has to pass. `GOOGLE_DOOR_FORCE=1` skips the refusal.
2. **The road is the house's own.** The NAS pulls the script on its services-sync clock; the secret is typed on the NAS over plain SSH. No runner, no tailnet key, no secret in any log or table.
3. **The page says what is true.** `GOOGLE-SIGN-IN.md` now opens with what was measured, gives the phone road first, covers the case where no sign-in client exists yet, and names only doors that open while Google is off.
4. **Not built, with the why.** An in-app Governor form that hands the secret to the NAS through the database would save one SSH line and would put an OAuth secret at rest in a table. Not worth it for a one-time value. `re-review: 2026-12-14`, or sooner if a second provider needs the same hand.

## Verification

- `google-door-asks-google-first.test.js`, 6 cases, the real scripts against a stubbed `curl`: the live `invalid_client` answer reads `invalid_client`; a mismatch envelope reads `redirect_uri_mismatch` and not `ok` (proven to catch); an unreachable Google, a 5xx, an unread error and no arguments all read `unknown`; the enable script exits 1 on both refusals with its env file byte-for-byte unchanged and never reaches the secret prompt.
- Live from this session: `sh google_redirect_check.sh x.apps.googleusercontent.com https://poetech.us/sb/auth/v1/callback` printed `invalid_client`.
- **Honest limits.** `redirect_uri_mismatch` is read by format from the same parameter; it could not be provoked without a real client ID. If Google words it differently the check prints `unknown` and the script proceeds as it did before this record. Google sign-in is still OFF until the two values are placed: `re-review: 2026-12-07`, read site-health's note for `"google":true`.
