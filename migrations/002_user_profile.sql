-- Coop Daily Log — Thai profile details and internship period
-- Run after 001_init.sql in Supabase Dashboard -> SQL Editor -> New query.

alter table app_user add column if not exists prefix_th text;
alter table app_user add column if not exists first_name_th text;
alter table app_user add column if not exists last_name_th text;
alter table app_user add column if not exists student_id text;
alter table app_user add column if not exists internship_start date;
alter table app_user add column if not exists internship_end date;

-- Recreate so this migration is safe to run more than once.
alter table app_user drop constraint if exists app_user_internship_dates_check;
alter table app_user add constraint app_user_internship_dates_check check (
  internship_start is null
  or internship_end is null
  or internship_start <= internship_end
);
