# List entries

Returns every day the signed-in user has recorded, oldest first, from [`day_entry`](../database/day_entry.md).

```http
GET /rest/v1/day_entry
```

| | |
|---|---|
| Code | `list()` in `repositories/dailyLog/supabaseEntryRepository.ts` |
| Authentication | Required |

## Query parameters

| Name | Value |
|---|---|
| `select` | `day:entry_date,status,note,start_time,end_time,issues`, which renames `entry_date` to `day` |
| `user_id` | `eq.<app_user ID>` |
| `order` | `entry_date.asc` |
| `offset` | Number of rows already loaded |
| `limit` | `1000` |

## Response

`200 OK`

```json
[
  { "day": "2026-12-24", "status": "working", "note": "เขียนรายงาน", "start_time": "09:00:00", "end_time": "17:00:00", "issues": null },
  { "day": "2026-12-25", "status": "leave", "note": "", "start_time": null, "end_time": null, "issues": null }
]
```

## Behaviour

- The site loads everything once and filters by month or date range in the browser. It requests further pages until one has fewer than 1000 rows.
- It loads the list again when the user returns to the browser tab, so changes made on another device appear.
- Another user's ID returns an empty list, not an error.

## Errors

| Code | Cause |
|---|---|
| `42501` | Not signed in |
