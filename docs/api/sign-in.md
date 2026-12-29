# Sign in with Google

Starts a session using the user's Google account.

```http
GET /auth/v1/authorize
```

| | |
|---|---|
| Code | `signInWithGoogle()` in `repositories/account/supabaseAuthRepository.ts` |
| Authentication | Not required |
| Flow | OAuth 2.0 with PKCE |

## Query parameters

| Name | Value |
|---|---|
| `provider` | `google` |
| `redirect_to` | Address of the site. Must be listed under Redirect URLs in Supabase |
| `code_challenge` | PKCE challenge, made by the client library |
| `code_challenge_method` | `s256` |

## Flow

1. The browser opens this address, and Supabase redirects to Google.
2. The user chooses an account, and Google redirects to Supabase's callback.
3. Supabase redirects to the site with `?code=…`.
4. The client library exchanges the code for a session at `POST /auth/v1/token?grant_type=pkce`, then removes the code from the address.
5. The site calls [`ensure_app_user`](ensure-app-user.md).

The library stores the session in local storage and renews the access token before it expires. PKCE is required here: the alternative returns tokens in the hash part of the address, which the router uses.

## Errors

A failed sign-in returns to the site with `?error=…&error_description=…`. `takeSignInFailure()` removes it from the address.

| `error` | Site behaviour |
|---|---|
| `access_denied` | The user cancelled; nothing is shown |
| Anything else | Logs the description and shows the localized sign-in failure message (“เข้าสู่ระบบไม่สำเร็จ กรุณาลองอีกครั้ง” / “Could not sign in. Please try again.” on the login page, or the shorter sidebar message) |
