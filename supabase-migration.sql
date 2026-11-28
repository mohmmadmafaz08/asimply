-- Supabase SQL migration: create waitlist table
-- Run this in Supabase SQL Editor (Dashboard → SQL Editor → New Query)

create table if not exists waitlist (
  id            uuid primary key default gen_random_uuid(),
  entry         text not null,
  type          text not null check (type in ('email', 'domain')),
  created_at    timestamptz not null default now(),
  notified_owner      boolean default false,
  welcome_email_sent  boolean default false,
  email_error         text,
  last_follow_up_at   timestamptz,
  follow_up_count     integer default 0
);

-- Unique constraint to prevent duplicate entries
create unique index if not exists waitlist_entry_unique on waitlist (lower(entry));

-- Index for fast lookups
create index if not exists waitlist_created_at_idx on waitlist (created_at desc);

-- Enable Row Level Security
alter table waitlist enable row level security;

-- Policy: allow insert from service role only (anon cannot insert — API uses service key)
-- The service-role key (SUPABASE_SERVICE_KEY) bypasses RLS automatically.
-- If you want to allow direct inserts with the anon key (not recommended), add:
-- create policy "allow_insert" on waitlist for insert with check (true);

-- Policy: deny all direct access from browser (service role bypasses RLS)
create policy "no_direct_browser_access" on waitlist
  for all
  using (false);
