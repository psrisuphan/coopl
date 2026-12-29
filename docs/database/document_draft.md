# document_draft

[Migration 010](../../migrations/010_document_drafts.sql) stores one synced draft per Supabase Auth user and document. The primary key is `(auth_user_id, document_id)`. A null `draft` keeps the revision after deletion.

## Columns

| Column | Type | Null | Default | Description |
|---|---|---|---|---|
| `auth_user_id` | `uuid` | No | | Owner; refers to `auth.users.id` with cascading deletion |
| `document_id` | `text` | No | | One of `pt01` through `pt09` |
| `revision` | `integer` | No | `1` | Compare-and-set version, greater than zero |
| `draft` | `jsonb` | Yes | | Saved ink and field values, or null after deletion |

## Constraints

| Constraint | Rule |
|---|---|
| Primary key | `(auth_user_id, document_id)` |
| Foreign key | `auth_user_id` → `auth.users (id)`; drafts are deleted with their user |
| Check | `document_id` is one of `pt01` through `pt09` |
| Check | `revision` is greater than zero |
| Check | A non-null draft has only `ink` (`black` or `blue`) and string `values`, with no nested values or attachments, and is at most 512 KiB |

## Access

Only authenticated owners can select, insert and update their rows. Updates set `draft` and `revision` with the expected revision in the filter. A stale device sees no updated row and reloads the newer revision instead of overwriting it. Deleted drafts stay as null rows so a stale device cannot recreate them. Guests and browser-only drafts stay in the browser.
