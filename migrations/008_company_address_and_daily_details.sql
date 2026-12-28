-- Coopl 008. Run after 007_working_days.sql in the Supabase SQL Editor.
begin;

-- PT-04. Retain company_address for free-text forms and reuse company_postcode.
alter table public.app_user
  add column if not exists company_address_no text,
  add column if not exists company_road text,
  add column if not exists company_soi text,
  add column if not exists company_subdistrict text,
  add column if not exists company_district text,
  add column if not exists company_province text;

-- app_user has column-specific grants. Keep the owner policies from 005.
grant select (
  company_address_no, company_road, company_soi,
  company_subdistrict, company_district, company_province
), update (
  company_address_no, company_road, company_soi,
  company_subdistrict, company_district, company_province
) on public.app_user to authenticated;

-- PT-02. Both local times are optional. An earlier end means the next day.
-- NULL times allow the existing profile default for working days.
-- issues holds the combined problems and solutions text.
-- day_entry already has table-level grants and owner-only RLS from 005.
alter table public.day_entry
  add column if not exists start_time time without time zone,
  add column if not exists end_time time without time zone,
  add column if not exists issues text;

notify pgrst, 'reload schema';
commit;
