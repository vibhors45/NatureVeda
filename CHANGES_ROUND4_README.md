# NatureVeda — Working Sign-In + Database Storage

```
cd ~
cp -r naturveda-round4-update/* NatureVeda/
cd NatureVeda
git status
git add .
git commit -m "Wire sign-in to real Supabase project, save history to database"
git push
```

## What I built (code side — done)

1. **`supabase/schema.sql`** — new `user_history` table that stores every
   plant scan, symptom check, report scan, and dosha assessment result for
   signed-in users. Includes Row Level Security so each user can only ever
   see/insert/delete their own rows (enforced at the database level, not
   just in app code).
2. **`lib/supabaseClient.js`** — added `saveHistory()` and `getHistory()`.
   Saving is fire-and-forget: if it fails or no one's signed in, it never
   breaks the actual feature.
3. **Wired into all 4 features** — Plant Scanner, Symptom Checker, Report
   Scanner, and Dosha Assessment now save a result summary + full data to
   your database automatically, the moment a signed-in user gets a result.
   I checked each backend endpoint's actual response shape in the code
   before wiring this (not guessing), so the saved summaries are accurate.
4. **Dashboard rebuilt** — new "History" tab shows your real saved
   activity, most recent first, with a proper signed-out state and a
   proper empty state (no fake data).

## What you need to do (5-10 minutes, all free)

### 1. Get your anon/public API key
You shared your project URL (`https://tybsdqemkzwrawqcghmv.supabase.co`)
but not the key yet. In your Supabase dashboard:
**Project Settings → API → Project API keys → copy the "anon public" key.**
(Never share the "service_role" key anywhere public — that one's meant to
stay server-side only.)

### 2. Add environment variables

Create `apps/web/.env.local` (this file is gitignored — it won't get
pushed to GitHub):
```
NEXT_PUBLIC_SUPABASE_URL=https://tybsdqemkzwrawqcghmv.supabase.co
NEXT_PUBLIC_SUPABASE_ANON_KEY=<paste your anon key here>
```

Create `server/.env` (copy from `server/.env.example` and fill in):
```
SUPABASE_URL=https://tybsdqemkzwrawqcghmv.supabase.co
SUPABASE_ANON_KEY=<same anon key>
SUPABASE_SERVICE_ROLE_KEY=<from the same API settings page>
```

**Also add these to your Render and Vercel dashboards** as environment
variables (Render: your service → Environment tab; Vercel: your project →
Settings → Environment Variables) so the *deployed* site has them too, not
just your local machine.

### 3. Run the database schema
Supabase Dashboard → **SQL Editor → New Query** → paste the entire
contents of `supabase/schema.sql` → Run. This creates the `user_history`
table with the correct security policies.

### 4. Fix the "Unsupported provider" error (enable Google sign-in)
That error means Google sign-in was attempted before being turned on.
Two things needed, both free:
- **Supabase side:** Dashboard → Authentication → Providers → find Google
  → toggle it on.
- **Google side:** it needs a free OAuth Client ID/Secret from Google
  Cloud Console (Console → APIs & Services → Credentials → Create OAuth
  client ID → Web application). This is unrelated to and separate from
  the Google Places billing requirement from earlier — OAuth sign-in
  credentials are free with no billing account needed. Set the authorized
  redirect URI to the callback URL Supabase shows you on that same
  Providers page, paste the Client ID/Secret into Supabase, save.
- Email sign-in works immediately with zero extra setup, if you want to
  test sign-in right away without doing the Google OAuth steps.

### 5. Redeploy
Once env vars are set on Render + Vercel, trigger a redeploy (or just push
any commit — both auto-deploy on push anyway).

## After that, test end-to-end
1. Sign up with email on `/signin`
2. Do a symptom check or plant scan
3. Go to `/dashboard` → History tab → your result should be there
4. Try Google sign-in once you've completed step 4 above
