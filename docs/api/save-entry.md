# Save an entry

Records a day in [`day_entry`](../database/day_entry.md), or replaces the existing record of that day.

```http
POST /rest/v1/day_entry?on_conflict=user_id,entry_date
```

| | |
|---|---|
| Code | `save()` in `repositories/dailyLog/supabaseEntryRepository.ts` |
| Authentication | Required |

The header `Prefer: resolution=merge-duplicates` turns the insert into an update when the day already has a record.

## Request

```json
{
  "user_id": "3f0c6a52-6a0e-4f0e-9a51-0d6f7a2b8c11",
  "entry_date": "2026-12-25",
  "status": "working",
  "note": "เขียนรายงาน",
  "start_time": "09:00",
  "end_time": "17:00",
  "issues": "แก้ไขข้อมูลที่ขาด"
}
```

| Field | Required | Description |
|---|---|---|
| `user_id` | Yes | The user's `app_user` ID. The database refuses any other user's ID |
| `entry_date` | Yes | Any day, including days in the future or outside the internship |
| `status` | Yes | `working`, `leave` or `public_holiday` |
| `note` | No | Free text. The site removes spaces around it. There is no length limit |
| `start_time`, `end_time` | No | Local HH:mm. Null clears the override. An earlier end means the following day |
| `issues` | No | Combined problems and solutions. Null clears the field |

## Response

`201 Created` for a new record, `200 OK` for a replaced one. The body is empty.

## Behaviour

The editor clears times on leave and holidays. If both times are blank on a working day, PT-02 uses the export default initialized from the profile. Document edits stay in the export.

The last save wins. There is no history, so a replaced note cannot be recovered.

## Errors

| Code | Cause |
|---|---|
| `42501` | Not signed in, or `user_id` belongs to someone else |
| `23514` | Unknown `status` |

## Copy a note to multiple days

`insertMissing()` posts an array to the same endpoint. Each row contains only `user_id`, `entry_date`, `status` set to `working`, and `note`. The request uses `Prefer: resolution=ignore-duplicates,return=representation`. The unique key on owner and date protects entries saved concurrently or by an earlier attempt. The response contains only newly inserted rows. If fewer rows come back than requested, the client refreshes the owner's log to show the skipped entries.
