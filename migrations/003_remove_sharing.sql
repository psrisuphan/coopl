-- Coop Daily Log — remove calendar sharing
-- Run after 001_init.sql and 002_user_profile.sql in Supabase Dashboard -> SQL Editor.
-- Safe to run more than once.

drop table if exists share_recipient;
alter table app_user drop column if exists share_enabled;
