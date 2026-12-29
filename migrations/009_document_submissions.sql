-- Coopl 009. Run after 008 in the Supabase SQL Editor.
begin;

-- The existing tracker uses the Supabase Auth ID as its account key.
-- Keep reset rows (pending, null) so an older device cannot re-import them.
create table if not exists public.document_submission (
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  document_id text not null check (document_id in (
    'pt01', 'pt02', 'pt03', 'pt04', 'pt05', 'pt06', 'pt07', 'pt08', 'pt09'
  )),
  status text not null default 'pending'
    check (status in ('pending', 'editing', 'signature', 'submitted')),
  deadline date,
  primary key (auth_user_id, document_id)
);

alter table public.document_submission enable row level security;
revoke all on public.document_submission from public, anon, authenticated;
grant select, insert, update on public.document_submission to authenticated;

drop policy if exists document_submission_own on public.document_submission;
create policy document_submission_own on public.document_submission
  for all to authenticated
  using (auth_user_id = (select auth.uid()))
  with check (auth_user_id = (select auth.uid()));

notify pgrst, 'reload schema';
commit;
