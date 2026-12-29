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
| `company_th` | `text` | Yes | | Company name in Thai |
| `company_en` | `text` | Yes | | Company name in English |
| `company_address` | `text` | Yes | | Company address |
| `company_postcode` | `text` | Yes | | Company postal code |
| `department` | `text` | Yes | | Student department at work |
| `job_position` | `text` | Yes | | Student position |
| `supervisor_name` | `text` | Yes | | Legacy workplace supervisor, copied to `profile_contact` |
| `supervisor_position` | `text` | Yes | | Legacy workplace supervisor position, copied to `profile_contact` |
| `academic_year` | `text` | Yes | | Academic year (B.E.) |
| `semester` | `text` | Yes | | Semester |
| `advisor_name` | `text` | Yes | | Legacy university advisor, copied to `profile_contact` |
| `working_hours` | `text` | Yes | | Normal hours, e.g. 08:30-17:30 |
| `working_days` | `text` | Yes | | Confirmed weekday digits, Sunday 0 through Saturday 6. Null uses Monday–Friday |
| `company_address_no` | `text` | Yes | | PT-04 เลขที่ |
| `company_road` | `text` | Yes | | PT-04 ถนน |
| `company_soi` | `text` | Yes | | PT-04 ซอย |
| `company_subdistrict` | `text` | Yes | | PT-04 ตำบล/แขวง |
| `company_district` | `text` | Yes | | PT-04 อำเภอ/เขต |
| `company_province` | `text` | Yes | | PT-04 จังหวัด |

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
| Check | `working_days` is null or a nonempty string of unique weekday digits in ascending order |

## Access

| Operation | `authenticated` | `anon` |
|---|---|---|
| Select | Own row, every column except `google_sub` and `created_at` | No |
| Insert | No; use [`ensure_app_user`](../api/ensure-app-user.md) | No |
| Update | Own row, only the profile columns below | No |
| Delete | No | No |

Editable columns: `prefix_th`, `first_name_th`, `last_name_th`, `student_id`, `internship_start`, `internship_end` and all optional columns from `company_th` through `company_province`. The legacy supervisor and advisor columns still have update grants, but the site no longer reads or writes them; see [`profile_contact`](profile_contact.md).

Policies: `app_user_select_own` and `app_user_update_own`, both requiring `auth_user_id = auth.uid()`.

## Used by

- [Create or link the user](../api/ensure-app-user.md)
- [Get the profile](../api/get-profile.md)
- [Update the profile](../api/update-profile.md)
