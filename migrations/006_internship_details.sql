-- Optional details share the existing app_user owner policies.
alter table public.app_user
  add column if not exists company_th text,
  add column if not exists company_en text,
  add column if not exists company_address text,
  add column if not exists company_postcode text,
  add column if not exists department text,
  add column if not exists job_position text,
  add column if not exists supervisor_name text,
  add column if not exists supervisor_position text,
  add column if not exists academic_year text,
  add column if not exists semester text,
  add column if not exists advisor_name text,
  add column if not exists working_hours text;

grant select (
  company_th, company_en, company_address,
  company_postcode, department, job_position,
  supervisor_name, supervisor_position, academic_year,
  semester, advisor_name, working_hours
) on public.app_user to authenticated;
grant update (
  company_th, company_en, company_address,
  company_postcode, department, job_position,
  supervisor_name, supervisor_position, academic_year,
  semester, advisor_name, working_hours
) on public.app_user to authenticated;
