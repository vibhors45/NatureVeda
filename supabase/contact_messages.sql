-- Run once in Supabase -> SQL Editor. Stores contact-form messages.
create table if not exists public.contact_messages (
  id uuid primary key default gen_random_uuid(),
  name text not null,
  email text not null,
  subject text not null,
  message text not null,
  created_at timestamptz not null default now()
);

alter table public.contact_messages enable row level security;

-- Anyone may submit a message; nobody can read them through the public API
-- (read them in the Supabase dashboard -> Table Editor).
drop policy if exists "anyone can send a message" on public.contact_messages;
create policy "anyone can send a message"
  on public.contact_messages for insert
  to anon, authenticated
  with check (true);
