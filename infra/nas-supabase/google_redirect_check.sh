#!/bin/sh
# =============================================================================
# google_redirect_check.sh -- ask GOOGLE, before anything is written, whether
# it knows this client ID and whether it will accept our callback address
# =============================================================================
# WHY THIS EXISTS. 2026-11-30, Darrell, on a screenshot of the sign-in sheet
# saying Google is not switched on at the family server: "Fix it.... why don't
# Google login work?,!!!!!!!!" Measured that day: the family server has never
# held a Google client ID or secret (install.sh seeds both EMPTY), and the
# hosted project holds no Google identity at all (auth.identities: 23 rows,
# every one provider=email). So Google needs two things only the Google Cloud
# console can give, and the two ways a paste goes wrong there are a client ID
# Google does not know and a callback address that was not added. Without this
# check both of those surface AFTER the switch is on, as Google's own error
# page in front of a family member. With it they surface at the keyboard,
# before a byte is written.
#
# HOW. Google's authorize endpoint answers a bad request with a 302 to its
# error page, and the reason rides in the authError parameter, base64url.
# MEASURED 2026-11-30 from a cloud runner: an unknown client ID decodes to
# "invalid_client ... The OAuth client was not found." redirect_uri_mismatch
# is read the same way from the same parameter (by format; it could not be
# provoked without a real client ID).
#
# PRINTS ONE WORD and always exits 0, so the caller decides:
#   ok                     Google took the request (no error redirect)
#   invalid_client         Google does not know this client ID
#   redirect_uri_mismatch  the callback address is not on the client
#   unknown                Google could not be asked, or said something else.
#                          Unknown is never read as ok and never as off.
#
#   sh google_redirect_check.sh <client-id> <callback-url>
# =============================================================================
set -u

CID="${1:-}"
CB="${2:-}"
[ -n "$CID" ] && [ -n "$CB" ] || { echo unknown; exit 0; }

CURL=$(command -v curl 2>/dev/null || true)
[ -n "$CURL" ] || { echo unknown; exit 0; }

# --data-urlencode with -G keeps the two values out of a hand-built query.
HDRS=$("$CURL" -sS -G -o /dev/null -D - --max-time 15 \
  --data-urlencode "client_id=$CID" \
  --data-urlencode "redirect_uri=$CB" \
  --data-urlencode "response_type=code" \
  --data-urlencode "scope=openid email profile" \
  "https://accounts.google.com/o/oauth2/v2/auth" 2>/dev/null | tr -d '\r') || HDRS=""

STATUS=$(printf '%s\n' "$HDRS" | sed -n '1s/^HTTP[^ ]* \([0-9][0-9][0-9]\).*/\1/p')
LOC=$(printf '%s\n' "$HDRS" | sed -n 's/^[Ll]ocation: *//p' | head -1)

case "$STATUS" in
  200|302|303) : ;;
  *) echo unknown; exit 0 ;;
esac

case "$LOC" in
  *authError=*) : ;;
  *) echo ok; exit 0 ;;
esac

B64=$(printf '%s' "$LOC" | sed -n 's/.*[?&]authError=\([^&]*\).*/\1/p' | tr '_-' '/+')
# base64url drops its padding; put it back or the decoder refuses the tail.
case $(( ${#B64} % 4 )) in
  2) B64="$B64==" ;;
  3) B64="$B64=" ;;
esac

if command -v base64 >/dev/null 2>&1; then
  TEXT=$(printf '%s' "$B64" | base64 -d 2>/dev/null | tr -cd 'a-zA-Z_ .') || TEXT=""
elif command -v openssl >/dev/null 2>&1; then
  TEXT=$(printf '%s\n' "$B64" | openssl base64 -d -A 2>/dev/null | tr -cd 'a-zA-Z_ .') || TEXT=""
else
  TEXT=""
fi

case "$TEXT" in
  *redirect_uri_mismatch*) echo redirect_uri_mismatch ;;
  *invalid_client*)        echo invalid_client ;;
  *)                       echo unknown ;;
esac
exit 0
