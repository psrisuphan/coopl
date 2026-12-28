-- One recurring schedule per student. NULL keeps the unconfirmed Monday-Friday default.
-- Weekdays are sorted digits, Sunday 0 through Saturday 6 (e.g. 23456 = Tue-Sat).
alter table public.app_user
  add column if not exists working_days text
    constraint app_user_working_days_check
    check (working_days <> '' and working_days ~ '^0?1?2?3?4?5?6?$');

-- Existing app_user policies restrict both operations to the signed-in owner.
grant select (working_days), update (working_days) on public.app_user to authenticated;
