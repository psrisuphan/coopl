-- Coop Daily Log — let the static site (coopl) sign in with Supabase Auth
-- Run after 001–004 in Supabase Dashboard -> SQL Editor.
-- Safe to run more than once, and only adds things: the Streamlit app keeps
-- working because it connects as the table owner, which bypasses RLS.
--
-- The browser talks to these tables directly, so what is granted here is the
-- only thing that keeps one user's data away from another.

begin;

-- ---------------------------------------------------------------------------
-- Link each app user to a Supabase Auth user. app_user.id stays the same, so
-- existing day entries keep their owner.
-- ---------------------------------------------------------------------------
alter table public.app_user
  add column if not exists auth_user_id uuid unique
  references auth.users (id) on delete set null;

-- Called by the site after signing in. It finds the caller's row by Google
-- account, or creates it. Nothing is accepted from the browser: the Google id
-- comes from auth.identities, which only Supabase Auth can write.
create or replace function public.ensure_app_user()
returns void
language plpgsql
security definer
set search_path = ''
as $$
declare
  caller uuid := auth.uid();
  google record;
begin
  select
    identity.provider_id as sub,
    identity.identity_data ->> 'email' as email,
    coalesce(
      identity.identity_data ->> 'full_name',
      identity.identity_data ->> 'name'
    ) as name
  into google
  from auth.identities as identity
  where identity.user_id = caller
    and identity.provider = 'google';

  if not found then
    raise exception 'sign in with Google first' using errcode = '42501';
  end if;

  insert into public.app_user as existing (google_sub, email, name, auth_user_id)
  values (google.sub, google.email, google.name, caller)
  on conflict (google_sub) do update
    set email = excluded.email,
        name = coalesce(nullif(excluded.name, ''), existing.name),
        auth_user_id = excluded.auth_user_id
    where existing.auth_user_id is null
       or existing.auth_user_id = excluded.auth_user_id;

  if not found then
    raise exception 'this Google account is linked to another sign-in'
      using errcode = '42501';
  end if;
end;
$$;

revoke all on function public.ensure_app_user() from public, anon, authenticated;
grant execute on function public.ensure_app_user() to authenticated;

-- ---------------------------------------------------------------------------
-- Privileges. Start from nothing: a column grant does not take away a
-- table-wide grant that is already there.
-- ---------------------------------------------------------------------------
revoke all on public.app_user, public.day_entry from public, anon, authenticated;

grant select (
  id, auth_user_id, email, name, prefix_th, first_name_th, last_name_th,
  student_id, internship_start, internship_end
) on public.app_user to authenticated;

grant update (
  prefix_th, first_name_th, last_name_th, student_id,
  internship_start, internship_end
) on public.app_user to authenticated;

grant select, insert, update, delete on public.day_entry to authenticated;

-- ---------------------------------------------------------------------------
-- Row level security: everyone sees and changes only their own rows.
-- ---------------------------------------------------------------------------
alter table public.app_user enable row level security;
alter table public.day_entry enable row level security;

drop policy if exists app_user_select_own on public.app_user;
create policy app_user_select_own on public.app_user
  for select to authenticated
  using (auth_user_id = (select auth.uid()));

drop policy if exists app_user_update_own on public.app_user;
create policy app_user_update_own on public.app_user
  for update to authenticated
  using (auth_user_id = (select auth.uid()))
  with check (auth_user_id = (select auth.uid()));

-- day_entry.user_id is app_user.id, not the auth user id.
drop policy if exists day_entry_own on public.day_entry;
create policy day_entry_own on public.day_entry
  for all to authenticated
  using (
    user_id in (
      select id from public.app_user where auth_user_id = (select auth.uid())
    )
  )
  with check (
    user_id in (
      select id from public.app_user where auth_user_id = (select auth.uid())
    )
  );

commit;
