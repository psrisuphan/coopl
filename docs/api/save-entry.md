# Save an entry

Records a day in [`day_entry`](../database/day_entry.md), or replaces the existing record of that day.

```http
POST /rest/v1/day_entry?on_conflict=user_id,entry_date
```

| | |
|---|---|
| Code | `save()` in `dailyLog/repositories/supabaseEntryRepository.ts` |
| Authentication | Required |

The header `Prefer: resolution=merge-duplicates` turns the insert into an update when the day already has a record.

## Request

```json
{
  "user_id": "3f0c6a52-6a0e-4f0e-9a51-0d6f7a2b8c11",
  "entry_date": "2026-12-25",
  "status": "working",
  "note": "เขียนรายงาน"
}
```

| Field | Required | Description |
|---|---|---|
| `user_id` | Yes | The user's `app_user` ID. The database refuses any other user's ID |
| `entry_date` | Yes | Any day, including days in the future or outside the internship |
| `status` | Yes | `working`, `leave` or `public_holiday` |
| `note` | No | Free text. The site removes spaces around it. There is no length limit |

## Response

`201 Created` for a new record, `200 OK` for a replaced one. The body is empty.

## Behaviour

The last save wins. There is no history, so a replaced note cannot be recovered.

## Errors

| Code | Cause |
|---|---|
| `42501` | Not signed in, or `user_id` belongs to someone else |
| `23514` | Unknown `status` |
