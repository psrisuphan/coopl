# Get the profile

Returns the profile of the signed-in user. The repository reads the [`app_user`](../database/app_user.md) row and then loads the user's [`profile_contact`](../database/profile_contact.md) rows as `contacts`.

```http
GET /rest/v1/app_user
GET /rest/v1/profile_contact
```

| | |
|---|---|
| Code | `load()` in `repositories/account/supabaseProfileRepository.ts` |
| Authentication | Required |

## Query parameters

### `app_user`

| Name | Value |
|---|---|
| `select` | `internship_start,internship_end,prefix_th,first_name_th,last_name_th,student_id,company_th,company_en,company_address,company_address_no,company_road,company_soi,company_subdistrict,company_district,company_province,company_postcode,department,job_position,academic_year,semester,working_hours,working_days,id,name,email` |
| `auth_user_id` | `eq.<auth user ID>` |

The header `Accept: application/vnd.pgrst.object+json` requests one object instead of a list.

`select=*` is refused, because `google_sub` and `created_at` are not readable. The legacy `supervisor_name`, `supervisor_position` and `advisor_name` columns are not selected; those people now live in `profile_contact`.

### `profile_contact`

| Name | Value |
|---|---|
| `select` | `id,name,position,department,phone,fax,email,address,postcode,same_as_company` |
| `auth_user_id` | `eq.<auth user ID>` |
| `order` | `sort_order.asc,created_at.asc` |

## Response

`200 OK` from `app_user`:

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
  "academic_year": null,
  "semester": null,
  "working_hours": null,
  "working_days": null,
  "id": "3f0c6a52-6a0e-4f0e-9a51-0d6f7a2b8c11",
  "name": "Somchai Jaidee",
  "email": "somchai@example.com"
}
```

`200 OK` from `profile_contact`, in list order:

```json
[
  {
    "id": "4a1d2c3b-5e6f-4a7b-8c9d-0e1f2a3b4c5d",
    "name": "สมชาย ใจดี",
    "position": "ผู้จัดการ",
    "department": "ฝ่ายบุคคล",
    "phone": "081-111-1111",
    "fax": "",
    "email": "boss@example.com",
    "address": "",
    "postcode": "",
    "same_as_company": false
  }
]
```

The repository converts snake_case column names to camelCase (`googleName`, `sameAsCompanyAddress`, and so on) and joins the contacts onto the profile as `profile.contacts`.

## Errors

| Code | Cause |
|---|---|
| `42501` | Not signed in |
| `PGRST116` | The user has no `app_user` row; call [`ensure_app_user`](ensure-app-user.md) first |
