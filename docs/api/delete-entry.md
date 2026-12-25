# Delete an entry

Permanently deletes the record of one day from [`day_entry`](../database/day_entry.md). The day then counts as not recorded.

```http
DELETE /rest/v1/day_entry
```

| | |
|---|---|
| Code | `remove()` in `repositories/dailyLog/supabaseEntryRepository.ts` |
| Authentication | Required |

## Query parameters

| Name | Value |
|---|---|
| `user_id` | `eq.<app_user ID>` |
| `entry_date` | `eq.<day>`, for example `eq.2026-12-25` |

## Response

`204 No Content`, whether or not a record existed. Rows of other users are never matched.

## Behaviour

The site asks for confirmation first. A deleted record cannot be recovered.

## Errors

| Code | Cause |
|---|---|
| `42501` | Not signed in |
