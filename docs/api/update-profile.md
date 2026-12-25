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

The site always sends every editable column. `null` clears a value.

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

The site removes spaces around text before saving.

## Response

`200 OK` with the saved profile, in the same shape as [Get the profile](get-profile.md).

## Errors

| Code | Cause |
|---|---|
| `23514` | The end date is before the start date |
| `42501` | Not signed in, or the body contains a column that is not editable |
| `PGRST116` | The user has no row |
