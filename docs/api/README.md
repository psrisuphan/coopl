# API

coopl has no server of its own. These are the requests its front end makes to Supabase, through `@supabase/supabase-js`.

| Operation | Request |
|---|---|
| [Sign in with Google](sign-in.md) | `GET /auth/v1/authorize` |
| [Sign out](sign-out.md) | `POST /auth/v1/logout` |
| [Create or link the user](ensure-app-user.md) | `POST /rest/v1/rpc/ensure_app_user` |
| [Get the profile](get-profile.md) | `GET /rest/v1/app_user` and `GET /rest/v1/profile_contact` |
| [Update the profile](update-profile.md) | `PATCH /rest/v1/app_user` then syncs profile contacts |
| [Sync profile contacts](profile-contacts.md) | `GET`, `POST` and `DELETE /rest/v1/profile_contact` |
| [List entries](list-entries.md) | `GET /rest/v1/day_entry` |
| [Save an entry](save-entry.md) | `POST /rest/v1/day_entry` |
| [Sync document drafts](document-drafts.md) | `GET`, `POST` and `PATCH /rest/v1/document_draft` |
| [Sync submission tracking](document-submissions.md) | `GET` and `POST /rest/v1/document_submission` |
| [Delete an entry](delete-entry.md) | `DELETE /rest/v1/day_entry` |

The browser generates documents locally.

## Base URL

```text
https://<project-ref>.supabase.co
```

## Headers

The client library adds these to every `/rest/v1` request:

| Header | Value |
|---|---|
| `apikey` | The publishable key. It identifies the project and grants no access by itself |
| `Authorization` | `Bearer <access token>` of the signed-in user |
| `Content-Type` | `application/json`, when there is a body |

## Data formats

- Dates are `YYYY-MM-DD`.
- IDs are UUIDs.
- Profile updates can include optional internship details after migration 006. Omitted fields stay unchanged.
- Migration 007 adds `working_days`. A null schedule uses Monday–Friday automatically.
- Migration 008 adds optional structured address fields and daily shift times and issues.
- Migration 009 adds synced submission tracking keyed by Auth user and document.
- Migration 010 adds synced document drafts keyed by Auth user and document.
- Migration 011 adds owner-only profile contacts and replaces the old single supervisor and advisor fields. The site reads and writes contacts as `profile_contact`, not as columns of `app_user`.
- An empty optional profile text field (except the schedule) is `null` in the database and an empty string in the front end. Contact text fields are empty strings.

## Errors

Failed `/rest/v1` requests return JSON:

```json
{
  "code": "42501",
  "message": "permission denied for table app_user",
  "details": null,
  "hint": null
}
```

| Code | Meaning |
|---|---|
| `42501` | Not signed in, or not allowed |
| `23505` | A unique value already exists |
| `23514` | A value breaks a check constraint |
| `PGRST116` | One row was expected, but none matched |
| `PGRST202` | The function does not exist; a migration is missing |

A request for another user's rows usually succeeds and returns nothing, because row level security hides them.

Repositories throw every error. Handlers and controllers log it, and the view shows the user a message.
