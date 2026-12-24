-- Coop Daily Log — enable Row Level Security on app tables
-- Run after 001_init.sql, 002_user_profile.sql and 003_remove_sharing.sql
-- in Supabase Dashboard -> SQL Editor. Safe to run more than once.
--
-- The app connects server-side with the table owner (postgres) role, which
-- bypasses RLS unless FORCE ROW LEVEL SECURITY is set. Enabling RLS with no
-- policies closes the public PostgREST (anon / authenticated) API surface:
-- those roles get no access to app_user or day_entry.

alter table app_user enable row level security;
alter table day_entry enable row level security;
