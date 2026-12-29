# document_submission

[Migration 009](../../migrations/009_document_submissions.sql) stores one tracker row per Supabase Auth user and document. The primary key is `(auth_user_id, document_id)`. PT-02 has one status across export periods.

## Columns

| Column | Type | Meaning |
|---|---|---|
| `auth_user_id` | uuid | References `auth.users.id` with cascading deletion. Matches the existing browser tracker key. |
| `document_id` | text | One of `pt01` through `pt09`. |
| `status` | text | `pending` (default), `editing`, `signature`, or `submitted`. |
| `deadline` | date | Optional calendar day, null when cleared. |

## Access

Only authenticated owners can select, insert and update their rows. Resetting a document writes pending with a null deadline. Keeping that row prevents a stale device from reimporting a previous value. No document text, drafts, attachments or PDFs are stored here.
