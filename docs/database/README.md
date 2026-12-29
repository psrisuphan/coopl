# Database

PostgreSQL, hosted by Supabase. The browser connects through the Data API, so permissions in the database are the only thing that separates one user's data from another's.

| Table | Contents |
|---|---|
| [`app_user`](app_user.md) | One row per user, with their profile |
| [`day_entry`](day_entry.md) | One row per recorded day |
| [`document_draft`](document_draft.md) | Optional synced draft per account and document |
| [`document_submission`](document_submission.md) | Status and optional deadline per account and document |
| [`profile_contact`](profile_contact.md) | People who sign or give information on documents |

## Relationships

```mermaid
erDiagram
  AUTH_USERS |o--o| APP_USER : "auth_user_id"
  AUTH_USERS ||--o{ DOCUMENT_DRAFT : "auth_user_id"
  AUTH_USERS ||--o{ DOCUMENT_SUBMISSION : "auth_user_id"
  AUTH_USERS ||--o{ PROFILE_CONTACT : "auth_user_id"
  APP_USER ||--o{ DAY_ENTRY : "user_id"
```

`auth.users` belongs to Supabase Auth. `app_user.id` and `auth.users.id` are different values: `day_entry.user_id` refers to `app_user.id`, never to the ID of the auth user.

## Access model

Requests run as one of two roles:

| Role | Used for | Access |
|---|---|---|
| `anon` | Visitors who have not signed in | None |
| `authenticated` | Signed-in users | Their own rows only |

Two mechanisms work together:

1. **Privileges** decide which operations and columns a role may use.
2. **Row level security** decides which rows. Each policy compares the owner’s Auth ID with `auth.uid()`, the ID in the signed session token.

Supabase may suggest granting access to `anon` when a request is refused. Do not follow that suggestion: being refused is the intended behaviour.

## Migrations

`migrations/` contains the whole structure. Files run in numerical order and can safely be run again.

| File | Change |
|---|---|
| `001_init.sql` | Creates the tables |
| `002_user_profile.sql` | Adds the profile columns |
| `003_remove_sharing.sql` | Removes calendar sharing |
| `004_enable_rls.sql` | Enables row level security |
| `005_supabase_auth.sql` | Links users to Supabase Auth and adds the access rules |
| `006_internship_details.sql` | Adds optional company, supervisor, academic and working hour fields with owner access |
| `007_working_days.sql` | Adds an optional recurring work schedule with owner-only access |
| `008_company_address_and_daily_details.sql` | Adds six PT-04 address fields and optional daily times and issues for PT-02 |
| `009_document_submissions.sql` | Adds owner-only submission tracking across devices |
| `010_document_drafts.sql` | Adds owner-only synced document drafts with revisions |
| `011_profile_contacts.sql` | Adds owner-only profile contacts and copies the old supervisor and advisor |

Never edit a migration that production has already run; add a new file. Apply through 011 before deploying profile contacts.

## Tests

`npm test` applies every migration to an in-process PostgreSQL and checks the access rules as different users. See `tests/database/`.
