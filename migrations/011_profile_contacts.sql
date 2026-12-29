-- Coopl 011. Run after 010 in the Supabase SQL Editor.
begin;

-- People who sign or give information on documents. The old single
-- supervisor and advisor columns stay for rollback and older data.
create table if not exists public.profile_contact (
  id uuid primary key default gen_random_uuid(),
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  name text not null default '' check (char_length(name) <= 150),
  position text not null default '' check (char_length(position) <= 100),
  department text not null default '' check (char_length(department) <= 100),
  phone text not null default '' check (char_length(phone) <= 50),
  fax text not null default '' check (char_length(fax) <= 50),
  email text not null default '' check (char_length(email) <= 150),
  address text not null default '' check (char_length(address) <= 300),
  postcode text not null default '' check (char_length(postcode) <= 10),
  same_as_company boolean not null default false,
  sort_order integer not null default 0 check (sort_order >= 0),
  created_at timestamptz not null default now()
);

create index if not exists profile_contact_owner_idx
  on public.profile_contact (auth_user_id, sort_order, created_at);

alter table public.profile_contact enable row level security;
revoke all on public.profile_contact from public, anon, authenticated;
grant select, insert, update, delete on public.profile_contact to authenticated;

drop policy if exists profile_contact_own on public.profile_contact;
create policy profile_contact_own on public.profile_contact
  for all to authenticated
  using (auth_user_id = (select auth.uid()))
  with check (auth_user_id = (select auth.uid()));

-- Seed the list once from the old single supervisor and advisor fields.
insert into public.profile_contact (auth_user_id, name, position, sort_order)
select u.auth_user_id, v.name, v.position, v.sort_order
from public.app_user u
cross join lateral (
  values
    (coalesce(u.supervisor_name, ''), coalesce(u.supervisor_position, ''), 0),
    (coalesce(u.advisor_name, ''), '', 1)
) as v(name, position, sort_order)
where u.auth_user_id is not null
  and (nullif(btrim(v.name), '') is not null or nullif(btrim(v.position), '') is not null)
  and not exists (
    select 1 from public.profile_contact c where c.auth_user_id = u.auth_user_id
  );

notify pgrst, 'reload schema';
commit;
