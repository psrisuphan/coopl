-- Coopl 010. Run after 009 in the Supabase SQL Editor.
begin;

-- A null draft retains only the revision after deletion. A stale tab cannot
-- recreate a deleted draft with an old revision or a first-time insert.
create table if not exists public.document_draft (
  auth_user_id uuid not null references auth.users(id) on delete cascade,
  document_id text not null check (document_id in (
    'pt01', 'pt02', 'pt03', 'pt04', 'pt05', 'pt06', 'pt07', 'pt08', 'pt09'
  )),
  revision integer not null default 1 check (revision > 0),
  draft jsonb,
  primary key (auth_user_id, document_id),
  constraint valid_draft check (draft is null or (
    jsonb_typeof(draft) = 'object'
    and draft ?& array['ink', 'values']
    and draft - 'ink' - 'values' = '{}'::jsonb
    and jsonb_typeof(draft->'ink') = 'string'
    and draft->>'ink' in ('black', 'blue')
    and jsonb_typeof(draft->'values') = 'object'
    and not jsonb_path_exists(draft, 'strict $.values.* ? (@.type() != "string")')
    and octet_length(draft::text) <= 524288
  ))
);

alter table public.document_draft enable row level security;
revoke all on public.document_draft from public, anon, authenticated;
grant select, insert, update (draft, revision) on public.document_draft to authenticated;

drop policy if exists document_draft_own on public.document_draft;
create policy document_draft_own on public.document_draft
  for all to authenticated
  using (auth_user_id = (select auth.uid()))
  with check (auth_user_id = (select auth.uid()));

notify pgrst, 'reload schema';
commit;
