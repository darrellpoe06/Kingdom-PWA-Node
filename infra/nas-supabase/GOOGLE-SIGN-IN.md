# Google sign-in on the sovereign stack

**Why this page exists:** 2026-09-11, 11:58am, in a Love Corner meeting, a tap on
"Continue with Google" answered with GoTrue's raw 400 JSON --
`Unsupported provider: provider is not enabled`. On hosted Supabase, Google was
enabled in the **dashboard**, and a dashboard setting is not a file, so it never
travelled with the cutover. Full account: **DR-0361**.

## What was measured on 2026-11-30 (DR-1714)

- The family server holds no Google client ID or secret. `install.sh` seeds
  both empty, and the script below is the only thing that fills them.
- The hosted project holds no Google identity (`auth.identities`: 23 rows, all
  `provider = email`). Nobody ever signed in with Google there, so there may be
  no sign-in client to reuse. Step 1 covers both cases.
- The GitHub runner's road into the NAS is shut (tailnet join fails) and is
  being retired (DR-1360). Nothing on this page uses it.

So the tail is two values only the Google Cloud console can give, typed once on
the NAS over plain SSH. The code half is already on the NAS: it pulls this
repository on its own 15-minute clock.

## Step 1 -- Google Cloud console (the click no channel reaches)

Open <https://console.cloud.google.com/apis/credentials> and open the OAuth 2.0
Client ID of type **Web application** used for poetech.us. If there is none,
**Create credentials -> OAuth client ID -> Web application**, name it
`PoeTech sign-in`. Under **Authorized redirect URIs** add this line exactly:

```
https://poetech.us/sb/auth/v1/callback
```

Keep any existing Supabase-hosted callback that is already listed -- leaving it
costs nothing and removing it is a separate decision. Save, then copy the
**Client ID** (it ends `.apps.googleusercontent.com`) and the **Client
secret** (it starts `GOCSPX-`). Google shows an existing secret only once; if
it is hidden, **Add secret** makes a new one and the old one keeps working.

> Google can take a few minutes to propagate a new redirect URI. If step 2
> proves out but the browser says `redirect_uri_mismatch`, wait five minutes
> and try the sign-in again -- nothing is wrong with the stack.

## Step 2 -- wire it on the NAS

From ConnectBot on the phone, once on the NAS (put the client ID in place of
`CLIENT_ID`; it is not a secret):

```
sudo sh /volume1/PoeTech/repos/Kingdom-PWA-Node/infra/nas-supabase/enable_google_oauth.sh CLIENT_ID
```

From the desktop, the same thing:

```powershell
cd C:\Users\dpoe\Kingdom-PWA-Node
ssh dpoe@192.168.1.26 -t "sudo sh /volume1/PoeTech/repos/Kingdom-PWA-Node/infra/nas-supabase/enable_google_oauth.sh"
```

It asks Google first (DR-1714). If Google does not know the client ID, or the
callback line from step 1 is not on it yet, it says which and changes nothing.
Then it asks for the client secret with typing hidden: never in shell history,
never in any log.

The script rewrites the four `GOOGLE_*` lines in `/volume1/docker/supabase/.env`,
adds `https://poetech.us/**` to the redirect allow-list if it is missing,
restarts `supabase-auth`, and then reads GoTrue's own settings and requires
`"google":true` before it reports success. It refuses a client ID of the wrong
shape and an empty secret, and changes nothing in either case.

> If the repo on the NAS has not pulled this commit yet, services-sync runs on
> a 15-minute cycle. To not wait:
>
> ```powershell
> cd C:\Users\dpoe\Kingdom-PWA-Node
> ssh dpoe@192.168.1.26 -t "cd /volume1/PoeTech/repos/Kingdom-PWA-Node; sudo -n git pull --ff-only"
> ```

## Step 3 -- prove it from the outside

The NAS proving itself is not the same as the family's browser getting in. This
reads the same endpoint the app's own pre-flight guard reads, through the same
same-origin `/sb` door:

```powershell
cd C:\Users\dpoe\Kingdom-PWA-Node
curl.exe -s https://poetech.us/sb/auth/v1/settings
```

Look for `"google":true` in the `external` map. Then sign in for real at
<https://poetech.us/love-corner> -- signed out, "Continue with Google" -- and
confirm the popup closes and leaves you signed in **on the Love Corner page**,
not bounced to the site root. The bounce is what a missing allow-list entry
looks like.

## While Google is off

Nothing is blocked and nobody is locked out. The app asks GoTrue before it
offers the button, so a member reads: *"Google sign-in isn't switched on at
the family server yet. Use your email and password, or your phone number and
PIN."* Those two doors, and the phone-approval code, work today. The family
server sends no email, so no emailed link is offered (DR-0900).

## Turning it back off

```powershell
cd C:\Users\dpoe\Kingdom-PWA-Node
ssh dpoe@192.168.1.26 -t "sudo sed -i 's/^GOOGLE_ENABLED=true/GOOGLE_ENABLED=false/' /volume1/docker/supabase/.env; sudo docker restart supabase-auth"
```

The credentials stay in the file, the provider goes quiet, and the app's guard
starts telling members so again within five minutes (the probe's cache window).
