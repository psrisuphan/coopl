# Update the profile

Saves the signed-in user's profile in [`app_user`](../database/app_user.md) and returns the result.

```http
PATCH /rest/v1/app_user
```

| | |
|---|---|
| Code | `save()` in `repositories/account/supabaseProfileRepository.ts` |
| Authentication | Required |

## Query parameters

| Name | Value |
|---|---|
| `auth_user_id` | `eq.<auth user ID>` |
| `select` | The same columns as [Get the profile](get-profile.md) |

The header `Prefer: return=representation` asks for the saved row.

## Request

Only changed fields are sent. Omitted fields are preserved, including optional internship and address details. `null` clears a value.

```json
{
  "internship_start": "2026-11-02",
  "internship_end": "2027-03-05",
  "prefix_th": null,
  "first_name_th": "สมชาย",
  "last_name_th": "ใจดี",
  "student_id": "6512345678"
}
```

| Field | Checked by the site | Checked by the database |
|---|---|---|
| `internship_start`, `internship_end` | Both required; the end is not before the start | The end is not before the start |
| `prefix_th`, `student_id` | At most 30 characters | |
| `first_name_th`, `last_name_th` | At most 100 characters | |
| `company_th`, `company_en` | At most 200 characters | |
| `company_address`, `company_postcode` | Up to 500 and 10 characters respectively | |
| `company_address_no`, `company_road`, `company_soi`, `company_subdistrict`, `company_district`, `company_province` | At most 100 characters each | |
| `department`, `job_position`, `supervisor_position` | At most 100 characters | |
| `supervisor_name`, `advisor_name` | At most 150 characters | |
| `academic_year`, `semester`, `working_hours` | Up to 4, 20 and 30 characters respectively | |
| `working_days` | At least one day when selected | Null or ascending, unique digits from 0 to 6 |

Sunday is 0 and Saturday is 6. A null schedule and `"12345"` both mean Monday–Friday. No confirmation is needed. Saving `"23456"` selects Tuesday–Saturday. Schedule changes apply to the entire internship and preserve all daily entries.

The site removes spaces around text before saving.

## Response

`200 OK` with the saved profile, in the same shape as [Get the profile](get-profile.md).

## Errors

| Code | Cause |
|---|---|
| `23514` | The dates or working days are invalid |
| `42501` | Not signed in, or the body contains a column that is not editable |
| `PGRST116` | The user has no row |
