# NatureVeda — Sign-In Responsive Fix + Nearby Stores

Same drill as last time: extract these files directly into your project
root (matching folder structure), then commit and push.

```
cp -r naturveda-round2-update/* ~/NatureVeda/
cd ~/NatureVeda
git status
git add .
git commit -m "Fix sign-in mobile overflow, add nearby stores feature"
git push
```

---

## 1. Sign-in button responsive fix (`apps/web/pages/signin.js`)

**Root cause found:** the sign-in card and the "Continue with Google" button
both used `width: 100%` combined with horizontal padding, but no
`box-sizing: border-box`. On mobile, the browser's default box model adds
padding *on top of* the 100% width instead of inside it — so the card
rendered wider than the screen, causing horizontal overflow/cutoff. That's
almost certainly what looked "not responsive."

Fixed by adding `boxSizing: "border-box"` to the card, the Google button,
and the primary button (defensively, for consistency). Also added a small
mobile breakpoint (under 420px) that tightens the card's padding for a
cleaner fit on small phones.

## 2. Nearby Stores (`apps/web/pages/nearby-stores.js`)

You asked to keep this free — so instead of Google Places (which needs a
billing-enabled Google Cloud account even on the free tier), this uses:

- **Browser Geolocation API** — built into every browser, free, asks
  permission the standard way.
- **OpenStreetMap's Overpass API** — a free, public, no-API-key map data
  service. Searches a 5km radius for pharmacies, herbalist/Ayurvedic shops,
  and alternative-medicine locations tagged by the OSM community.

**Gated behind sign-in**, as you specified — checks Supabase auth state
via a new `getCurrentUser()` helper added to `supabaseClient.js`, and
reactively updates if the user signs in/out while on the page (via
`onAuthStateChange`). If Supabase isn't configured yet in your environment,
the page shows unlocked with a note, rather than hard-blocking you during
development.

**Honest framing in the UI** (matches what you asked for): results are
labeled as "commonly available nearby options based on open map data — not
a confirmation that any specific product is currently in stock." No fake
inventory promise.

Linked in from the existing "Also Available As" market-brand sections on
both Symptom Checker and Report Scanner, so a user goes remedy →
nearby-store search naturally.

### What I could verify vs. couldn't

- **Verified:** the exact fetch pattern (`POST` with
  `"data=" + encodeURIComponent(query)`) matches OpenStreetMap's own
  official documented browser example (their wiki shows this exact
  snippet run directly from a browser console). All files pass a syntax
  bundle check via esbuild.
- **Could not verify directly:** my sandbox's network egress only allows a
  fixed list of domains and blocked `overpass-api.de` outright
  (`403 host_not_allowed`) when I tried to test the live call myself. This
  is a restriction of my own testing environment only — your users' actual
  browsers won't be affected, since the request runs client-side on their
  device, not through my sandbox or your Render backend. Please do test
  this live once deployed (click "Find Nearby Stores" while signed in) and
  let me know if anything doesn't come back as expected — happy to debug
  further with real output.

### Known limitations, stated honestly

- OSM coverage is real but naturally less complete than Google's
  commercial index in some areas — a legitimate trade-off for staying
  free.
- Overpass's public instance is shared infrastructure with rate limits;
  fine for a training project, not built for high production traffic.
- No distance sorting beyond straight-line (haversine) distance — doesn't
  account for actual road routes.
