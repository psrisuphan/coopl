-- Coop Daily Log — initial schema
-- Run this in Supabase Dashboard -> SQL Editor -> New query.

create table if not exists app_user (
  id uuid primary key default gen_random_uuid(),
  google_sub text unique not null,
  email text unique not null,
  name text,
  share_enabled boolean not null default false,
  created_at timestamptz not null default now()
);

create table if not exists day_entry (
  id uuid primary key default gen_random_uuid(),
  user_id uuid not null references app_user(id) on delete cascade,
  entry_date date not null,
  status text not null check (status in ('working', 'leave', 'public_holiday')),
  note text not null default '',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  unique (user_id, entry_date)
);

create table if not exists share_recipient (
  owner_id uuid not null references app_user(id) on delete cascade,
  viewer_id uuid not null references app_user(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (owner_id, viewer_id),
  check (owner_id <> viewer_id)
);

create index if not exists share_recipient_viewer_idx
  on share_recipient (viewer_id);

-- Keep updated_at current on every day_entry update.
create or replace function day_entry_touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists day_entry_touch_updated_at_trigger on day_entry;
create trigger day_entry_touch_updated_at_trigger
before update on day_entry
for each row execute function day_entry_touch_updated_at();
