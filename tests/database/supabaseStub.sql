-- The parts of a Supabase database that the migrations rely on, so the tests can
-- run them on a plain PostgreSQL. Never run this on Supabase.

create role anon nologin;
create role authenticated nologin;
grant usage on schema public to anon, authenticated;
-- Supabase has granted new tables to these roles by default.
alter default privileges in schema public grant all on tables to anon, authenticated;

create schema auth;
grant usage on schema auth to anon, authenticated;

create table auth.users (
  id uuid primary key,
  email text
);

create table auth.identities (
  provider_id text not null,
  user_id uuid not null references auth.users (id) on delete cascade,
  identity_data jsonb not null,
  provider text not null,
  unique (provider_id, provider)
);

create function auth.uid() returns uuid
language sql stable
as $$
  select (current_setting('request.jwt.claims', true)::jsonb ->> 'sub')::uuid
$$;
