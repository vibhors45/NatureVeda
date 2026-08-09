-- NatureVeda: user activity history table.
-- Run this once in your Supabase project's SQL Editor (Dashboard >
-- SQL Editor > New Query), after you've created your project.
--
-- One table covers all four save-able features (plant scans, symptom
-- checks, report scans, dosha assessments) via a `feature_type` column,
-- rather than four separate tables -- simpler to query for a combined
-- "recent activity" history view, and easy to extend later.

create table if not exists public.user_history (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references auth.users(id) on delete cascade,
  feature_type text not null check (
    feature_type in ('plant_scan', 'symptom_check', 'report_scan', 'dosha_assessment')
  ),
  summary text not null,       -- short human-readable line, e.g. "Identified: Tulsi"
  data jsonb not null,         -- full result payload, for a future detail view
  created_at timestamptz not null default now()
);

-- Index for the common query pattern: "this user's history, most recent first"
create index if not exists user_history_user_id_created_at_idx
  on public.user_history (user_id, created_at desc);

-- Row Level Security: every user can only ever see/insert/delete their OWN
-- rows. Without this, any signed-in user could read everyone else's scan
-- and symptom history via the public API -- RLS is what actually enforces
-- privacy here, not just app-side filtering.
alter table public.user_history enable row level security;

create policy "Users can view their own history"
  on public.user_history for select
  using (auth.uid() = user_id);

create policy "Users can insert their own history"
  on public.user_history for insert
  with check (auth.uid() = user_id);

create policy "Users can delete their own history"
  on public.user_history for delete
  using (auth.uid() = user_id);
