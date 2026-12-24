# `app_user`

One row per user: the linked Google account and the internship profile.

## Columns

| Column | Type | Null | Default | Description |
|---|---|---|---|---|
| `id` | `uuid` | No | `gen_random_uuid()` | Primary key. Owner of the user's day entries |
| `google_sub` | `text` | No | | Google's permanent ID for the account |
| `email` | `text` | No | | Email address from Google |
| `name` | `text` | Yes | | Display name from Google |
| `created_at` | `timestamptz` | No | `now()` | When the row was created |
| `prefix_th` | `text` | Yes | | Thai name prefix, such as นาย |
| `first_name_th` | `text` | Yes | | Thai first name |
| `last_name_th` | `text` | Yes | | Thai last name |
| `student_id` | `text` | Yes | | Student ID |
| `internship_start` | `date` | Yes | | First day of the internship |
| `internship_end` | `date` | Yes | | Last day of the internship |
| `auth_user_id` | `uuid` | Yes | | The Supabase Auth user. Null until the user signs in to this site |

The site treats a profile as complete when both internship dates are set.

## Constraints

| Constraint | Rule |
|---|---|
| Primary key | `id` |
| Unique | `google_sub` |
| Unique | `email` |
| Unique | `auth_user_id` |
| Foreign key | `auth_user_id` → `auth.users (id)`, set to null when the auth user is deleted |
| Check | `internship_start` is not after `internship_end` |

## Access

| Operation | `authenticated` | `anon` |
|---|---|---|
| Select | Own row, every column except `google_sub` and `created_at` | No |
| Insert | No; use [`ensure_app_user`](../api/ensure-app-user.md) | No |
| Update | Own row, only the profile columns below | No |
| Delete | No | No |

Editable columns: `prefix_th`, `first_name_th`, `last_name_th`, `student_id`, `internship_start` and `internship_end`.

Policies: `app_user_select_own` and `app_user_update_own`, both requiring `auth_user_id = auth.uid()`.

## Used by

- [Create or link the user](../api/ensure-app-user.md)
- [Get the profile](../api/get-profile.md)
- [Update the profile](../api/update-profile.md)
