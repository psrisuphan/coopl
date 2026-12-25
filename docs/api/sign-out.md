# Sign out

Ends the session in this browser. Sessions on other devices are not affected.

```http
POST /auth/v1/logout?scope=local
```

| | |
|---|---|
| Code | `signOut()` in `repositories/account/supabaseAuthRepository.ts` |
| Authentication | Required |

## Response

`204 No Content`

## Behaviour

The client library removes the session from local storage before it sends the request, so signing out works even when Supabase cannot be reached. If the request fails, the site logs a warning and the user is still signed out of this browser.
