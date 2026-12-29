# `profile_contact`

People who sign or give information on the internship documents. Replaces the old single supervisor and advisor fields; the migration copies those values here once.

## Columns

| Column | Type | Null | Default | Description |
|---|---|---|---|---|
| `id` | `uuid` | No | `gen_random_uuid()` | Primary key |
| `auth_user_id` | `uuid` | No | | Owner, from Supabase Auth |
| `name` | `text` | No | `''` | Full name |
| `position` | `text` | No | `''` | Job title |
| `department` | `text` | No | `''` | Department or team |
| `phone` | `text` | No | `''` | Telephone |
| `fax` | `text` | No | `''` | Fax |
| `email` | `text` | No | `''` | E-mail |
| `address` | `text` | No | `''` | Address or contact location |
| `postcode` | `text` | No | `''` | Postal code |
| `same_as_company` | `boolean` | No | `false` | Use the profile's company address for this person |
| `sort_order` | `integer` | No | `0` | Order in the profile list |
| `created_at` | `timestamptz` | No | `now()` | When the contact was added |

## Constraints

| Constraint | Rule |
|---|---|
| Primary key | `id` |
| Foreign key | `auth_user_id` → `auth.users (id)`, deleted with the auth user |
| Check | Field lengths match the profile form limits |
| Check | `sort_order` is zero or greater |

## Access

| Operation | `authenticated` | `anon` |
|---|---|---|
| Select | Own rows | No |
| Insert | Own rows | No |
| Update | Own rows | No |
| Delete | Own rows | No |

Ownership is checked with row level security against `auth.uid()`. A signed-in user cannot read, change or reassign another user's contacts.

## Used by

- [Get the profile](../api/get-profile.md)
- [Sync profile contacts](../api/profile-contacts.md)
- [Update the profile](../api/update-profile.md)
