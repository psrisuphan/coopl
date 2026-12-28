# Get the profile

Returns the profile of the signed-in user from [`app_user`](../database/app_user.md).

```http
GET /rest/v1/app_user
```

| | |
|---|---|
| Code | `load()` in `repositories/account/supabaseProfileRepository.ts` |
| Authentication | Required |

## Query parameters

| Name | Value |
|---|---|
| `select` | `internship_start,internship_end,prefix_th,first_name_th,last_name_th,student_id,company_th,company_en,company_address,company_address_no,company_road,company_soi,company_subdistrict,company_district,company_province,company_postcode,department,job_position,supervisor_name,supervisor_position,academic_year,semester,advisor_name,working_hours,working_days,id,name,email` |
| `auth_user_id` | `eq.<auth user ID>` |

The header `Accept: application/vnd.pgrst.object+json` requests one object instead of a list.

`select=*` is refused, because `google_sub` and `created_at` are not readable.

## Response

`200 OK`

```json
{
  "internship_start": "2026-11-02",
  "internship_end": "2027-03-05",
  "prefix_th": null,
  "first_name_th": "สมชาย",
  "last_name_th": "ใจดี",
  "student_id": "6512345678",
  "company_th": null,
  "company_en": null,
  "company_address": null,
  "company_address_no": null,
  "company_road": null,
  "company_soi": null,
  "company_subdistrict": null,
  "company_district": null,
  "company_province": null,
  "company_postcode": null,
  "department": null,
  "job_position": null,
  "supervisor_name": null,
  "supervisor_position": null,
  "academic_year": null,
  "semester": null,
  "advisor_name": null,
  "working_hours": null,
  "working_days": null,
  "id": "3f0c6a52-6a0e-4f0e-9a51-0d6f7a2b8c11",
  "name": "Somchai Jaidee",
  "email": "somchai@example.com"
}
```

## Errors

| Code | Cause |
|---|---|
| `42501` | Not signed in |
| `PGRST116` | The user has no row; call [`ensure_app_user`](ensure-app-user.md) first |
