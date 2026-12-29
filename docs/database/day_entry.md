# `day_entry`

The daily log: one row per user and day. A day without a row has not been recorded.

## Columns

| Column | Type | Null | Default | Description |
|---|---|---|---|---|
| `id` | `uuid` | No | `gen_random_uuid()` | Primary key |
| `user_id` | `uuid` | No | | Owner; refers to `app_user.id` |
| `entry_date` | `date` | No | | The day being recorded |
| `status` | `text` | No | | See below |
| `note` | `text` | No | `''` | What the user did. May contain line breaks |
| `created_at` | `timestamptz` | No | `now()` | When the row was created |
| `updated_at` | `timestamptz` | No | `now()` | When the row last changed; set by a trigger |
| `start_time` | `time without time zone` | Yes | | Local shift start |
| `end_time` | `time without time zone` | Yes | | Local shift end. An earlier time means the next day |
| `issues` | `text` | Yes | | Problems and solutions for PT-02 |

### Status

| Value | Meaning | Shown as |
|---|---|---|
| `working` | Worked | ทำงาน |
| `leave` | Sick or personal leave | ลา |
| `public_holiday` | Public holiday | วันหยุดราชการ |

Weekends and calendar holidays are not stored as rows. The site works them out from the date and `holidays.json`, and a recorded entry takes precedence. A user can still explicitly save an entry with status `public_holiday`.

## Constraints

| Constraint | Rule |
|---|---|
| Primary key | `id` |
| Unique | `(user_id, entry_date)`; also the index used to list a user's entries |
| Foreign key | `user_id` → `app_user (id)`; entries are deleted with their user |
| Check | `status` is one of the values above |

## Triggers

`day_entry_touch_updated_at_trigger` sets `updated_at` to the current time before every update.

## Access

| Operation | `authenticated` | `anon` |
|---|---|---|
| Select | Own rows | No |
| Insert | Own rows | No |
| Update | Own rows; cannot be given to another user | No |
| Delete | Own rows, permanently | No |

Policy: `day_entry_own`, which requires `user_id` to belong to the `app_user` whose `auth_user_id` is `auth.uid()`.

## Used by

- [List entries](../api/list-entries.md)
- [Save an entry](../api/save-entry.md)
- [Delete an entry](../api/delete-entry.md)
