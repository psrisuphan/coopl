# Create or link the user

Makes sure the signed-in person has a row in [`app_user`](../database/app_user.md). The site calls this each time it opens an account, before loading the profile. Calling it again is harmless.

```http
POST /rest/v1/rpc/ensure_app_user
```

| | |
|---|---|
| Code | `ensure()` in `repositories/account/supabaseProfileRepository.ts` |
| Definition | `migrations/005_supabase_auth.sql` |
| Authentication | Required |

## Request

An empty object. The function accepts no input, so a caller cannot claim to be someone else.

```json
{}
```

## Response

`204 No Content`

## Behaviour

The function reads the caller's Google ID, email and name from `auth.identities`, which only Supabase Auth can write. Then:

| Situation | Result |
|---|---|
| No row has this Google ID | Creates one |
| A row exists but is not linked | Links it, keeping its ID, profile and day entries |
| The row is linked to the caller | Updates the email and name |
| The row is linked to another auth user | Refuses |

It runs with the rights of its owner (`security definer`) because users may not insert into `app_user` themselves. Its `search_path` is empty, so it cannot be tricked into using other objects.

## Errors

| Code | Cause |
|---|---|
| `42501` | Not signed in, not a Google account, or already linked to another sign-in |
| `23505` | Another row already uses the email address |
| `PGRST202` | Migration 005 has not been run |
