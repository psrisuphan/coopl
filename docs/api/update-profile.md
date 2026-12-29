# Update the profile

Saves the signed-in user's profile. The repository:

1. sends changed [`app_user`](../database/app_user.md) fields with `PATCH`,
2. syncs [`profile_contact`](../database/profile_contact.md) rows when `contacts` is present,
3. reloads the whole profile with [`GET app_user` + `GET profile_contact`](get-profile.md) and returns it.

```http
PATCH /rest/v1/app_user
POST /rest/v1/profile_contact?on_conflict=id
DELETE /rest/v1/profile_contact
```

| | |
|---|---|
| Code | `save()` in `repositories/account/supabaseProfileRepository.ts` |
| Authentication | Required |

## Update `app_user`

### Query parameters

| Name | Value |
|---|---|
| `auth_user_id` | `eq.<auth user ID>` |

When editing, only changed fields are sent; during first-time setup, all filled fields are sent. Omitted fields are preserved, including optional internship and address details. `null` clears a value. The request does not ask for the saved row; the client reloads the profile afterwards (and skips this PATCH when only contacts changed).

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
| `company_address` | Legacy free-text address, not edited directly; cleared when a split address field changes | |
| `company_postcode` | At most 10 characters | |
| `company_address_no`, `company_road`, `company_soi`, `company_subdistrict`, `company_district`, `company_province` | At most 100 characters each | |
| `department`, `job_position` | At most 100 characters | |
| `academic_year`, `semester`, `working_hours` | Up to 4, 20 and 30 characters respectively | |
| `working_days` | At least one day when selected | Null or ascending, unique digits from 0 to 6 |

Sunday is 0 and Saturday is 6. A null schedule and `"12345"` both mean Monday–Friday. No confirmation is needed. Saving `"23456"` selects Tuesday–Saturday. Schedule changes apply to the entire internship and preserve all daily entries.

Editing any of the six split company-address fields clears the legacy free-text `company_address` with `null`. The legacy `supervisor_name`, `supervisor_position` and `advisor_name` columns are no longer read or written by the site; use `profile_contact`.

The site removes spaces around text before saving.

## Sync `profile_contact`

When the save details include `contacts`, the repository:

1. trims every contact field and drops contacts whose eight text fields are all empty,
2. sends each remaining contact with `POST /rest/v1/profile_contact?on_conflict=id` (upsert by `id`),
3. deletes the user's contacts that are not in the new list with `DELETE /rest/v1/profile_contact` filtered by `auth_user_id` and `id=not.in.(<ids>)`, or deletes every contact of the user when the list is empty.

Each contact row contains `id`, `auth_user_id`, `name`, `position`, `department`, `phone`, `fax`, `email`, `address`, `postcode`, `same_as_company` and `sort_order`. `sort_order` is the position in the list.

| Contact field | Limit |
|---|---|
| `name` | 150 characters |
| `position`, `department` | 100 characters each |
| `phone`, `fax` | 50 characters each |
| `email` | 150 characters |
| `address` | 300 characters |
| `postcode` | 10 characters |

`same_as_company` is a boolean. Contacts are private to their owner through row level security.

## Response

The PATCH request has no response body. After contacts are synced and the profile is reloaded, `save()` returns `200 OK` with the saved profile in the same shape as [Get the profile](get-profile.md), including `contacts`.

## Errors

| Code | Cause |
|---|---|
| `23514` | The dates, working days or a contact field are invalid |
| `42501` | Not signed in, the body contains a column that is not editable, or a contact belongs to another user |
| `PGRST116` | The user has no `app_user` row |
